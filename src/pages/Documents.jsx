import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowUpRight,
  CheckCheck,
  Download,
  FileText,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react'
import { useApp } from '../store.jsx'
import { formatDate, money } from '../seed.js'
import {
  Button,
  DocThumb,
  Drawer,
  EmptyState,
  IconButton,
  PageHeader,
  ReceiptPaper,
  StatusPill,
} from '../components/ui.jsx'
import { AddDocumentDialog, DeleteReceiptDialog, ExportMonthDialog } from '../components/dialogs.jsx'
import { downloadText } from '../utils/exporters.js'

const TABS = [
  { id: 'all', label: 'All' },
  { id: 'review', label: 'Needs review' },
  { id: 'processing', label: 'Processing' },
  { id: 'ready', label: 'Ready' },
]

export default function Documents() {
  const app = useApp()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [sort, setSort] = useState('newest')
  const [selected, setSelected] = useState(() => new Set())
  const [exportOpen, setExportOpen] = useState(false)
  const [deleteDoc, setDeleteDoc] = useState(null)
  const [addOpen, setAddOpen] = useState(() => params.get('add') === '1')

  const detailId = params.get('doc')
  const detail = detailId ? app.documents.find((d) => d.id === detailId) : null

  useEffect(() => {
    if (params.get('add') === '1') {
      setAddOpen(true)
      const next = new URLSearchParams(params)
      next.delete('add')
      setParams(next, { replace: true })
    }
  }, [params, setParams])

  useEffect(() => {
    setSelected(new Set())
  }, [tab, category])

  const counts = {
    all: app.documents.length,
    review: app.docCounts.review,
    processing: app.docCounts.processing,
    ready: app.docCounts.ready,
  }

  const categories = useMemo(
    () => Array.from(new Set(app.documents.map((d) => d.category))).sort(),
    [app.documents],
  )

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = app.documents.filter((doc) => {
      if (tab !== 'all' && doc.status !== tab) return false
      if (category !== 'all' && doc.category !== category) return false
      if (!q) return true
      return `${doc.merchant} ${doc.category} ${doc.type} ${doc.detail}`.toLowerCase().includes(q)
    })
    return [...filtered].sort((a, b) => {
      if (sort === 'amount') return b.amount - a.amount
      if (sort === 'merchant') return a.merchant.localeCompare(b.merchant)
      return b.date.localeCompare(a.date)
    })
  }, [app.documents, tab, category, query, sort])

  const openDoc = (id) => {
    const next = new URLSearchParams(params)
    next.set('doc', id)
    setParams(next)
  }

  const closeDoc = () => {
    const next = new URLSearchParams(params)
    next.delete('doc')
    setParams(next)
  }

  const toggle = (id) => {
    setSelected((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const allVisible = rows.length > 0 && rows.every((doc) => selected.has(doc.id))

  const toggleAll = () => {
    setSelected((current) => {
      const next = new Set(current)
      if (allVisible) rows.forEach((doc) => next.delete(doc.id))
      else rows.forEach((doc) => next.add(doc.id))
      return next
    })
  }

  const bulkReady = () => {
    selected.forEach((id) => app.completeReview(id))
    app.notify('Documents marked ready', {
      description: `${selected.size} document${selected.size === 1 ? '' : 's'} left the review queue.`,
      tone: 'positive',
    })
    setSelected(new Set())
  }

  const bulkDelete = () => {
    const count = selected.size
    selected.forEach((id) => app.deleteDocument(id))
    app.notify('Documents deleted', {
      description: `${count} document${count === 1 ? '' : 's'} removed and unlinked.`,
    })
    setSelected(new Set())
  }

  const downloadOne = (doc) => {
    downloadText(
      `${doc.merchant.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-${doc.date}.txt`,
      [
        doc.merchant,
        doc.type,
        formatDate(doc.date, true),
        `Category: ${doc.category}`,
        `Amount: ${money(doc.amount)}`,
        `Tax: ${money(doc.tax)}`,
        '',
        ...(doc.lineItems || []).map((item) => `${item.label}: ${money(item.value)}`),
        '',
        'Exported from the JOAN showcase. Sample data only.',
      ].join('\n'),
    )
    app.notify('Receipt downloaded', { description: `${doc.merchant} · text copy saved.` })
  }

  return (
    <>
      <PageHeader
        title="Documents"
        subtitle={`${app.docCounts.all} documents · ${app.docCounts.review} need review · ${app.workspace.month}`}
        actions={
          <>
            <Button icon={Download} onClick={() => setExportOpen(true)}>
              Export
            </Button>
            <Button variant="primary" icon={Plus} onClick={() => setAddOpen(true)}>
              Add document
            </Button>
          </>
        }
      />

      <section className="card list-card">
        <div className="list-toolbar">
          <div className="tabs" role="tablist" aria-label="Document status">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                className={`tab ${tab === item.id ? 'is-active' : ''}`.trim()}
                onClick={() => setTab(item.id)}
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
                placeholder="Search documents"
                aria-label="Search documents"
              />
              {query ? (
                <button type="button" aria-label="Clear search" onClick={() => setQuery('')}>
                  <X size={13} />
                </button>
              ) : null}
            </label>
            <label className="select-field">
              <SlidersHorizontal size={14} />
              <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
                <option value="all">All categories</option>
                {categories.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <label className="select-field">
              <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort documents">
                <option value="newest">Newest first</option>
                <option value="amount">Largest amount</option>
                <option value="merchant">Merchant A–Z</option>
              </select>
            </label>
          </div>
        </div>

        {selected.size ? (
          <div className="bulk-bar">
            <strong>{selected.size} selected</strong>
            <div className="bulk-actions">
              <Button size="sm" icon={CheckCheck} onClick={bulkReady}>
                Mark ready
              </Button>
              <Button size="sm" variant="ghost-danger" icon={Trash2} onClick={bulkDelete}>
                Delete
              </Button>
              <button type="button" className="link-button" onClick={() => setSelected(new Set())}>
                Clear
              </button>
            </div>
          </div>
        ) : null}

        {rows.length ? (
          <div className="table-wrap">
            <table className="data-table docs-table">
              <thead>
                <tr>
                  <th className="check-col">
                    <input
                      type="checkbox"
                      aria-label="Select all visible documents"
                      checked={allVisible}
                      onChange={toggleAll}
                    />
                  </th>
                  <th>Document</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th className="num">Amount</th>
                  <th>Status</th>
                  <th className="action-col" aria-label="Open" />
                </tr>
              </thead>
              <tbody>
                {rows.map((doc) => (
                  <tr
                    key={doc.id}
                    className={`is-clickable ${selected.has(doc.id) ? 'is-selected' : ''}`.trim()}
                    onClick={() => openDoc(doc.id)}
                  >
                    <td className="check-col" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        aria-label={`Select ${doc.merchant}`}
                        checked={selected.has(doc.id)}
                        onChange={() => toggle(doc.id)}
                      />
                    </td>
                    <td>
                      <div className="table-entity">
                        <DocThumb doc={doc} />
                        <div>
                          <strong>{doc.merchant}</strong>
                          <small>{doc.detail}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="category-chip">{doc.category}</span>
                    </td>
                    <td className="muted">{formatDate(doc.date)}</td>
                    <td className="num">
                      {doc.type === 'Statement' ? '—' : money(doc.amount)}
                    </td>
                    <td>
                      <StatusPill status={doc.matched && doc.status === 'ready' ? 'matched' : doc.status} />
                    </td>
                    <td className="action-col">
                      <ArrowUpRight size={15} className="row-arrow" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={FileText}
            title="No documents match"
            description="Try another status, category, or search term."
            action={
              <Button
                size="sm"
                onClick={() => {
                  setQuery('')
                  setCategory('all')
                  setTab('all')
                }}
              >
                Clear filters
              </Button>
            }
          />
        )}

        <div className="list-foot">
          <span>
            Showing {rows.length} of {app.documents.length} documents
          </span>
          <span className="muted">
            {app.docCounts.review} need review · {app.docCounts.processing} processing
          </span>
        </div>
      </section>

      <Drawer
        open={Boolean(detail)}
        onClose={closeDoc}
        title={detail?.merchant || 'Document'}
        description={detail ? `${detail.type} · ${formatDate(detail.date, true)} · ${detail.pages} page${detail.pages > 1 ? 's' : ''}` : ''}
        width={520}
        footer={
          detail ? (
            <>
              <Button variant="ghost-danger" icon={Trash2} onClick={() => setDeleteDoc(detail)}>
                Delete
              </Button>
              <span className="grow" />
              {detail.status === 'review' ? (
                <Button variant="primary" onClick={() => navigate(`/review/${detail.id}`)}>
                  Review receipt
                </Button>
              ) : (
                <Button variant="primary" icon={Download} onClick={() => downloadOne(detail)}>
                  Download
                </Button>
              )}
            </>
          ) : null
        }
      >
        {detail ? (
          <div className="doc-detail">
            <div className="doc-detail-top">
              <StatusPill status={detail.matched && detail.status === 'ready' ? 'matched' : detail.status} />
              <StatusPill tone="neutral" label={`${detail.confidence}% confidence`} />
              <span className="grow" />
              <IconButton label="Close" onClick={closeDoc}>
                <X size={16} />
              </IconButton>
            </div>

            <ReceiptPaper doc={detail} />

            <div className="detail-grid">
              <div>
                <span className="mini-label">Amount</span>
                <strong className="num">{money(detail.amount)}</strong>
              </div>
              <div>
                <span className="mini-label">Tax</span>
                <strong className="num">{money(detail.tax)}</strong>
              </div>
              <div>
                <span className="mini-label">Category</span>
                <strong>{detail.category}</strong>
              </div>
              <div>
                <span className="mini-label">Payment</span>
                <strong>{detail.payment || 'Not captured'}</strong>
              </div>
              <div>
                <span className="mini-label">Date</span>
                <strong>{formatDate(detail.date, true)}</strong>
              </div>
              <div>
                <span className="mini-label">Linked bank line</span>
                <strong>{detail.matched ? 'Yes' : 'Not yet'}</strong>
              </div>
            </div>

            <div className="detail-lines">
              <div className="mini-label">Line items</div>
              {(detail.lineItems || []).map((item, index) => (
                <div className="detail-line" key={`${item.label}-${index}`}>
                  <span>{item.label}</span>
                  <span className="num">{money(item.value)}</span>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </Drawer>

      <AddDocumentDialog open={addOpen} onClose={() => setAddOpen(false)} />
      <DeleteReceiptDialog
        open={Boolean(deleteDoc)}
        doc={deleteDoc}
        onClose={() => setDeleteDoc(null)}
        onDeleted={() => {
          setDeleteDoc(null)
          closeDoc()
        }}
      />
      <ExportMonthDialog open={exportOpen} onClose={() => setExportOpen(false)} />
    </>
  )
}
