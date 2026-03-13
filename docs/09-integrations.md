# Integrations

## GitHub Project

- URL: `https://github.com/users/Vitykovskiy/projects/5`
- Board type: `Kanban`
- Required statuses present: `Partial`
- Required fields present: `Yes`

## Environment Variables

| Variable | Required | Purpose | Status |
| --- | --- | --- | --- |
| `QDRANT_HOST` | Optional | Vector DB host | Not set |
| `QDRANT_PORT` | Optional | Vector DB port | Not set |
| `QDRANT_API_KEY` | Optional | Qdrant API protection | Not set |
| `EMBEDDING_PROVIDER` | Optional | Embedding mode selector | Not set |
| `OPENAI_API_KEY` | Optional | OpenAI embeddings | Not set |
| `OPENAI_EMBEDDING_MODEL` | Optional | OpenAI embedding model | Not set |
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
- Vector DB: `Disabled by default`

## Setup Notes

- Update this file as integrations are connected.
- Do not store production secrets in committed files.
- If the project uses a separate secret manager, document the reference location here.
- Current GitHub Project fields include `Status`, `Priority`, and `Area`.
- Current GitHub Project status options are `Backlog`, `In Progress`, and `Done`.
- Template target statuses are `Backlog`, `In progress`, and `Closed`; this mismatch remains to be normalized.
