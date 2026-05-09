-- Legacy stub table from 001 conflicted with LangGraph checkpoint-postgres schema.
-- AsyncPostgresSaver.setup() creates checkpoint_writes, checkpoints, etc.

DROP TABLE IF EXISTS langgraph_checkpoints;
