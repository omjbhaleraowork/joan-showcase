import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
  SkipForward,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { useApp } from '../store.jsx'
import { formatDate, money } from '../seed.js'
import {
  Button,
  DocThumb,
  EmptyState,
  Field,
  PageHeader,
  Progress,
  ReceiptPaper,
  StatusPill,
} from '../components/ui.jsx'
import { DeleteReceiptDialog } from '../components/dialogs.jsx'

export default function Review() {
  const app = useApp()
  const navigate = useNavigate()
  const { id } = useParams()
  const queue = app.reviewQueue
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [saved, setSaved] = useState(false)

  const doc = id ? app.documents.find((d) => d.id === id) : queue[0]
  const editable = doc?.status === 'review'
  const categories = useMemo(
    () => Array.from(new Set([...(doc ? [doc.category] : []), ...app.categories.map((c) => c.name)])).sort(),
    [app.categories, doc],
  )

  const [form, setForm] = useState(() => toForm(doc))

  useEffect(() => {
    setForm(toForm(doc))
    setSaved(false)
  }, [doc?.id])

  useEffect(() => {
    if (!id && queue[0]) navigate(`/review/${queue[0].id}`, { replace: true })
  }, [id, queue, navigate])

  const set = (patch) => setForm((current) => ({ ...current, ...patch }))

  if (!queue.length) {
    return (
      <>
        <PageHeader
          title="Review"
          subtitle={`Receipt review queue · ${app.workspace.month}`}
          actions={
            <Button variant="primary" icon={FileText} onClick={() => navigate('/documents')}>
              Open documents
            </Button>
          }
        />
        <div className="card review-done">
          <EmptyState
            icon={CheckCircle2}
            title="Every receipt is reviewed"
            description="Nothing else needs you here. The close bar on Overview has moved forward."
            action={
              <div className="empty-actions">
                <Button variant="primary" onClick={() => navigate('/transactions')}>
                  Check bank lines
                </Button>
                <Button onClick={() => navigate('/reports')}>See readiness</Button>
              </div>
            }
          />
        </div>
      </>
    )
  }

  if (!doc) {
    return (
      <div className="card review-done">
        <EmptyState
          icon={FileText}
          title="This receipt is no longer in the queue"
          description="It may have been reviewed or deleted already."
          action={
            <Button variant="primary" onClick={() => navigate(`/review/${queue[0].id}`, { replace: true })}>
              Back to the queue
            </Button>
          }
        />
      </div>
    )
  }

  const position = Math.max(1, queue.findIndex((d) => d.id === doc.id) + 1)
  const nextDoc = queue.find((d) => d.id !== doc.id)

  const goNext = () => {
    if (nextDoc) navigate(`/review/${nextDoc.id}`, { replace: true })
    else navigate('/review', { replace: true })
  }

  const save = () => {
    app.completeReview(doc.id, {
      merchant: form.merchant.trim() || doc.merchant,
      category: form.category,
      amount: Number(form.amount) || 0,
      tax: Number(form.tax) || 0,
      date: form.date,
      payment: form.payment,
    })
    app.notify('Receipt reviewed', {
      description: `${doc.merchant} is ready${form.category !== doc.category ? ` and filed under ${form.category}` : ''}.`,
      tone: 'positive',
    })
    setSaved(true)
    window.setTimeout(goNext, 180)
  }

  const reviewed = [0, 3, 9, 11, 13, 14, 17].length - queue.length
  const confidence = Number(form.confidence ?? doc.confidence ?? 0)

  return (
    <>
      <PageHeader
        eyebrow="March close"
        title="Review"
        subtitle={`${queue.length} receipt${queue.length === 1 ? '' : 's'} need you · receipt ${position} of ${queue.length}`}
        actions={
          <>
            <Button icon={ArrowLeft} onClick={() => navigate('/documents')}>
              All documents
            </Button>
            <Button variant="primary" icon={SkipForward} onClick={goNext} disabled={!nextDoc}>
              Skip for now
            </Button>
          </>
        }
      />

      <div className="review-progress">
        <div className="review-progress-copy">
          <strong>{queue.length} left</strong>
          <span>{reviewed} reviewed this session</span>
        </div>
        <Progress value={Math.round((reviewed / 7) * 100)} />
        <span className="review-progress-pct">{Math.round((reviewed / 7) * 100)}%</span>
      </div>

      {saved ? (
        <div className="inline-callout positive">
          <CheckCircle2 size={16} />
          <p>
            <strong>Saved.</strong> Moving to the next receipt…
          </p>
        </div>
      ) : null}

      <div className="review-layout">
        <aside className="card review-queue" aria-label="Review queue">
          <div className="review-queue-head">
            <h2>Queue</h2>
            <span className="pill pill-attention">{queue.length}</span>
          </div>
          <div className="review-queue-list">
            {queue.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`review-queue-item ${item.id === doc.id ? 'is-active' : ''}`.trim()}
                onClick={() => navigate(`/review/${item.id}`)}
              >
                <DocThumb doc={item} small />
                <span className="review-queue-copy">
                  <strong>{item.merchant}</strong>
                  <small>
                    {formatDate(item.date)} · {money(item.amount)}
                  </small>
                </span>
                <span className={`confidence-dot ${item.confidence < 80 ? 'is-low' : ''}`.trim()}>
                  {item.confidence}%
                </span>
              </button>
            ))}
          </div>
          <div className="review-queue-foot">
            <Sparkles size={14} />
            <span>We pre-fill every field — you only fix what looks wrong.</span>
          </div>
        </aside>

        <div className="review-main">
          <section className="card receipt-stage">
            <div className="receipt-stage-head">
              <div>
                <h2>{doc.merchant}</h2>
                <p>
                  {doc.detail} · uploaded {formatDate(doc.date)}
                </p>
              </div>
              <StatusPill status={doc.status} />
            </div>
            <ReceiptPaper doc={{ ...doc, ...form, amount: Number(form.amount) || 0 }} />
            <div className="receipt-stage-foot">
              <span className="muted">Scanned page 1 of {doc.pages}</span>
              <button type="button" className="link-button" onClick={() => setDeleteOpen(true)}>
                Delete receipt
              </button>
            </div>
          </section>

          <section className="card review-form">
            <div className="review-form-head">
              <h2>Check the details</h2>
              <span className={`confidence-badge ${confidence < 80 ? 'is-low' : ''}`.trim()}>
                {confidence}% confidence
              </span>
            </div>
            <p className="review-form-note">
              {confidence < 80
                ? 'This scan is fuzzy. Compare the amount and date with the paper before saving.'
                : 'Everything below was read from the receipt. Correct anything that looks off.'}
            </p>

            <div className="form-grid two">
              <Field label="Merchant">
                <input className="input" value={form.merchant} onChange={(e) => set({ merchant: e.target.value })} />
              </Field>
              <Field label="Date">
                <input className="input" type="date" value={form.date} onChange={(e) => set({ date: e.target.value })} />
              </Field>
              <Field label="Amount">
                <input
                  className="input"
                  type="number"
                  step="0.01"
                  value={form.amount}
                  onChange={(e) => set({ amount: e.target.value })}
                />
              </Field>
              <Field label="Tax">
                <input
                  className="input"
                  type="number"
                  step="0.01"
                  value={form.tax}
                  onChange={(e) => set({ tax: e.target.value })}
                />
              </Field>
              <Field label="Category">
                <select className="input" value={form.category} onChange={(e) => set({ category: e.target.value })}>
                  {categories.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </Field>
              <Field label="Paid with">
                <input
                  className="input"
                  value={form.payment}
                  placeholder="Visa •• 4242"
                  onChange={(e) => set({ payment: e.target.value })}
                />
              </Field>
            </div>

            {confidence < 80 ? (
              <div className="confidence-check">
                <div className="confidence-check-head">
                  <span>What to check</span>
                  <strong>{Math.max(0, 100 - confidence)}% uncertain</strong>
                </div>
                <Progress value={confidence} tone="attention" />
                <ul>
                  <li>Amount and tax both read from the same printed line.</li>
                  <li>Category is a guess from the merchant name.</li>
                  <li>Date is taken from the top of the scan.</li>
                </ul>
              </div>
            ) : null}

            <div className="review-form-actions">
              <Button variant="ghost-danger" icon={Trash2} onClick={() => setDeleteOpen(true)}>
                Delete
              </Button>
              <span className="grow" />
              <Button icon={SkipForward} onClick={goNext} disabled={!nextDoc}>
                Skip
              </Button>
              <Button variant="primary" iconRight={ArrowRight} onClick={save}>
                Save and next
              </Button>
            </div>
          </section>
        </div>
      </div>

      <DeleteReceiptDialog
        open={deleteOpen}
        doc={doc}
        onClose={() => setDeleteOpen(false)}
        onDeleted={() => {
          setDeleteOpen(false)
          goNext()
        }}
      />
    </>
  )
}

function toForm(doc) {
  return {
    merchant: doc?.merchant || '',
    category: doc?.category || 'Uncategorized',
    amount: doc?.amount ?? 0,
    tax: doc?.tax ?? 0,
    date: doc?.date || '2026-03-18',
    payment: doc?.payment || '',
    confidence: doc?.confidence ?? 0,
  }
}
