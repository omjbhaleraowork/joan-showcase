import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Banknote,
  Car,
  FileText,
  ReceiptText,
  Sparkles,
  Wallet,
} from 'lucide-react'
import { useApp } from '../store.jsx'
import { formatDate, money, moneyShort } from '../seed.js'
import { ArrowLink, Button, CloseBar, DocThumb, PageHeader, Progress, StatusPill } from '../components/ui.jsx'
import { ExportMonthDialog } from '../components/dialogs.jsx'

export default function Overview() {
  const app = useApp()
  const navigate = useNavigate()
  const [exportOpen, setExportOpen] = useState(false)

  const lowConfidence = app.reviewQueue.filter((d) => d.confidence < 80).length
  const unmatched = app.transactions.find((t) => t.status === 'unmatched')
  const missing = app.missingReceipts.length
  const activity = app.documents.slice(0, 4)
  const topCategories = app.categoriesSpent.slice(0, 4)

  return (
    <>
      <PageHeader
        title="Overview"
        subtitle={`${app.workspace.month} · ${app.docCounts.all} documents · updated 2 minutes ago`}
        actions={
          <>
            <Button variant="primary" onClick={() => navigate('/review')}>
              Review {app.docCounts.review} receipts
            </Button>
            <Button onClick={() => setExportOpen(true)}>Export</Button>
          </>
        }
      />

      <CloseBar
        matched={app.txStats.matched}
        total={app.txStats.total}
        reviewCount={app.docCounts.review}
      />

      <div className="section-heading">
        <h2>Needs attention</h2>
      </div>

      <div className="grid-attention">
        <article className="attention-card">
          <div className="attention-top">
            <span className="attention-icon">
              <ReceiptText size={17} />
            </span>
            <span className="attention-tag">Documents</span>
          </div>
          <h3>
            {app.docCounts.review} receipt{app.docCounts.review === 1 ? '' : 's'} need review
          </h3>
          <p>
            {lowConfidence} low-confidence scan{lowConfidence === 1 ? '' : 's'} and{' '}
            {Math.max(0, app.docCounts.review - lowConfidence)} without a category
          </p>
          <button type="button" className="card-link" onClick={() => navigate('/review')}>
            Review receipts <ArrowRight size={15} />
          </button>
        </article>

        <article className="attention-card">
          <div className="attention-top">
            <span className="attention-icon">
              <Banknote size={17} />
            </span>
            <span className="attention-tag">Transactions</span>
          </div>
          <h3>
            {missing} transaction{missing === 1 ? '' : 's'} are missing receipts
          </h3>
          <p>Charges over $75 need documentation</p>
          <button type="button" className="card-link" onClick={() => navigate('/transactions?filter=missing')}>
            Find missing <ArrowRight size={15} />
          </button>
        </article>

        <article className="attention-card">
          <div className="attention-top">
            <span className="attention-icon">
              <Wallet size={17} />
            </span>
            <span className="attention-tag">Matching</span>
          </div>
          <h3>
            {app.txStats.unmatched} bank line{app.txStats.unmatched === 1 ? '' : 's'} {app.txStats.unmatched === 1 ? 'is' : 'are'} unmatched
          </h3>
          <p>{unmatched ? `${unmatched.display} · ${money(Math.abs(unmatched.amount))} · ${formatDate(unmatched.date)}` : 'Every line has a receipt'}</p>
          <button type="button" className="card-link" onClick={() => navigate('/transactions?filter=unmatched')}>
            {unmatched ? 'Match now' : 'Open transactions'} <ArrowRight size={15} />
          </button>
        </article>
      </div>

      <div className="grid-main overview-main">
        <section className="card activity-card">
          <div className="card-head">
            <h2>Recent activity</h2>
            <button type="button" className="text-link" onClick={() => navigate('/documents')}>
              See all activity <ArrowRight size={14} />
            </button>
          </div>
          <div className="activity-list">
            {activity.map((doc) => (
              <button
                type="button"
                key={doc.id}
                className="activity-row"
                onClick={() => navigate(`/documents?doc=${doc.id}`)}
              >
                <DocThumb doc={doc} />
                <span className="activity-copy">
                  <strong>{doc.merchant}</strong>
                  <small>
                    {formatDate(doc.date)} · {doc.category}
                  </small>
                </span>
                <span className="activity-amount num">{money(doc.amount)}</span>
                <span className="activity-status">
                  <StatusPill
                    status={doc.status === 'ready' && doc.matched ? 'matched' : doc.status}
                  />
                </span>
                <ArrowUpRight size={15} className="row-arrow" />
              </button>
            ))}
          </div>
        </section>

        <div className="overview-side">
          <section className="card spend-card">
            <div className="mini-label">Spent in March</div>
            <div className="spend-figure">{money(app.spend)}</div>
            <div className="spend-meta">
              <span className="positive-text">8.2% less than February</span>
              <span>{app.docCounts.all} receipts · {missing} missing</span>
            </div>
          </section>

          <section className="card category-card">
            <div className="card-head tight">
              <h2>Where it went</h2>
              <button type="button" className="small-link" onClick={() => navigate('/reports')}>
                All
              </button>
            </div>
            <div className="category-rows">
              {topCategories.map((category) => (
                <div className="category-row" key={category.name}>
                  <span>{category.name}</span>
                  <strong className="num">{money(category.value, 0)}</strong>
                </div>
              ))}
            </div>
            <div className="category-bar" aria-hidden="true">
              {topCategories.map((category, index) => (
                <span
                  key={category.name}
                  className={`category-seg seg-${index}`}
                  style={{ width: `${(category.value / Math.max(1, app.spend)) * 100}%` }}
                />
              ))}
            </div>
          </section>

          <section className="card accountant-card">
            <div className="card-head tight">
              <h2>For your accountant</h2>
              <StatusPill status="review" label="Not yet" />
            </div>
            <p>
              {missing} receipt{missing === 1 ? '' : 's'} are still missing for {app.workspace.monthShort}.
            </p>
            <button type="button" className="text-link" onClick={() => navigate('/transactions?filter=missing')}>
              Find missing receipts <ArrowRight size={14} />
            </button>
          </section>
        </div>
      </div>

      <div className="overview-footnote">
        <Sparkles size={15} />
        <span>
          The close bar is the one number that matters. Everything else on this page explains it.
        </span>
        <button type="button" className="small-link" onClick={() => navigate('/reports')}>
          See month-end readiness
        </button>
      </div>

      <ExportMonthDialog open={exportOpen} onClose={() => setExportOpen(false)} />
    </>
  )
}
