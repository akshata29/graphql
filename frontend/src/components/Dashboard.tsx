import { useEffect, useMemo, useState } from 'react'
import { useQuery } from '@apollo/client'
import { TOP_PRODUCTS, BOTTOM_PRODUCTS, LIST_REVIEWS_WITH_SENTIMENT } from '@/graphql/queries'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Slider } from '@/components/ui/slider'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { mockTop, mockBottom, mockReviews } from '@/mock/data'
import { isAuthConfigured } from '@/lib/apollo'
import { getManualToken, setManualToken, getTokenHelperUrl } from '@/lib/auth'
import { useTheme } from 'next-themes'

const hasEndpoint = !!import.meta.env.VITE_GRAPHQL_ENDPOINT

function useMaybeQuery<T>(query: any, options?: any, fallback?: T) {
  if (!hasEndpoint) return { data: { ...(fallback as any) }, loading: false, error: undefined }
  return useQuery<T>(query, options)
}

export default function Dashboard() {
  const [filter, setFilter] = useState<'all' | 'positive' | 'negative'>('all')
  const [showSettings, setShowSettings] = useState(false)
  const [tokenInput, setTokenInput] = useState<string>('')
  const [productQuery, setProductQuery] = useState('')
  const [minUnits, setMinUnits] = useState(0)
  const [metric, setMetric] = useState<'totalSales' | 'unitsSold' | 'avgSentimentScore'>('totalSales')
  const { theme, setTheme } = useTheme()

  useEffect(() => {
    setTokenInput(getManualToken() ?? '')
  }, [])

  const tokenHelperUrl = useMemo(() => getTokenHelperUrl(), [])

  const topRes = useMaybeQuery<{ topProducts?: { items?: any[] } }>(
    TOP_PRODUCTS,
    { variables: { limit: 5 } },
    { topProducts: mockTop as unknown as any },
  )
  const bottomRes = useMaybeQuery<{ bottomProducts?: { items?: any[] } }>(
    BOTTOM_PRODUCTS,
    { variables: { limit: 5 } },
    { bottomProducts: mockBottom as unknown as any },
  )
  const reviewsRes = useMaybeQuery<{ productReviewSentiments?: { items?: any[] } }>(
    LIST_REVIEWS_WITH_SENTIMENT,
    { variables: { limit: 50 } },
    { productReviewSentiments: mockReviews as unknown as any },
  )

  // Normalize product aggregates (supports both snake_case and camelCase for mock fallback)
  const top = (topRes.data?.topProducts?.items ?? (Array.isArray(topRes.data?.topProducts) ? (topRes.data as any).topProducts : [])).map((i: any) => ({
    productId: i.product_id ?? i.productId,
    productName: i.product_name ?? i.productName,
    totalSales: i.totalSales,
    unitsSold: i.unitsSold,
    avgSentimentScore: i.avgSentimentScore,
  }))

  const bottom = (bottomRes.data?.bottomProducts?.items ?? (Array.isArray(bottomRes.data?.bottomProducts) ? (bottomRes.data as any).bottomProducts : [])).map((i: any) => ({
    productId: i.product_id ?? i.productId,
    productName: i.product_name ?? i.productName,
    totalSales: i.totalSales,
    unitsSold: i.unitsSold,
    avgSentimentScore: i.avgSentimentScore,
  }))

  const allReviews = (reviewsRes.data?.productReviewSentiments?.items ?? (Array.isArray((reviewsRes.data as any)?.reviews) ? (reviewsRes.data as any).reviews : [])).map(
    (r: any) => ({
      id: r.review_id ?? r.id,
      productId: r.product_id ?? r.productId,
      productName: r.product_name ?? r.productName,
      comment: r.comment,
      sentimentScore: r.sentimentScore,
      sentimentLabel: r.sentimentLabel,
      createdAt: r.created_at ?? r.createdAt,
    }),
  )

  const reviews =
    filter === 'positive'
      ? allReviews.filter((r: any) => r.sentimentScore >= 0)
      : filter === 'negative'
      ? allReviews.filter((r: any) => r.sentimentScore < 0)
      : allReviews

  // Client-side product filters
  const q = productQuery.trim().toLowerCase()
  const productFilter = (p: any) =>
    (!q || (p.productName || '').toLowerCase().includes(q) || (p.productId || '').toLowerCase().includes(q)) &&
    (typeof p.unitsSold !== 'number' || p.unitsSold >= minUnits)

  const filteredTop = top.filter(productFilter)
  const filteredBottom = bottom.filter(productFilter)
  const filteredReviews = reviews.filter(
    (r: any) => !q || (r.productName || '').toLowerCase().includes(q) || (r.productId || '').toLowerCase().includes(q),
  )

  return (
    <div className="mx-auto max-w-6xl p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Retail Insights</h1>
        <span className="text-xs text-muted-foreground">
          Source: {hasEndpoint ? 'Fabric GraphQL API' : 'Mock data (set VITE_GRAPHQL_ENDPOINT to connect)'}
          {hasEndpoint && !isAuthConfigured ? ' • Missing VITE_AAD_CLIENT_ID for auth' : ''}
        </span>
        <div className="flex items-center gap-2">
          <button
          className="ml-3 inline-flex items-center rounded border px-2 py-1 text-xs hover:bg-accent"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          aria-label="Toggle theme"
          title="Toggle theme"
        >
          {theme === 'dark' ? '🌙' : '☀️'}
        </button>
        <button
          className="inline-flex items-center rounded border px-2 py-1 text-xs hover:bg-accent"
          onClick={() => setShowSettings((s) => !s)}
          aria-label="Settings"
          title="Settings"
        >
          ⚙
        </button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 rounded-md border p-3">
        <div className="space-y-1">
          <Label htmlFor="productQuery">Filter by product</Label>
          <Input
            id="productQuery"
            value={productQuery}
            onChange={(e) => setProductQuery(e.target.value)}
            placeholder="Search by name or ID"
          />
        </div>
        <div className="space-y-1">
          <Label>Minimum units sold</Label>
          <div className="px-1">
            <Slider value={[minUnits]} min={0} max={20000} step={100} onValueChange={(v) => setMinUnits(v[0] ?? 0)} />
          </div>
          <div className="text-xs text-muted-foreground">{minUnits.toLocaleString()} units</div>
        </div>
        <div className="space-y-1">
          <Label>Metric</Label>
          <Select value={metric} onValueChange={(v: any) => setMetric(v)}>
            <SelectTrigger>
              <SelectValue placeholder="Choose metric" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="totalSales">Total Sales</SelectItem>
              <SelectItem value="unitsSold">Units Sold</SelectItem>
              <SelectItem value="avgSentimentScore">Avg Sentiment</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {showSettings && (
        <div className="rounded-md border p-3 text-sm space-y-2">
          <div className="font-medium">Authentication</div>
          <div className="text-muted-foreground">
            Paste a Bearer token for Fabric GraphQL, or use the helper to generate one.
          </div>
          <div className="flex gap-2 items-center">
            {tokenHelperUrl ? (
              <a
                href={tokenHelperUrl}
                target="_blank"
                rel="noreferrer"
                className="text-blue-600 underline"
              >
                Open token helper
              </a>
            ) : (
              <span className="text-xs text-muted-foreground">
                Configure VITE_BACKEND_BASE_URL to enable the helper.
              </span>
            )}
          </div>
          <textarea
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            placeholder="Paste Bearer token here"
            className="w-full h-24 rounded border p-2 font-mono text-xs"
          />
          <div className="flex gap-2">
            <Button
              onClick={() => {
                setManualToken(tokenInput)
              }}
            >
              Save Token
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setTokenInput('')
                setManualToken(null)
              }}
            >
              Clear Token
            </Button>
          </div>
          <div className="text-xs text-muted-foreground">
            Tip: After saving or clearing, refresh data by reloading the page.
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Top Products by Sales</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filteredTop}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="productName" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey={metric} fill="#22c55e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Least-selling Products</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filteredBottom}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="productName" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey={metric} fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Reviews and Sentiment</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 mb-3">
            <Button variant={filter === 'all' ? 'default' : 'secondary'} onClick={() => setFilter('all')}>All</Button>
            <Button variant={filter === 'positive' ? 'default' : 'secondary'} onClick={() => setFilter('positive')}>Positive</Button>
            <Button variant={filter === 'negative' ? 'default' : 'secondary'} onClick={() => setFilter('negative')}>Negative</Button>
          </div>
          <ul className="space-y-3">
            {filteredReviews.map((r: any) => (
              <li key={r.id} className="flex items-start justify-between rounded-md border p-3">
                <div>
                  <p className="text-sm font-medium">{r.productName}</p>
                  <p className="text-sm text-muted-foreground">{r.comment}</p>
                </div>
                <span className={`text-xs font-semibold px-2 py-1 rounded ${r.sentimentScore >= 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {r.sentimentLabel} {Math.round((r.sentimentScore + Number.EPSILON) * 100) / 100}
                </span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
