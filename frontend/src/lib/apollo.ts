import { ApolloClient, InMemoryCache, createHttpLink } from '@apollo/client'
import { setContext } from '@apollo/client/link/context'
import fetch from 'cross-fetch'
import { getPowerBIAccessToken } from './auth'

const endpoint = import.meta.env.VITE_GRAPHQL_ENDPOINT as string | undefined

export function makeApolloClient() {
  if (!endpoint) return null
  const httpLink = createHttpLink({
    uri: endpoint,
    fetch,
  })
  const authLink = setContext(async (_, { headers }) => {
    const token = await getPowerBIAccessToken()
    return {
      headers: {
        ...headers,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    }
  })
  return new ApolloClient({
    link: authLink.concat(httpLink),
    cache: new InMemoryCache(),
  })
}

export const isAuthConfigured = !!import.meta.env.VITE_AAD_CLIENT_ID
