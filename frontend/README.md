Retail Fabric App - Frontend

Overview
- React + Vite + TypeScript + Tailwind + shadcn/ui
- GraphQL via Apollo Client
- Configurable endpoint for Microsoft Fabric API for GraphQL
- Auth: MSAL in-browser if configured, or dev fallback via backend /fabric-token

Configure
1) Copy .env.example to .env
  - VITE_GRAPHQL_ENDPOINT=https://<fabric-host>/v1/workspaces/<wsId>/graphqlapis/<apiId>/graphql
  - VITE_BACKEND_BASE_URL=http://localhost:8000
  - Optional: VITE_AAD_CLIENT_ID=<app reg> (if set, frontend uses MSAL; if omitted, it calls backend /fabric-token)
2) npm install
3) Start backend: `cd ../backend && poetry install && poetry run fastapi dev app/main.py --port 8000`
4) Start frontend: `npm run dev`

If VITE_GRAPHQL_ENDPOINT is not set, the app shows mock data for demo purposes.

Auth modes:
- Direct MSAL (browser): set VITE_AAD_CLIENT_ID (and optionally VITE_AAD_TENANT_ID). Token is acquired for scope https://analysis.windows.net/powerbi/api/user_impersonation.
- Dev token endpoint: leave MSAL envs empty and ensure backend running; frontend will fetch token from GET /fabric-token which uses InteractiveBrowserCredential.

Expected GraphQL schema
- Query.topProducts(limit): [{ productId, productName, totalSales, unitsSold, avgSentimentScore }]
- Query.bottomProducts(limit): same shape as above
- Query.reviews(limit, productId): [{ id, productId, productName, comment, sentimentScore, sentimentLabel, createdAt }]


# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type aware lint rules:

- Configure the top-level `parserOptions` property like this:

```js
export default tseslint.config({
  languageOptions: {
    // other options...
    parserOptions: {
      project: ['./tsconfig.node.json', './tsconfig.app.json'],
      tsconfigRootDir: import.meta.dirname,
    },
  },
})
```

- Replace `tseslint.configs.recommended` to `tseslint.configs.recommendedTypeChecked` or `tseslint.configs.strictTypeChecked`
- Optionally add `...tseslint.configs.stylisticTypeChecked`
- Install [eslint-plugin-react](https://github.com/jsx-eslint/eslint-plugin-react) and update the config:

```js
// eslint.config.js
import react from 'eslint-plugin-react'

export default tseslint.config({
  // Set the react version
  settings: { react: { version: '18.3' } },
  plugins: {
    // Add the react plugin
    react,
  },
  rules: {
    // other rules...
    // Enable its recommended rules
    ...react.configs.recommended.rules,
    ...react.configs['jsx-runtime'].rules,
  },
})
```
