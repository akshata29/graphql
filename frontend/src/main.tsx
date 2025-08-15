import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ApolloProvider } from '@apollo/client'
import { makeApolloClient } from './lib/apollo'
import { ThemeProvider } from 'next-themes'

const client = makeApolloClient()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      {client ? (
        <ApolloProvider client={client}>
          <App />
        </ApolloProvider>
      ) : (
        <App />
      )}
    </ThemeProvider>
  </StrictMode>,
)
