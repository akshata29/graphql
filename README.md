Contoso Outdoors – Analytics with Microsoft Fabric (GraphQL + React)

This repository contains an end-to-end sample that ingests and prepares retail data in Microsoft Fabric and exposes it through Fabric API for GraphQL, with a modern React dashboard frontend.

Architecture
![Architecture](./docs/architecture.png)

Contents
- data/: Synthetic generator for reviews.csv and sales.csv
- fabric/: SQL DDL (Silver/Gold), UDFs, Notebook, Pipeline, GraphQL schema and sample queries, RUNBOOK.md
- backend/: FastAPI dev server with a Fabric token helper endpoint for local auth
- frontend/: React + Vite + Tailwind + shadcn/ui + Apollo Client dashboard

Key features
- GraphQL-powered insights: top/bottom products, recent reviews with sentiment
- Interactive UI: product search, metric selector, min-units filter, light/dark theme
- Flexible auth for dev: manual token paste or interactive token helper; MSAL optional
- Mock mode: if no endpoint is set, the dashboard renders with sample data

Quick start
1) Generate synthetic data (optional)
  - python3 data/generator.py

2) Backend (dev token helper)
  - cd backend
  - poetry install
  - poetry run fastapi dev app/main.py --port 8010
  - Token helper: http://localhost:8010/fabric-token (uses InteractiveBrowserCredential)

3) Frontend
  - cd frontend
  - cp .env.example .env
  - Set VITE_GRAPHQL_ENDPOINT to your Fabric GraphQL endpoint
  - Set VITE_BACKEND_BASE_URL=http://localhost:8010 (for the token helper link)
  - npm install
  - npm run dev
  - Open http://localhost:5173

Authentication options
- Manual token (recommended for quick dev):
  - Click the ⚙ gear in the dashboard header.
  - Open token helper, sign in, copy access_token, paste into the textbox, Save Token, then reload.
- MSAL (browser):
  - Set VITE_AAD_CLIENT_ID (and optional VITE_AAD_TENANT_ID/AUTHORITY) to enable in-browser sign-in.

Fabric setup summary
Follow fabric/RUNBOOK.md to provision:
- Bronze Lakehouse (RetailSalesLakehouse)
- Silver (SalesSilver) and Gold (SalesGold) Warehouses
- UDFs: remove_missing_values, compute_sentiment
- Notebook: clean_and_ingest_reviews
- Data Pipeline: RetailReviewsPipeline
- Fabric API for GraphQL: queries for topProducts, bottomProducts, productReviewSentiments

Troubleshooting
- 403 on GraphQL: ensure you’re using a valid Fabric/Power BI token with scope https://analysis.windows.net/powerbi/api/user_impersonation and that the signed-in user has access to the workspace/API.
- Query arguments: some Fabric endpoints return connection shapes (e.g., topProducts.items). The frontend normalizes snake_case to camelCase and handles connection items.
- Dev warnings from Recharts about defaultProps are harmless in dev and won’t impact production.

License
MIT (sample code); review and adapt for your org’s policies.
