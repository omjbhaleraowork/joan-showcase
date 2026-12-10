import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowUpRight,
  CheckCircle2,
  Download,
  Landmark,
  Link2,
  RefreshCw,
  Search,
  Unlink,
  Wallet,
  X,
} from 'lucide-react'
import { useApp } from '../store.jsx'
import { formatDate, money } from '../seed.js'
import {
  Button,
  CloseBar,
  Drawer,
  EmptyState,
  IconButton,
  PageHeader,
  Progress,
  StatusPill,
} from '../components/ui.jsx'
import { ConfirmMatchDialog, ExportMonthDialog, MarkNoReceiptDialog } from '../components/dialogs.jsx'

const TABS = [
  { id: 'all', label: 'All lines' },
  { id: 'matched', label: 'Matched' },
  { id: 'unmatched', label: 'Unmatched' },
  { id: 'missing', label: 'Missing receipts' },
]

export default function Transactions() {
  const app = useApp()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [tab, setTab] = useState(() => {
    const filter = params.get('filter')
    return ['unmatched', 'missing', 'matched'].includes(filter) ? filter : 'all'
  })
  const [query, setQuery] = useState('')
  const [account, setAccount] = useState('all')
  const [exportOpen, setExportOpen] = useState(false)
  const [match, setMatch] = useState(null)
  const [noReceipt, setNoReceipt] = useState(null)

  const detailId = params.get('tx')
  const detail = detailId ? app.transactions.find((t) => t.id === detailId) : null

  useEffect(() => {
    const filter = params.get('filter')
    if (['unmatched', 'missing', 'matched'].includes(filter)) setTab(filter)
  }, [params])

  const accounts = useMemo(
    () => Array.from(new Set(app.transactions.map((t) => t.account))).sort(),
    [app.transactions],
  )

  const counts = {
    all: app.txStats.total,
    matched: app.txStats.matched,
    unmatched: app.txStats.unmatched,
    missing: app.txStats.needsReceipt,
  }

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return app.transactions.filter((tx) => {
      if (tab === 'matched' && tx.status !== 'matched') return false
      if (tab === 'unmatched' && tx.status !== 'unmatched') return false
      if (tab === 'missing' && !(tx.missingReceipt && !tx.markedNoReceipt)) return false
      if (account !== 'all' && tx.account !== account) return false
      if (!q) return true
      return `${tx.merchant} ${tx.display} ${tx.category} ${tx.account}`.toLowerCase().includes(q)
    })
  }, [app.transactions, tab, account, query])

  const openTx = (id) => {
    const next = new URLSearchParams(params)
    next.set('tx', id)
    setParams(next)
  }

  const closeTx = () => {
    const next = new URLSearchParams(params)
    next.delete('tx')
    setParams(next)
  }

  const switchTab = (id) => {
    setTab(id)
    const next = new URLSearchParams(params)
    next.delete('filter')
    setParams(next, { replace: true })
  }

  const suggestedDoc = (tx) => {
    if (!tx) return null
    if (tx.receiptId) return app.documents.find((d) => d.id === tx.receiptId) || null
    return (
      app.documents.find(
        (d) => Math.abs(d.amount - Math.abs(tx.amount)) < 0.01 && d.status !== 'processing',
      ) ||
      app.documents.find((d) => d.status === 'review') ||
      null
    )
  }

  const detailDoc = detail ? app.documents.find((d) => d.id === detail.receiptId) : null

  return (
    <>
      <PageHeader
        title="Transactions"
        subtitle={`${app.txStats.total} bank lines · ${app.txStats.matched} matched · ${app.workspace.month}`}
        actions={
          <>
            <Button icon={RefreshCw} onClick={() => app.markSynced()}>
              Sync now
            </Button>
            <Button variant="primary" icon={Download} onClick={() => setExportOpen(true)}>
              Export
            </Button>
          </>
        }
      />

      <CloseBar
        matched={app.txStats.matched}
        total={app.txStats.total}
        reviewCount={app.docCounts.review}
        title="March close"
        actions={
          app.txStats.unmatched ? (
            <Button
              variant="primary"
              onClick={() => {
                const first = app.transactions.find((t) => t.status === 'unmatched')
                if (first) openTx(first.id)
              }}
            >
              Review the unmatched line
            </Button>
          ) : (
            <Button variant="primary" onClick={() => navigate('/reports')}>
              See readiness
            </Button>
          )
        }
      >
        <div className="close-stats">
          <div>
            <span>Unmatched</span>
            <strong>{app.txStats.unmatched}</strong>
          </div>
          <div>
            <span>Missing receipts</span>
            <strong>{app.txStats.needsReceipt}</strong>
          </div>
          <div>
            <span>Auto-matched</span>
            <strong>{app.txStats.matched - 4}</strong>
          </div>
        </div>
      </CloseBar>

      <section className="card list-card">
        <div className="list-toolbar">
          <div className="tabs" role="tablist" aria-label="Transaction status">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                className={`tab ${tab === item.id ? 'is-active' : ''}`.trim()}
                onClick={() => switchTab(item.id)}
              >
                {item.label}
                <span className="tab-count">{counts[item.id]}</span>
              </button>
            ))}
          </div>
          <div className="toolbar-right">
            <label className="search-field">
              <Search size={15} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search bank lines"
                aria-label="Search bank lines"
              />
              {query ? (
                <button type="button" aria-label="Clear search" onClick={() => setQuery('')}>
                  <X size={13} />
                </button>
              ) : null}
            </label>
            <label className="select-field">
              <select value={account} onChange={(e) => setAccount(e.target.value)} aria-label="Filter by account">
                <option value="all">All accounts</option>
                {accounts.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {tab === 'unmatched' && app.txStats.unmatched ? (
          <div className="inline-callout attention">
            <Wallet size={16} />
            <p>
              <strong>Starbucks · $18.40</strong> is a 98% match with a receipt already in Documents. Confirm it
              and March moves one line closer to ready.
            </p>
          </div>
        ) : null}

        {tab === 'missing' && counts.missing ? (
          <div className="inline-callout">
            <Landmark size={16} />
            <p>
              {counts.missing} charges over $75 have no receipt. Add one, or mark the line as no receipt needed —
              it stays in your books either way.
            </p>
          </div>
        ) : null}

        {rows.length ? (
          <div className="table-wrap">
            <table className="data-table tx-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Bank line</th>
                  <th>Account</th>
                  <th>Category</th>
                  <th>Receipt</th>
                  <th className="num">Amount</th>
                  <th>Status</th>
                  <th className="action-col" aria-label="Open" />
                </tr>
              </thead>
              <tbody>
                {rows.map((tx) => {
                  const missing = tx.missingReceipt && !tx.markedNoReceipt
                  return (
                    <tr
                      key={tx.id}
                      className={`is-clickable ${tx.status === 'unmatched' ? 'is-highlighted' : ''}`.trim()}
                      onClick={() => openTx(tx.id)}
                    >
                      <td className="muted nowrap">{formatDate(tx.date)}</td>
                      <td>
                        <div className="table-entity">
                          <span className="bank-mark">
                            <Landmark size={15} />
                          </span>
                          <div>
                            <strong>{tx.display}</strong>
                            <small>{tx.merchant}</small>
                          </div>
                        </div>
                      </td>
                      <td className="muted nowrap">{tx.account}</td>
                      <td>
                        <span className="category-chip">{tx.category}</span>
                      </td>
                      <td>
                        {tx.status === 'unmatched' ? (
                          <span className="receipt-state is-suggested">
                            <Link2 size={13} /> Suggested
                          </span>
                        ) : tx.receiptId ? (
                          <span className="receipt-state is-linked">
                            <Link2 size={13} /> Linked
                          </span>
                        ) : missing ? (
                          <button
                            type="button"
                            className="receipt-state is-missing"
                            onClick={(e) => {
                              e.stopPropagation()
                              setNoReceipt(tx)
                            }}
                          >
                            Missing · mark
                          </button>
                        ) : (
                          <span className="receipt-state is-none">No receipt needed</span>
                        )}
                      </td>
                      <td className="num">{money(tx.amount)}</td>
                      <td>
                        <StatusPill status={tx.status} />
                      </td>
                      <td className="action-col">
                        {tx.status === 'unmatched' ? (
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={(e) => {
                              e.stopPropagation()
                              setMatch({ tx, doc: suggestedDoc(tx) })
                            }}
                          >
                            Match
                          </Button>
                        ) : (
                          <ArrowUpRight size={15} className="row-arrow" />
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={CheckCircle2}
            title={tab === 'missing' ? 'Every charge is documented' : tab === 'unmatched' ? 'Every bank line is matched' : 'Nothing here'}
            description={
              tab === 'missing'
                ? 'There are no outstanding missing receipts for March.'
                : 'Try a different status or clear the search.'
            }
            action={
              <Button
                size="sm"
                onClick={() => {
                  setQuery('')
                  setAccount('all')
                  switchTab('all')
                }}
              >
                Clear filters
              </Button>
            }
          />
        )}

        <div className="list-foot">
          <span>
            Showing {rows.length} of {app.txStats.total} bank lines
          </span>
          <span className="muted">Read-only connection · last sync {app.lastSync}</span>
        </div>
      </section>

      <Drawer
        open={Boolean(detail)}
        onClose={closeTx}
        title={detail?.display || 'Bank line'}
        description={detail ? `${detail.merchant} · ${detail.account}` : ''}
        width={500}
        footer={
          detail ? (
            <>
              {detailDoc ? (
                <Button onClick={() => navigate(`/documents?doc=${detailDoc.id}`)}>View receipt</Button>
              ) : null}
              <span className="grow" />
              {detail.status === 'unmatched' ? (
                <Button
                  variant="primary"
                  onClick={() => setMatch({ tx: detail, doc: suggestedDoc(detail) })}
                >
                  Confirm match
                </Button>
              ) : detail.missingReceipt && !detail.markedNoReceipt ? (
                <Button variant="primary" onClick={() => setNoReceipt(detail)}>
                  Mark no receipt
                </Button>
              ) : detail.receiptId ? (
                <Button
                  variant="ghost-danger"
                  icon={Unlink}
                  onClick={() => {
                    app.unlinkMatch(detail.id)
                    closeTx()
                  }}
                >
                  Unlink
                </Button>
              ) : (
                <Button variant="primary" onClick={() => navigate('/documents')}>
                  Add a receipt
                </Button>
              )}
            </>
          ) : null
        }
      >
        {detail ? (
          <div className="tx-detail">
            <div className="tx-detail-amount">
              <span className="mini-label">Amount</span>
              <strong>{money(detail.amount)}</strong>
              <div className="tx-detail-badges">
                <StatusPill status={detail.status} />
                {detail.receiptId ? <StatusPill status="matched" label="Receipt linked" /> : null}
                {detail.markedNoReceipt ? <StatusPill tone="neutral" label="No receipt needed" /> : null}
              </div>
            </div>

            <div className="detail-grid">
              <div>
                <span className="mini-label">Date</span>
                <strong>{formatDate(detail.date, true)}</strong>
              </div>
              <div>
                <span className="mini-label">Account</span>
                <strong>{detail.account}</strong>
              </div>
              <div>
                <span className="mini-label">Category</span>
                <strong>{detail.category}</strong>
              </div>
              <div>
                <span className="mini-label">Raw descriptor</span>
                <strong className="mono">{detail.merchant}</strong>
              </div>
            </div>

            {detail.status === 'unmatched' ? (
              <div className="match-suggestion">
                <div className="match-suggestion-head">
                  <span className="match-icon">
                    <Link2 size={16} />
                  </span>
                  <div>
                    <strong>Suggested match · {detail.confidence}%</strong>
                    <small>{detail.description || 'Same merchant, exact amount, same day'}</small>
                  </div>
                </div>
                {suggestedDoc(detail) ? (
                  <div className="match-doc-row">
                    <div>
                      <strong>{suggestedDoc(detail).merchant}</strong>
                      <small>
                        {formatDate(suggestedDoc(detail).date)} · {money(suggestedDoc(detail).amount)}
                      </small>
                    </div>
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => setMatch({ tx: detail, doc: suggestedDoc(detail) })}
                    >
                      Confirm match
                    </Button>
                  </div>
                ) : (
                  <p className="quiet-note">No candidate receipt yet. Add one from Documents.</p>
                )}
              </div>
            ) : detail.receiptId && detailDoc ? (
              <button type="button" className="linked-doc" onClick={() => navigate(`/documents?doc=${detailDoc.id}`)}>
                <span className="doc-thumb">
                  <Link2 size={16} />
                </span>
                <span className="grow">
                  <strong>{detailDoc.merchant}</strong>
                  <small>
                    {detailDoc.type} · {formatDate(detailDoc.date)} · {money(detailDoc.amount)}
                  </small>
                </span>
                <ArrowUpRight size={15} />
              </button>
            ) : detail.markedNoReceipt ? (
              <div className="inline-callout">
                <CheckCircle2 size={16} />
                <p>
                  <strong>No receipt needed</strong>
                  <br />
                  {detail.noReceiptReason || 'Marked by you.'}
                </p>
              </div>
            ) : (
              <div className="inline-callout attention">
                <Landmark size={16} />
                <p>
                  <strong>This line is missing a receipt.</strong>
                  <br />
                  Add one, or mark it as no receipt needed to clear it from the close.
                </p>
              </div>
            )}

            <div className="mini-progress">
              <div className="mini-progress-head">
                <span>Receipt confidence</span>
                <strong>{detail.confidence || 0}%</strong>
              </div>
              <Progress value={detail.confidence || 0} />
              <small className="muted">Based on amount, date, and merchant name.</small>
            </div>
          </div>
        ) : null}
      </Drawer>

      <ConfirmMatchDialog
        open={Boolean(match)}
        tx={match?.tx}
        doc={match?.doc}
        onClose={() => setMatch(null)}
        onChooseAnother={() => {
          setMatch(null)
          navigate('/documents')
        }}
      />
      <MarkNoReceiptDialog
        open={Boolean(noReceipt)}
        tx={noReceipt}
        onClose={() => setNoReceipt(null)}
      />
      <ExportMonthDialog open={exportOpen} onClose={() => setExportOpen(false)} />
    </>
  )
}
