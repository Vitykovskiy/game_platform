# Vector DB

## Current Position

Default status: `Enabled locally with Qdrant`

Vector DB is optional and must not be activated automatically.

## When It Is Not Needed

Vector DB is usually unnecessary when:

- project knowledge is small and can be handled by repository search;
- no semantic retrieval or document grounding use case exists;
- data freshness requirements do not justify indexing complexity;
- cost or operational overhead outweighs retrieval benefit.

## When It May Be Needed

Consider vector DB only after business task intake is complete and the use case is documented.

Potential use cases:

- semantic search across product or domain documents;
- retrieval augmentation for long internal knowledge bases;
- similarity search over support tickets, specifications, or records.

## If Enabled, Record The Following

- Business use case: semantic retrieval over project documentation, content specifications, and future gameplay/domain notes
- Data to index: repository docs, structured content definitions, and future design or knowledge documents approved for indexing
- Canonical source of truth: repository files remain canonical; vector DB is a retrieval layer, not a source of truth
- Embedding provider: OpenAI
- Embedding model: `text-embedding-3-small`
- Chunking strategy: TBD when ingestion workflow is implemented
- Indexing and sync policy: manual or scripted sync from repository sources; no autonomous source mutation
- Retrieval policy: retrieval augments search and grounding only; final project state still comes from repository docs and code
- Cost considerations: embedding cost depends on indexed volume and re-index frequency; start narrow
- Risks: stale embeddings, unnecessary indexing scope, and false confidence if retrieval diverges from canonical docs

## Supported Embedding Modes

- OpenAI
- Another hosted provider
- Local embedding model
- No embedding provider because vector DB is not used

## Required Configuration

Populate `.env` as applicable:

- `QDRANT_HOST`
- `QDRANT_PORT`
- `QDRANT_API_KEY`
- `EMBEDDING_PROVIDER`
- `OPENAI_API_KEY`
- `OPENAI_EMBEDDING_MODEL`
- `EMBEDDING_API_URL`
- `EMBEDDING_API_KEY`
- `EMBEDDING_MODEL`
- `LOCAL_EMBEDDING_ENDPOINT`
- `LOCAL_EMBEDDING_MODEL`

## Activation Rule

The agent may start `docker-compose.vector-db.yml` only after:

1. the user agrees to use vector DB;
2. the embedding provider or model is chosen;
3. the decision is documented here;
4. required `.env` values are filled.

## Current Setup State

- User approval: `Yes`
- Provider selected: `OpenAI`
- Model selected: `text-embedding-3-small`
- `.env` prepared: `Yes`
- `OPENAI_API_KEY` filled: `Yes`
- Qdrant started: `Yes`

## Remaining Action

Implement the ingestion and retrieval workflow that will actually create collections and write embeddings into Qdrant.
