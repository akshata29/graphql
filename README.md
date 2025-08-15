Contoso Outdoors - Analytical Application powered by Microsoft Fabric

Overview
- Mirrors the blog: https://blog.fabric.microsoft.com/en-US/blog/building-an-analytical-web-application-with-microsoft-fabric/
- Artifacts delivered:
  - data/: synthetic generator for reviews.csv and sales.csv
  - fabric/: SQL DDL for Silver/Gold, UDF code, Notebook, Pipeline spec, GraphQL schema and sample queries, RUNBOOK.md
  - retail-fabric-app-frontend/: React + Vite + Tailwind + shadcn/ui frontend with Apollo Client. Uses env var VITE_GRAPHQL_ENDPOINT to call Fabric API for GraphQL; falls back to mock data if not set.

Quick start (local mock demo)
1) Generate synthetic data
   - python3 data/generator.py
2) Frontend
   - cd frontend
   - cp .env.example .env   (leave endpoint empty to use mock data)
   - npm install
   - npm run dev
   - Open http://localhost:5173 (local only; for deployment, set VITE_GRAPHQL_ENDPOINT)

Fabric setup
- Follow fabric/RUNBOOK.md step-by-step to create:
  - Bronze Lakehouse (RetailSalesLakehouse)
  - Silver Warehouse (SalesSilver)
  - Gold Warehouse (SalesGold)
  - UDFs remove_missing_values, compute_sentiment
  - Notebook clean_and_ingest_reviews
  - Data Pipeline RetailReviewsPipeline
  - Fabric API for GraphQL with queries: topProducts, bottomProducts, reviews
- Then update retail-fabric-app-frontend/.env with VITE_GRAPHQL_ENDPOINT and rebuild the frontend.

Optional
- If browser access to Fabric GraphQL is blocked by CORS/policy, add a proxy in retail-fabric-app-backend to forward requests server-side.
