import { useMemo, useState } from 'react'
import './App.css'

const restRoutes = [
  {
    method: 'GET',
    path: '/api/books',
    purpose: 'List books with author and category',
    issue: 'Can over-fetch when the UI only needs title and year.',
  },
  {
    method: 'GET',
    path: '/api/authors',
    purpose: 'List authors with book count',
    issue: 'Can under-fetch when the UI also needs each author books.',
  },
  {
    method: 'POST',
    path: '/api/books',
    purpose: 'Create a book with validated JSON body',
    issue: 'REST maps writes naturally to HTTP verbs.',
  },
  {
    method: 'PATCH',
    path: '/api/books/{id}',
    purpose: 'Update a book by id',
    issue: 'Resource id is carried in the route.',
  },
  {
    method: 'DELETE',
    path: '/api/books/{id}',
    purpose: 'Delete a book by id',
    issue: 'Stateless request, no client session required.',
  },
]

const graphRoutes = [
  {
    method: 'POST',
    path: '/graphql',
    purpose: 'One endpoint receives all GraphQL queries',
    issue: 'Client controls the returned fields.',
  },
  {
    method: 'query',
    path: 'books { id title published_year }',
    purpose: 'Fetch only the fields needed by a compact list',
    issue: 'Reduces over-fetching.',
  },
  {
    method: 'query',
    path: 'books { title author { name } category { name } }',
    purpose: 'Fetch nested related data in one request',
    issue: 'Reduces under-fetching.',
  },
]

const demos = {
  restFull: {
    label: 'REST: GET /api/books',
    type: 'REST',
    description:
      'Server-defined response. Useful for details, but large for a small title/year list.',
    requestText: 'GET /api/books',
    run: () => fetch('/api/books').then((response) => response.json()),
  },
  restAuthors: {
    label: 'REST: GET /api/authors',
    type: 'REST',
    description:
      'Author list returns counts only. A screen that needs author books needs another request.',
    requestText: 'GET /api/authors',
    run: () => fetch('/api/authors').then((response) => response.json()),
  },
  graphCompact: {
    label: 'GraphQL: compact book fields',
    type: 'GraphQL',
    description:
      'Client-defined response. Only id, title, and published_year are returned.',
    requestText: 'query { books { id title published_year } }',
    run: () =>
      graphQLRequest('query { books { id title published_year } }'),
  },
  graphNested: {
    label: 'GraphQL: nested fields in one request',
    type: 'GraphQL',
    description:
      'Books, author names, and category names are fetched through one endpoint.',
    requestText:
      'query { books { title author { name } category { name } } }',
    run: () =>
      graphQLRequest(
        'query { books { title author { name } category { name } } }',
      ),
  },
}

function graphQLRequest(query) {
  return fetch('/graphql', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query }),
  }).then((response) => response.json())
}

function getByteSize(value) {
  return new Blob([JSON.stringify(value)]).size
}

function formatJson(value) {
  return JSON.stringify(value, null, 2)
}

