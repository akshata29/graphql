import { PublicClientApplication, AccountInfo, AuthenticationResult } from '@azure/msal-browser'

// Reads config from Vite envs
const clientId = import.meta.env.VITE_AAD_CLIENT_ID as string | undefined
const tenantId = (import.meta.env.VITE_AAD_TENANT_ID as string | undefined) || 'common'
const authority = (import.meta.env.VITE_AAD_AUTHORITY as string | undefined) || `https://login.microsoftonline.com/${tenantId}`

// Power BI/Fabric delegated scope for user-impersonation
const POWERBI_SCOPE = 'https://analysis.windows.net/powerbi/api/user_impersonation'

let msalApp: PublicClientApplication | null = null
let account: AccountInfo | null = null

const TOKEN_KEY = 'MANUAL_FABRIC_TOKEN'
const backendBase = (import.meta.env.VITE_BACKEND_BASE_URL as string | undefined) || ''

export function getManualToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setManualToken(token: string | null) {
  try {
    if (token && token.trim()) localStorage.setItem(TOKEN_KEY, token.trim())
    else localStorage.removeItem(TOKEN_KEY)
  } catch {
    // ignore storage errors
  }
}

export function getTokenHelperUrl(): string | null {
  if (!backendBase) return null
  return `${backendBase.replace(/\/$/, '')}/fabric-token`
}

function getMsalApp(): PublicClientApplication | null {
  if (!clientId) return null
  if (!msalApp) {
    msalApp = new PublicClientApplication({
      auth: {
        clientId,
        authority,
        redirectUri: window.location.origin,
      },
      cache: { cacheLocation: 'localStorage', storeAuthStateInCookie: true },
    })
  }
  return msalApp
}

async function ensureAccount(app: PublicClientApplication): Promise<AccountInfo | null> {
  if (account) return account
  const accounts = app.getAllAccounts()
  if (accounts.length > 0) {
    account = accounts[0]
    return account
  }
  // Try to handle redirect response if coming back from login
  try {
    const resp = await app.handleRedirectPromise()
    if (resp && resp.account) {
      account = resp.account
      return account
    }
  } catch {
    // ignore
  }
  return null
}

export async function getPowerBIAccessToken(): Promise<string | null> {
  // Manual override takes precedence
  const manual = getManualToken()
  if (manual) return manual

  const app = getMsalApp()
  if (!app) {
    // Fallback: ask backend to mint a token via InteractiveBrowserCredential in dev
    try {
      const url = getTokenHelperUrl()
      if (!url) return null
      const res = await fetch(url)
      if (!res.ok) return null
      const json = await res.json()
      return json.access_token ?? null
    } catch (e) {
      return null
    }
  }

  const maybeAccount = await ensureAccount(app)
  const request = { scopes: [POWERBI_SCOPE], account: maybeAccount ?? undefined }

  try {
    const res: AuthenticationResult = await app.acquireTokenSilent(request)
    return res.accessToken
  } catch (silentErr) {
    // Fall back to interactive popup
    try {
      const loginRes = await app.loginPopup({ scopes: [POWERBI_SCOPE] })
      account = loginRes.account ?? null
      const res = await app.acquireTokenSilent({ scopes: [POWERBI_SCOPE], account: account ?? undefined })
      return res.accessToken
    } catch (interactiveErr) {
      console.error('MSAL token acquisition failed', interactiveErr)
      return null
    }
  }
}
