from __future__ import annotations

from contextlib import AsyncExitStack, asynccontextmanager
from pathlib import Path

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import apply_langsmith_env, cors_origins_list, get_settings
from app.dependencies import optional_api_key_auth
from app.routers import eval_route, graphs, health, ingest, jobs, jobs_ws, tools_registry
from app.services.audit import AuditLog
from app.services.graph_runner import GraphRunner
from app.services.jobs import JobRegistry
from app.services.model_gateway import ModelGateway
from app.services.redis_cache import close_redis
from app.services.retrieval_pg import RetrievalPg


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    apply_langsmith_env(settings)

    retrieval = RetrievalPg(settings)
    await retrieval.connect()
    gateway = ModelGateway(settings=settings)

    async with AsyncExitStack() as stack:
        if settings.database_url and settings.archyr_postgres_checkpoints:
            from langgraph.checkpoint.postgres.aio import AsyncPostgresSaver

            saver = await stack.enter_async_context(
                AsyncPostgresSaver.from_conn_string(settings.database_url)
            )
            await saver.setup()
            checkpointer = saver
        else:
            from langgraph.checkpoint.memory import MemorySaver

            checkpointer = MemorySaver()

        runner = GraphRunner(settings, retrieval, gateway, checkpointer)
        jobs_reg = JobRegistry()
        audit = AuditLog()
        app.state.settings = settings
        app.state.retrieval = retrieval
        app.state.gateway = gateway
        app.state.graph_runner = runner
        app.state.jobs = jobs_reg
        app.state.audit = audit
        yield

    await retrieval.close()
    await close_redis()


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title=settings.app_name,
        lifespan=lifespan,
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=cors_origins_list(settings),
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    secured = [Depends(optional_api_key_auth)]

    app.include_router(health.router)
    app.include_router(jobs_ws.router)
    app.include_router(graphs.router, dependencies=secured)
    app.include_router(ingest.router, dependencies=secured)
    app.include_router(jobs.router, dependencies=secured)
    app.include_router(eval_route.router, dependencies=secured)
    app.include_router(tools_registry.router, dependencies=secured)

    repo_root = Path(__file__).resolve().parents[2]
    web_dist = repo_root / "web" / "dist"
    if web_dist.is_dir():
        app.mount("/", StaticFiles(directory=web_dist, html=True), name="spa")

    return app


app = create_app()
