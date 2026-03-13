# Integrations

## GitHub Project

- URL: `https://github.com/users/Vitykovskiy/projects/5`
- Board type: `Kanban`
- Required statuses present: `Partial`
- Required fields present: `Yes`

## Environment Variables

| Variable | Required | Purpose | Status |
| --- | --- | --- | --- |
| `QDRANT_HOST` | Optional | Vector DB host | Set locally |
| `QDRANT_PORT` | Optional | Qdrant REST port | Set locally (`6335`) |
| `QDRANT_GRPC_PORT` | Optional | Qdrant gRPC port | Set locally (`6336`) |
| `QDRANT_API_KEY` | Optional | Qdrant API protection | Not set |
| `EMBEDDING_PROVIDER` | Optional | Embedding mode selector | Set locally (`openai`) |
| `OPENAI_API_KEY` | Optional | OpenAI embeddings | Set locally |
| `OPENAI_EMBEDDING_MODEL` | Optional | OpenAI embedding model | Set locally (`text-embedding-3-small`) |
| `EMBEDDING_API_URL` | Optional | Hosted embedding endpoint | Not set |
| `EMBEDDING_API_KEY` | Optional | Hosted embedding auth | Not set |
| `EMBEDDING_MODEL` | Optional | Hosted embedding model id | Not set |
| `LOCAL_EMBEDDING_ENDPOINT` | Optional | Local embedding endpoint | Not set |
| `LOCAL_EMBEDDING_MODEL` | Optional | Local model name | Not set |

## Tokens And Secrets

| Secret | Where It Lives | Purpose | Status |
| --- | --- | --- | --- |
| `gh` auth token | GitHub CLI auth store | Issues and Project automation | Available via `gh auth status` |
| Embedding provider key | `.env` or external secret manager | Optional vector DB embeddings | Not set |

## Integration Status

- GitHub repository access: `Validated`
- GitHub Project access: `Validated`
- Vector DB: `Qdrant running locally`

## Setup Notes

- Update this file as integrations are connected.
- Do not store production secrets in committed files.
- If the project uses a separate secret manager, document the reference location here.
- Current GitHub Project fields include `Status`, `Priority`, and `Area`.
- Current GitHub Project status options are `Backlog`, `In Progress`, and `Done`.
- Template target statuses are `Backlog`, `In progress`, and `Closed`; this mismatch remains to be normalized.
- Local Qdrant ports were remapped to `6335` REST and `6336` gRPC because `6333` and `6334` were already occupied on this machine.
