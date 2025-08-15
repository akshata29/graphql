from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
import psycopg
from typing import Optional

try:
    from azure.identity import InteractiveBrowserCredential  # type: ignore
except Exception:  # pragma: no cover
    InteractiveBrowserCredential = None  # type: ignore

app = FastAPI()

# Disable CORS. Do not remove this for full-stack development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

@app.get("/healthz")
async def healthz():
    return {"status": "ok"}


# Dev-only token minting endpoint to acquire a delegated token for Fabric/Power BI.
# This uses InteractiveBrowserCredential which opens a browser window for the user to sign in.
# Do NOT expose publicly; it's intended for local development only.
_ibc = None


@app.get("/fabric-token")
async def fabric_token(
    scope: Optional[str] = Query(
        default="https://analysis.windows.net/powerbi/api/user_impersonation",
        description="AAD scope to request",
    )
):
    if InteractiveBrowserCredential is None:
        return {"error": "azure-identity not installed. Install azure-identity in backend env."}
    global _ibc
    if _ibc is None:
        _ibc = InteractiveBrowserCredential()
    token = _ibc.get_token(scope)
    return {"access_token": token.token, "expires_on": token.expires_on}
