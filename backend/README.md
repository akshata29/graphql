Backend (FastAPI)

Run locally
- Requires Python 3.12 and Poetry
- Install deps: `poetry install`
- Start dev server: `poetry run fastapi dev app/main.py --port 8000`

Endpoints
- GET /healthz
- GET /fabric-token?scope=https://analysis.windows.net/powerbi/api/user_impersonation
	- Opens browser for interactive sign-in (InteractiveBrowserCredential) and returns an access_token for Fabric/Power BI.
	- Dev-only. Do not expose publicly.