function App() {
  const [activeDemo, setActiveDemo] = useState('restFull')
  const [results, setResults] = useState({})
  const [loadingDemo, setLoadingDemo] = useState('')
  const [error, setError] = useState('')

  const comparison = useMemo(() => {
    const rest = results.restFull ? getByteSize(results.restFull) : 0
    const graph = results.graphCompact ? getByteSize(results.graphCompact) : 0
    const saved = rest && graph ? Math.max(rest - graph, 0) : 0

    return { rest, graph, saved }
  }, [results])

  const currentResult = results[activeDemo]
  const currentDemo = demos[activeDemo]

  async function runDemo(key) {
    setActiveDemo(key)
    setLoadingDemo(key)
    setError('')

    try {
      const data = await demos[key].run()
      setResults((current) => ({ ...current, [key]: data }))
    } catch (requestError) {
      setError(
        'Request failed. Make sure Laravel runs on port 8000 and Vite proxy is active.',
      )
      console.error(requestError)
    } finally {
      setLoadingDemo('')
    }
  }

  return (
    <main className="app-shell">
      <section className="hero">
        <div>
          <p className="eyebrow">Topic 3 demo</p>
          <h1>RESTful vs GraphQL Library API</h1>
          <p className="hero-copy">
            A live dashboard for showing how Laravel REST routes and Lighthouse
            GraphQL queries fetch the same library data with different response
            shapes.
          </p>
        </div>
        <div className="status-panel">
          <span className="status-dot"></span>
          <div>
            <strong>Backend target</strong>
            <code>http://127.0.0.1:8000</code>
          </div>
        </div>
      </section>

      <section className="summary-grid" aria-label="API comparison summary">
        <div>
          <span className="summary-value">3</span>
          <span className="summary-label">Domain models</span>
        </div>
        <div>
          <span className="summary-value">15</span>
          <span className="summary-label">REST CRUD routes</span>
        </div>
        <div>
          <span className="summary-value">1</span>
          <span className="summary-label">GraphQL endpoint</span>
        </div>
        <div>
          <span className="summary-value">JSON</span>
          <span className="summary-label">Stateless HTTP API</span>
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <p className="eyebrow">Route map</p>
          <h2>How requests enter the backend</h2>
        </div>
        <div className="route-columns">
          <RouteTable title="REST resource routes" routes={restRoutes} />
          <RouteTable title="GraphQL route and queries" routes={graphRoutes} />
        </div>
      </section>

      <section className="demo-grid">
        <div className="demo-panel">
          <div className="section-heading">
            <p className="eyebrow">Live requests</p>
            <h2>Click during the presentation</h2>
          </div>

          <div className="button-stack">
            {Object.entries(demos).map(([key, demo]) => (
              <button
                className={key === activeDemo ? 'demo-button active' : 'demo-button'}
                disabled={loadingDemo === key}
                key={key}
                onClick={() => runDemo(key)}
                type="button"
              >
                <span>{demo.label}</span>
                <small>{demo.description}</small>
              </button>
            ))}
          </div>
        </div>

        <div className="response-panel">
          <div className="response-header">
            <div>
              <p className="eyebrow">{currentDemo.type} request</p>
              <h2>{currentDemo.label}</h2>
            </div>
            <span className="payload-badge">
              {currentResult ? `${getByteSize(currentResult)} bytes` : 'not run'}
            </span>
          </div>

          <pre className="request-box">{currentDemo.requestText}</pre>

          {error ? <p className="error-box">{error}</p> : null}

          <pre className="response-box">
            {currentResult
              ? formatJson(currentResult)
              : 'Click a request button to call the real API.'}
          </pre>
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <p className="eyebrow">Fetching efficiency</p>
          <h2>Payload comparison for the same book list screen</h2>
        </div>
        <div className="compare-grid">
          <MetricCard
            label="REST /api/books"
            value={comparison.rest ? `${comparison.rest} bytes` : 'Run REST'}
            note="Includes book details plus nested author and category objects."
          />
          <MetricCard
            label="GraphQL selected fields"
            value={comparison.graph ? `${comparison.graph} bytes` : 'Run GraphQL'}
            note="Returns only id, title, and published_year."
          />
          <MetricCard
            label="Avoided payload"
            value={comparison.saved ? `${comparison.saved} bytes` : 'Pending'}
            note="Shows over-fetching reduction in a visible number."
          />
        </div>
      </section>

      <section className="takeaway">
        <div>
          <h2>Presentation takeaway</h2>
          <p>
            REST is simple and resource-oriented. GraphQL is field-oriented and
            lets the client request exactly the nested data it needs.
          </p>
        </div>
        <div className="takeaway-tags">
          <span>Over-fetching</span>
          <span>Under-fetching</span>
          <span>Query shape</span>
          <span>Stateless API</span>
        </div>
      </section>
    </main>
  )
}

function RouteTable({ title, routes }) {
  return (
    <div className="route-table">
      <h3>{title}</h3>
      {routes.map((route) => (
        <article className="route-row" key={`${route.method}-${route.path}`}>
          <div>
            <span className={`method ${route.method.toLowerCase()}`}>
              {route.method}
            </span>
            <code>{route.path}</code>
          </div>
          <p>{route.purpose}</p>
          <small>{route.issue}</small>
        </article>
      ))}
    </div>
  )
}

function MetricCard({ label, value, note }) {
  return (
    <article className="metric-card">
      <span>{label}</span>
      <strong>{value}</strong>
      <p>{note}</p>
    </article>
  )
}

export default App
