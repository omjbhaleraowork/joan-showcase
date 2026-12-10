import { useMemo, useState } from 'react'
import { Car, Download, MapPin, Navigation, Plus, Route, Search, Sparkles, X } from 'lucide-react'
import { useApp } from '../store.jsx'
import { formatDate, money } from '../seed.js'
import { Button, EmptyState, PageHeader, StatusPill } from '../components/ui.jsx'
import { LogTripDialog } from '../components/dialogs.jsx'
import { downloadText, tripsCsv } from '../utils/exporters.js'

const FILTERS = [
  { id: 'all', label: 'All trips' },
  { id: 'business', label: 'Business' },
  { id: 'personal', label: 'Personal' },
]

export default function Mileage() {
  const app = useApp()
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [logOpen, setLogOpen] = useState(false)

  const personalKm = app.tripStats.totalKm - app.tripStats.businessKm

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return app.trips.filter((trip) => {
      if (filter !== 'all' && trip.type !== filter) return false
      if (!q) return true
      return `${trip.from} ${trip.to} ${trip.purpose}`.toLowerCase().includes(q)
    })
  }, [app.trips, filter, query])

  const exportTrips = () => {
    downloadText('JOAN-March-2026-mileage.csv', tripsCsv(app.trips), 'text/csv;charset=utf-8')
    app.notify('Mileage exported', {
      description: `${app.trips.length} trips · ${app.tripStats.totalKm} km written to CSV.`,
      tone: 'positive',
    })
  }

  return (
    <>
      <PageHeader
        title="Mileage"
        subtitle={`${app.tripStats.count} trips · ${app.tripStats.totalKm} km · ${app.workspace.month}`}
        actions={
          <>
            <Button icon={Download} onClick={exportTrips}>
              Export CSV
            </Button>
            <Button variant="primary" icon={Plus} onClick={() => setLogOpen(true)}>
              Log trip
            </Button>
          </>
        }
      />

      <div className="stat-strip mileage-stats">
        <article className="stat-card">
          <span className="stat-label">Business distance</span>
          <strong className="stat-value">{app.tripStats.businessKm} km</strong>
          <span className="stat-foot">{app.tripStats.businessPct}% of all driving</span>
        </article>
        <article className="stat-card">
          <span className="stat-label">Estimated deduction</span>
          <strong className="stat-value">{money(app.tripStats.deduction)}</strong>
          <span className="stat-foot">2026 IRS rate · 67¢/km</span>
        </article>
        <article className="stat-card">
          <span className="stat-label">Trips logged</span>
          <strong className="stat-value">{app.tripStats.count}</strong>
          <span className="stat-foot">
            {app.trips.filter((t) => t.type === 'business').length} business ·{' '}
            {app.trips.filter((t) => t.type === 'personal').length} personal
          </span>
        </article>
        <article className="stat-card">
          <span className="stat-label">Personal distance</span>
          <strong className="stat-value">{personalKm} km</strong>
          <span className="stat-foot">Not deductible, still documented</span>
        </article>
      </div>

      <div className="mileage-layout">
        <section className="card list-card mileage-list">
          <div className="list-toolbar">
            <div className="tabs" role="tablist" aria-label="Trip type">
              {FILTERS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={filter === item.id}
                  className={`tab ${filter === item.id ? 'is-active' : ''}`.trim()}
                  onClick={() => setFilter(item.id)}
                >
                  {item.label}
                  <span className="tab-count">
                    {item.id === 'all'
                      ? app.trips.length
                      : app.trips.filter((t) => t.type === item.id).length}
                  </span>
                </button>
              ))}
            </div>
            <div className="toolbar-right">
              <label className="search-field">
                <Search size={15} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search routes"
                  aria-label="Search routes"
                />
                {query ? (
                  <button type="button" aria-label="Clear search" onClick={() => setQuery('')}>
                    <X size={13} />
                  </button>
                ) : null}
              </label>
            </div>
          </div>

          {rows.length ? (
            <div className="table-wrap">
              <table className="data-table trips-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Route</th>
                    <th>Purpose</th>
                    <th className="num">Distance</th>
                    <th>Type</th>
                    <th className="num">Deduction</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((trip) => (
                    <tr key={trip.id}>
                      <td className="muted nowrap">{formatDate(trip.date)}</td>
                      <td>
                        <div className="route-cell">
                          <span className="route-mark">
                            <Navigation size={14} />
                          </span>
                          <div>
                            <strong>{trip.from}</strong>
                            <small>
                              <Route size={11} /> to {trip.to}
                            </small>
                          </div>
                        </div>
                      </td>
                      <td className="muted">{trip.purpose}</td>
                      <td className="num">{trip.distance} km</td>
                      <td>
                        <StatusPill status={trip.type} />
                      </td>
                      <td className="num">
                        {trip.type === 'business' ? money(trip.deduction) : <span className="muted">—</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              icon={Car}
              title="No trips match"
              description="Try another trip type, or log a new trip."
              action={
                <Button size="sm" onClick={() => { setQuery(''); setFilter('all') }}>
                  Clear filters
                </Button>
              }
            />
          )}

          <div className="list-foot">
            <span>
              Showing {rows.length} of {app.trips.length} trips
            </span>
            <span className="muted">Mileage is an estimate, not tax advice.</span>
          </div>
        </section>

        <aside className="mileage-side">
          <section className="card deduction-card-large">
            <div className="mini-label">March deduction</div>
            <div className="spend-figure">{money(app.tripStats.deduction)}</div>
            <div className="deduction-visual">
              <div
                className="donut"
                style={{
                  background: `conic-gradient(var(--accent) ${app.tripStats.businessPct * 3.6}deg, var(--sunken) 0deg)`,
                }}
              >
                <div className="donut-hole">
                  <strong>{app.tripStats.businessPct}%</strong>
                  <span>business</span>
                </div>
              </div>
              <div className="deduction-legend">
                <div>
                  <span className="legend-dot is-accent" />
                  <span>Business · {app.tripStats.businessKm} km</span>
                </div>
                <div>
                  <span className="legend-dot is-sunken" />
                  <span>Personal · {personalKm} km</span>
                </div>
              </div>
            </div>
            <p className="quiet-note">
              {app.tripStats.totalKm} km × 67¢. Log the route, not the fuel — the rate already covers the car.
            </p>
          </section>

          <section className="card route-map-card">
            <div className="card-head tight">
              <h2>This month’s routes</h2>
              <StatusPill tone="neutral" label="Sample" />
            </div>
            <RouteMap />
            <div className="route-map-foot">
              <span>
                <MapPin size={13} /> 9 stops across the Bay Area
              </span>
              <button type="button" className="small-link" onClick={() => setLogOpen(true)}>
                Add a route
              </button>
            </div>
          </section>

          <section className="card tip-card">
            <Sparkles size={16} />
            <div>
              <strong>One tap from your pocket</strong>
              <p>Log a trip the moment you park. The deduction is calculated as you type.</p>
            </div>
          </section>
        </aside>
      </div>

      <LogTripDialog open={logOpen} onClose={() => setLogOpen(false)} />
    </>
  )
}

function RouteMap() {
  return (
    <div className="route-map" aria-hidden="true">
      <svg viewBox="0 0 320 168" role="presentation">
        <defs>
          <pattern id="map-grid" width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M 28 0 L 0 0 0 28" fill="none" stroke="rgba(230,205,180,.55)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="320" height="168" fill="url(#map-grid)" />
        <path
          d="M28 132 C64 116 74 74 110 70 C146 66 150 106 184 96 C214 88 216 44 252 40 C272 37 286 50 296 34"
          fill="none"
          stroke="#F97316"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="1 7"
        />
        <circle cx="28" cy="132" r="5" fill="#201612" />
        <circle cx="110" cy="70" r="5" fill="#F97316" />
        <circle cx="184" cy="96" r="5" fill="#F97316" />
        <circle cx="252" cy="40" r="5" fill="#F97316" />
        <circle cx="296" cy="34" r="6" fill="#201612" />
        <circle cx="296" cy="34" r="11" fill="none" stroke="#F97316" strokeWidth="1.5" opacity=".55" />
      </svg>
      <span className="map-tag map-tag-home">Home</span>
      <span className="map-tag map-tag-site">Client site</span>
      <span className="map-tag map-tag-airport">SFO</span>
    </div>
  )
}
