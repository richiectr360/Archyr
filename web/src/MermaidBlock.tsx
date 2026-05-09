import mermaid from "mermaid";
import { useEffect, useRef } from "react";

mermaid.initialize({
  startOnLoad: false,
  theme: "neutral",
  securityLevel: "loose",
  flowchart: { htmlLabels: true, curve: "basis" },
});

export function MermaidBlock({ chart }: { chart: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let cancelled = false;
    const renderId = `archyr-${crypto.randomUUID().replace(/-/g, "")}`;

    void (async () => {
      try {
        const { svg, bindFunctions } = await mermaid.render(renderId, chart);
        if (cancelled || !ref.current) return;
        ref.current.innerHTML = svg;
        bindFunctions?.(ref.current);
      } catch (err) {
        console.error("Mermaid render failed:", err);
        if (!cancelled && ref.current) {
          const msg = err instanceof Error ? err.message : String(err);
          ref.current.innerHTML = `<pre class="mermaid-error">${escapeHtml(msg)}</pre>`;
        }
      }
    })();

    return () => {
      cancelled = true;
      el.innerHTML = "";
    };
  }, [chart]);

  return <div className="mermaid-wrap" ref={ref} />;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
