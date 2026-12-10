import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  CircleAlert,
  Download,
  FileArchive,
  FileSpreadsheet,
  FileText,
  Plug,
  Sparkles,
  TrendingDown,
} from 'lucide-react'
import { useApp } from '../store.jsx'
import { money } from '../seed.js'
import { Button, CloseBar, PageHeader, Progress, StatusPill } from '../components/ui.jsx'
import { ExportMonthDialog } from '../components/dialogs.jsx'
import { accountantZip, downloadText, ledgerCsv, printSummary } from '../utils/exporters.js'

const MONTHS = [
  { month: 'Dec', value: 3800 },
  { month: 'Jan', value: 4120 },
  { month: 'Feb', value: 4663 },
  { month: 'Mar', value: 0 },
]

export default function Reports() {
  const app = useApp()
  const navigate = useNavigate()
  const [exportOpen, setExportOpen] = useState(false)
  const [busy, setBusy] = useState('')

  const monthBars = MONTHS.map((m) => (m.month === 'Mar' ? { ...m, value: app.spend } : m))
  const peak = Math.max(...monthBars.map((m) => m.value), 1)
  const topCategories = app.categoriesSpent.slice(0, 7)
  const categoryTotal = topCategories.reduce((sum, c) => sum + c.value, 0)

  const checklist = [
    {
      id: 'matched',
      title: 'Bank lines matched',
      detail: `${app.txStats.matched} of ${app.txStats.total} lines have a receipt`,
      done: app.txStats.unmatched === 0,
      to: '/transactions?filter=unmatched',
      action: 'Match lines',
    },
    {
      id: 'reviewed',
      title: 'Receipts reviewed',
      detail: `${app.docCounts.ready} of ${app.docCounts.all} documents are ready`,
      done: app.docCounts.review === 0,
      to: '/review',
      action: 'Review',
    },
    {
      id: 'missing',
      title: 'Missing receipts documented',
      detail: app.txStats.needsReceipt
        ? `${app.txStats.needsReceipt} charges over $75 still need one`
        : 'Every charge over $75 is documented',
      done: app.txStats.needsReceipt === 0,
      to: '/transactions?filter=missing',
      action: 'Find missing',
    },
    {
      id: 'mileage',
      title: 'Mileage logged',
      detail: `${app.tripStats.count} trips · ${app.tripStats.totalKm} km · ${money(app.tripStats.deduction)} deduction`,
      done: true,
      to: '/mileage',
      action: 'Open mileage',
    },
  ]

  const runPdf = () => {
    const opened = printSummary(app)
    if (!opened) app.notify('Popup blocked', { description: 'Allow popups to print the summary.', tone: 'danger' })
    else app.setLastExport('Mar 18, 2026')
  }

  const runCsv = () => {
    downloadText('JOAN-March-2026-ledger.csv', ledgerCsv(app.documents, app.transactions), 'text/csv;charset=utf-8')
    app.setLastExport('Mar 18, 2026')
    app.notify('CSV ledger exported', { description: `${app.txStats.total} bank lines and every document.`, tone: 'positive' })
  }

  const runZip = async () => {
    setBusy('zip')
    try {
      await accountantZip(app)
      app.setLastExport('Mar 18, 2026')
      app.notify('Accountant package prepared', {
        description: 'Originals, ledger, mileage log, claims, and cover sheet.',
        tone: 'positive',
      })
    } finally {
      setBusy('')
    }
  }

  return (
    <>
      <PageHeader
        title="Reports"
        subtitle={`${app.workspace.month} · month-end readiness and exports`}
        actions={
          <>
            <Button icon={FileText} onClick={runPdf}>
              Print summary
            </Button>
            <Button variant="primary" icon={Download} onClick={() => setExportOpen(true)}>
              Export month
            </Button>
          </>
        }
      />

      <section className="card readiness-card">
        <div className="readiness-main">
          <div className="readiness-eyebrow">
            <Sparkles size={14} /> Month-end readiness
          </div>
          <div className="readiness-figure">
            {app.readiness}
            <span>%</span>
          </div>
          <div className="readiness-words">
            March is <strong>{app.readiness >= 95 ? 'ready to hand off' : app.readiness >= 80 ? 'nearly ready' : 'still open'}</strong>.
            {app.txStats.unmatched
              ? ` One bank line is unmatched and ${app.docCounts.review} receipt${app.docCounts.review === 1 ? '' : 's'} need review.`
              : ' Every bank line has a receipt.'}
          </div>
          <Progress value={app.readiness} height={8} />
          <div className="readiness-meta">
            <span>{app.txStats.matched} of {app.txStats.total} matched</span>
            <span>{app.docCounts.review} to review</span>
            <span>{app.txStats.needsReceipt} missing receipts</span>
          </div>
        </div>

        <div className="readiness-side">
          <div className="checklist">
            {checklist.map((item) => (
              <div className={`checklist-row ${item.done ? 'is-done' : ''}`.trim()} key={item.id}>
                <span className="checklist-icon">
                  {item.done ? <CheckCircle2 size={17} /> : <CircleAlert size={17} />}
                </span>
                <div className="checklist-copy">
                  <strong>{item.title}</strong>
                  <small>{item.detail}</small>
                </div>
                {item.done ? (
                  <span className="checklist-done">Done</span>
                ) : (
                  <button type="button" className="small-link" onClick={() => navigate(item.to)}>
                    {item.action} <ArrowRight size={13} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="section-heading">
        <h2>Export</h2>
        <button type="button" className="small-link" onClick={() => navigate('/settings/connections')}>
          Ledger connections <ArrowRight size={13} />
        </button>
      </div>

      <div className="export-grid">
        <article className="export-card">
          <div className="export-icon">
            <FileText size={19} />
          </div>
          <div className="export-copy">
            <strong>PDF summary</strong>
            <p>One clean page. Totals by category, readiness, and mileage.</p>
          </div>
          <div className="export-card-foot">
            <span className="format-tag">PDF</span>
            <Button size="sm" onClick={runPdf}>
              Export
            </Button>
          </div>
        </article>

        <article className="export-card">
          <div className="export-icon">
            <FileSpreadsheet size={19} />
          </div>
          <div className="export-copy">
            <strong>CSV ledger</strong>
            <p>Every document and bank line, formatted for your bookkeeper.</p>
          </div>
          <div className="export-card-foot">
            <span className="format-tag">CSV</span>
            <Button size="sm" onClick={runCsv}>
              Export
            </Button>
          </div>
        </article>

        <article className="export-card">
          <div className="export-icon">
            <FileArchive size={19} />
          </div>
          <div className="export-copy">
            <strong>Accountant package</strong>
            <p>Originals, ledger, mileage log, claims, and a cover sheet in one ZIP.</p>
          </div>
          <div className="export-card-foot">
            <span className="format-tag">ZIP</span>
            <Button size="sm" onClick={runZip} disabled={busy === 'zip'}>
              {busy === 'zip' ? 'Preparing…' : 'Export'}
            </Button>
          </div>
        </article>

        <article className="export-card">
          <div className="export-icon">
            <Plug size={19} />
          </div>
          <div className="export-copy">
            <strong>Post to Xero</strong>
            <p>
              {app.connections.find((c) => c.id === 'xero')?.status === 'connected'
                ? 'Connected. Post March straight into your ledger.'
                : 'Connect once, then post the month straight into your ledger.'}
            </p>
          </div>
          <div className="export-card-foot">
            <span className="format-tag">Sync</span>
            <Button size="sm" onClick={() => navigate('/settings/connections')}>
              Open
            </Button>
          </div>
        </article>
      </div>

      <div className="report-grid">
        <section className="card report-card">
          <div className="card-head">
            <div>
              <h2>Spend by category</h2>
              <p className="card-subtitle">Receipts and invoices · {app.workspace.month}</p>
            </div>
            <span className="mini-total num">{money(app.spend)}</span>
          </div>
          <div className="category-table">
            {topCategories.map((category, index) => (
              <div className="category-table-row" key={category.name}>
                <span className={`category-dot dot-${index}`} />
                <span className="category-table-name">{category.name}</span>
                <div className="category-table-bar">
                  <span style={{ width: `${Math.max(4, (category.value / Math.max(1, topCategories[0].value)) * 100)}%` }} />
                </div>
                <span className="num">{money(category.value)}</span>
                <span className="muted num">
                  {Math.round((category.value / Math.max(1, categoryTotal)) * 100)}%
                </span>
              </div>
            ))}
          </div>
          <div className="category-table-foot">
            <span className="muted">Total across top categories</span>
            <strong className="num">{money(categoryTotal)}</strong>
          </div>
        </section>

        <div className="report-side">
          <section className="card trend-card">
            <div className="card-head tight">
              <div>
                <h2>Spend by month</h2>
                <p className="card-subtitle">Last four months</p>
              </div>
              <span className="trend-badge">
                <TrendingDown size={13} /> 8.2%
              </span>
            </div>
            <div className="bar-chart">
              {monthBars.map((bar) => (
                <div className={`bar-col ${bar.month === 'Mar' ? 'is-current' : ''}`.trim()} key={bar.month}>
                  <span className="bar-value num">{money(bar.value, 0)}</span>
                  <div className="bar-track">
                    <span style={{ height: `${Math.max(8, (bar.value / peak) * 100)}%` }} />
                  </div>
                  <span className="bar-label">{bar.month}</span>
                </div>
              ))}
            </div>
            <p className="quiet-note">March is 8.2% lower than February, with {app.docCounts.all} documents filed.</p>
          </section>

          <section className="card handoff-card">
            <div className="card-head tight">
              <h2>Hand off to your accountant</h2>
              <StatusPill status="ready" label="Read only" />
            </div>
            <p>
              {app.team.filter((m) => /account/i.test(m.role)).length
                ? 'Your accountant already has read-only access. Send the package when the close is finished.'
                : 'Invite them once. They get read-only access to every document, line, and report.'}
            </p>
            <div className="handoff-actions">
              <Button size="sm" variant="primary" icon={Download} onClick={runZip} disabled={busy === 'zip'}>
                {busy === 'zip' ? 'Preparing…' : 'Build package'}
              </Button>
              <Button size="sm" onClick={() => navigate('/settings/team')}>
                Team &amp; access
              </Button>
            </div>
            <div className="handoff-meta">
              <span>Last export</span>
              <strong>{app.lastExport}</strong>
            </div>
          </section>
        </div>
      </div>

      <CloseBar
        matched={app.txStats.matched}
        total={app.txStats.total}
        reviewCount={app.docCounts.review}
        compact
        title="Close status"
        caption={`${app.readiness}% ready · ${app.txStats.unmatched} unmatched · ${app.txStats.needsReceipt} missing receipts · ${app.tripStats.count} trips logged.`}
        actions={
          <Button icon={BarChart3} onClick={() => navigate('/')}>
            Back to overview
          </Button>
        }
      />

      <ExportMonthDialog open={exportOpen} onClose={() => setExportOpen(false)} />
    </>
  )
}
