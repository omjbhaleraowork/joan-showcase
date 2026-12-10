import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  Camera,
  Check,
  FileText,
  Info,
  Landmark,
  RefreshCw,
  UploadCloud,
} from 'lucide-react'
import { useApp } from '../store.jsx'
import { money } from '../seed.js'
import { Button, Dialog, Field, ReceiptPaper, StatusPill, Toggle } from './ui.jsx'
import {
  accountantZip,
  downloadText,
  ledgerCsv,
  printSummary,
  tripsCsv,
} from '../utils/exporters.js'

// ---------------------------------------------------------------------------
// Add document
// ---------------------------------------------------------------------------

export function AddDocumentDialog({ open, onClose }) {
  const { addDocument, notify } = useApp()
  const [file, setFile] = useState(null)
  const [dragging, setDragging] = useState(false)
  const fileRef = useRef(null)
  const cameraRef = useRef(null)

  useEffect(() => {
    if (open) setFile(null)
  }, [open])

  const pick = (event) => {
    const chosen = event.target.files?.[0]
    if (chosen) setFile(chosen)
    event.target.value = ''
  }

  const submit = () => {
    const merchant = file
      ? file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()).slice(0, 40)
      : 'Blue Bottle Coffee'
    addDocument({
      merchant: merchant || 'New receipt',
      amount: file ? 63.2 : 18.4,
      category: file ? 'Uncategorized' : 'Meals',
      type: 'Receipt',
      date: '2026-03-18',
    })
    onClose()
    notify(file ? 'Upload started' : 'Sample receipt added', {
      description: file ? `${file.name} is being read now.` : 'Blue Bottle Coffee · $18.40 is being read now.',
    })
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Add document"
      description="Upload a receipt, invoice, or statement. We read the merchant, amount, and date, then look for a matching transaction."
      width={480}
      footer={
        <>
          <button type="button" className="btn btn-ghost btn-md" onClick={onClose}>
            Cancel
          </button>
          <Button variant="primary" onClick={submit}>
            Add document
          </Button>
        </>
      }
    >
      <div
        className={`dropzone ${dragging ? 'is-over' : ''}`.trim()}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          const dropped = e.dataTransfer.files?.[0]
          if (dropped) setFile(dropped)
        }}
      >
        <span className="dropzone-icon">
          <UploadCloud size={22} strokeWidth={1.7} />
        </span>
        {file ? (
          <>
            <strong>{file.name}</strong>
            <span className="dropzone-hint">{(file.size / 1024).toFixed(0)} KB · ready to read</span>
          </>
        ) : (
          <>
            <strong>Drag files here, or choose below</strong>
            <span className="dropzone-hint">PDF, JPG, PNG, HEIC · up to 20 MB</span>
          </>
        )}
        <div className="dropzone-actions">
          <Button size="sm" icon={FileText} onClick={() => fileRef.current?.click()}>
            Choose files
          </Button>
          <Button size="sm" icon={Camera} onClick={() => cameraRef.current?.click()}>
            Scan with camera
          </Button>
        </div>
        <button type="button" className="link-button" onClick={() => setFile(null)}>
          Or add a sample receipt
        </button>
        <input ref={fileRef} type="file" accept=".pdf,.jpg,.jpeg,.png,.heic" hidden onChange={pick} />
        <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={pick} />
      </div>
      <div className="dialog-note">
        <Info size={14} />
        <span>We will not email, post, or send the document anywhere until you export it.</span>
      </div>
    </Dialog>
  )
}

// ---------------------------------------------------------------------------
// Confirm match
// ---------------------------------------------------------------------------

export function ConfirmMatchDialog({ open, onClose, tx, doc, onChooseAnother }) {
  const { confirmMatch } = useApp()
  if (!tx) return null
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Confirm match"
      description="These look like the same purchase. Confirming links the receipt to the bank line."
      width={480}
      footer={
        <>
          <button type="button" className="btn btn-ghost btn-md" onClick={onChooseAnother || onClose}>
            Choose another
          </button>
          <Button
            variant="primary"
            onClick={() => {
              if (doc) confirmMatch(tx.id, doc.id)
              onClose()
            }}
          >
            Confirm match
          </Button>
        </>
      }
    >
      <div className="match-pair">
        <div className="match-item">
          <span className="match-thumb">
            <FileText size={18} />
          </span>
          <div className="match-copy">
            <strong>{doc?.merchant || 'Receipt'}</strong>
            <small>{doc ? `${doc.date?.slice(5)} · ${doc.pages} page${doc.pages > 1 ? 's' : ''}` : 'Linked document'}</small>
          </div>
          <strong className="num">${Math.abs(tx.amount).toFixed(2)}</strong>
          <span className="match-tag">Receipt</span>
        </div>
        <div className="match-connector" aria-hidden="true" />
        <div className="match-item">
          <span className="match-thumb">
            <Landmark size={18} />
          </span>
          <div className="match-copy">
            <strong>{tx.merchant}</strong>
            <small>
              {tx.account} · {tx.date?.slice(5)}
            </small>
          </div>
          <strong className="num">−${Math.abs(tx.amount).toFixed(2)}</strong>
          <span className="match-tag">Bank</span>
        </div>
      </div>
      <p className="match-note">
        <Check size={14} /> Amount and date match exactly. Merchant name is a 94% match.
      </p>
    </Dialog>
  )
}

// ---------------------------------------------------------------------------
// Mark no receipt
// ---------------------------------------------------------------------------

export function MarkNoReceiptDialog({ open, onClose, tx }) {
  const { markNoReceipt } = useApp()
  const [reason, setReason] = useState('Under $75 — no documentation required')
  if (!tx) return null
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Mark as no receipt needed"
      description="This transaction leaves the missing-receipt list but stays in your books and reports."
      width={480}
      footer={
        <>
          <button type="button" className="btn btn-ghost btn-md" onClick={onClose}>
            Cancel
          </button>
          <Button
            variant="primary"
            onClick={() => {
              markNoReceipt(tx.id, reason)
              onClose()
            }}
          >
            Mark transaction
          </Button>
        </>
      }
    >
      <div className="mini-row">
        <span className="doc-thumb">
          <Landmark size={16} />
        </span>
        <div className="grow">
          <strong>{tx.merchant}</strong>
          <small>
            {tx.account} · {tx.date?.slice(5)} · {tx.category}
          </small>
        </div>
        <strong className="num">−${Math.abs(tx.amount).toFixed(2)}</strong>
      </div>
      <Field label="Reason">
        <select className="input" value={reason} onChange={(e) => setReason(e.target.value)}>
          <option>Under $75 — no documentation required</option>
          <option>Paid personally, already reimbursed</option>
          <option>Annual policy exception</option>
          <option>Other — keep a note on the line</option>
        </select>
      </Field>
      <p className="quiet-note">You can undo this from the transaction at any time.</p>
    </Dialog>
  )
}

// ---------------------------------------------------------------------------
// Export month
// ---------------------------------------------------------------------------

const EXPORT_OPTIONS = [
  { id: 'pdf', label: 'PDF summary', hint: 'One page, totals by category', tag: 'PDF' },
  { id: 'csv', label: 'CSV ledger', hint: 'Every line, for your bookkeeper', tag: 'CSV' },
  { id: 'zip', label: 'ZIP package', hint: 'Originals, ledger, and mileage log', tag: 'ZIP' },
]

export function ExportMonthDialog({ open, onClose }) {
  const app = useApp()
  const [format, setFormat] = useState('pdf')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (open) {
      setFormat('pdf')
      setBusy(false)
    }
  }, [open])

  const run = async () => {
    setBusy(true)
    try {
      if (format === 'pdf') {
        const opened = printSummary(app)
        if (!opened) app.notify('Popup blocked', { description: 'Allow popups for this page to print the summary.', tone: 'danger' })
      }
      if (format === 'csv') {
        downloadText('JOAN-March-2026-ledger.csv', ledgerCsv(app.documents, app.transactions), 'text/csv;charset=utf-8')
        app.notify('CSV ledger exported', { description: '84 lines and every document, ready for your bookkeeper.', tone: 'positive' })
      }
      if (format === 'zip') {
        await accountantZip(app)
        app.notify('Accountant package prepared', { description: 'Originals, ledger, mileage log, claims and cover sheet.', tone: 'positive' })
      }
      app.setLastExport('Mar 18, 2026')
      onClose()
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Export March 2026"
      description="Choose a format. Nothing leaves JOAN until you press export."
      width={480}
      footer={
        <>
          <button type="button" className="btn btn-ghost btn-md" onClick={onClose}>
            Cancel
          </button>
          <Button variant="primary" onClick={run} disabled={busy}>
            {busy ? 'Preparing…' : 'Export'}
          </Button>
        </>
      }
    >
      <div className="export-options">
        {EXPORT_OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            className={`export-option ${format === option.id ? 'is-selected' : ''}`.trim()}
            onClick={() => setFormat(option.id)}
          >
            <span className={`radio ${format === option.id ? 'is-on' : ''}`.trim()} />
            <span className="export-option-copy">
              <strong>{option.label}</strong>
              <small>{option.hint}</small>
            </span>
            <span className="format-tag">{option.tag}</span>
          </button>
        ))}
      </div>
      <p className="quiet-note">
        Includes {app.docCounts.all} documents, {app.txStats.total} transactions, and {app.tripStats.count} trips.
      </p>
    </Dialog>
  )
}

// ---------------------------------------------------------------------------
// Invite accountant
// ---------------------------------------------------------------------------

export function InviteDialog({ open, onClose }) {
  const { addTeamMember } = useApp()
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('Accountant · read only')
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setEmail('')
      setRole('Accountant · read only')
      setError('')
    }
  }, [open])

  const submit = () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter a valid email address.')
      return
    }
    const name = email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    addTeamMember({ name, email, role })
    onClose()
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Invite your accountant"
      description="They see every document, transaction, and report. They cannot change or delete anything."
      width={480}
      footer={
        <>
          <button type="button" className="btn btn-ghost btn-md" onClick={onClose}>
            Cancel
          </button>
          <Button variant="primary" onClick={submit}>
            Send invite
          </Button>
        </>
      }
    >
      <Field label="Email" error={error}>
        <input
          className="input"
          type="email"
          placeholder="name@firm.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value)
            setError('')
          }}
        />
      </Field>
      <Field label="Access">
        <select className="input" value={role} onChange={(e) => setRole(e.target.value)}>
          <option>Accountant · read only</option>
          <option>Bookkeeper · edit documents</option>
          <option>Admin · full access</option>
        </select>
      </Field>
      <p className="quiet-note">The invite link expires in 7 days. You can revoke access under Team &amp; access.</p>
    </Dialog>
  )
}

// ---------------------------------------------------------------------------
// Delete receipt
// ---------------------------------------------------------------------------

export function DeleteReceiptDialog({ open, onClose, doc, onDeleted }) {
  const { deleteDocument } = useApp()
  if (!doc) return null
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Delete this receipt?"
      description={`${doc.merchant} · ${doc.date?.slice(5)} · ${money(doc.amount)} will be removed and unmatched from its transaction. This cannot be undone.`}
      width={480}
      footer={
        <>
          <button type="button" className="btn btn-ghost btn-md" onClick={onClose}>
            Cancel
          </button>
          <Button
            variant="danger-solid"
            onClick={() => {
              deleteDocument(doc.id)
              onClose()
              onDeleted?.(doc)
            }}
          >
            Delete receipt
          </Button>
        </>
      }
    >
      <div className="mini-row">
        <span className="doc-thumb">
          <FileText size={16} />
        </span>
        <div className="grow">
          <strong>{doc.merchant}</strong>
          <small>
            {doc.type} · {doc.category} · {doc.pages} page{doc.pages > 1 ? 's' : ''}
          </small>
        </div>
        <StatusPill status="review" />
      </div>
    </Dialog>
  )
}

// ---------------------------------------------------------------------------
// Log trip
// ---------------------------------------------------------------------------

const emptyTrip = () => ({
  from: 'Home · 12 Bay St',
  to: '4471 Market St',
  distance: 24,
  purpose: 'Client visit',
  date: '2026-03-18',
  vehicle: 'Car',
  type: 'business',
  repeat: false,
})

export function LogTripDialog({ open, onClose, prefill }) {
  const { addTrip } = useApp()
  const [form, setForm] = useState(emptyTrip)

  useEffect(() => {
    if (open) setForm({ ...emptyTrip(), ...(prefill || {}) })
  }, [open, prefill])

  const deduction = form.type === 'business' ? Number(form.distance || 0) * 0.67 : 0
  const set = (patch) => setForm((f) => ({ ...f, ...patch }))

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Log a trip"
      description={`${form.date ? new Date(`${form.date}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : ''} · will be added to March`}
      width={560}
      footer={
        <>
          <button type="button" className="btn btn-ghost btn-md" onClick={onClose}>
            Cancel
          </button>
          <Button
            variant="primary"
            onClick={() => {
              addTrip(form)
              onClose()
            }}
            disabled={!form.from || !form.to || !Number(form.distance)}
          >
            Save trip
          </Button>
        </>
      }
    >
      <div className="form-grid two">
        <Field label="From">
          <input className="input" value={form.from} onChange={(e) => set({ from: e.target.value })} />
        </Field>
        <Field label="To">
          <input className="input" value={form.to} onChange={(e) => set({ to: e.target.value })} />
        </Field>
        <Field label="Distance (km)">
          <input className="input" type="number" min="1" value={form.distance} onChange={(e) => set({ distance: e.target.value })} />
        </Field>
        <Field label="Purpose">
          <input className="input" value={form.purpose} onChange={(e) => set({ purpose: e.target.value })} />
        </Field>
        <Field label="Date">
          <input className="input" type="date" value={form.date} onChange={(e) => set({ date: e.target.value })} />
        </Field>
        <Field label="Vehicle">
          <select className="input" value={form.vehicle} onChange={(e) => set({ vehicle: e.target.value })}>
            <option>Car</option>
            <option>Van</option>
            <option>Personal bike</option>
          </select>
        </Field>
      </div>

      <Field label="Trip type">
        <div className="segmented">
          <button type="button" className={form.type === 'business' ? 'is-active' : ''} onClick={() => set({ type: 'business' })}>
            Business
          </button>
          <button type="button" className={form.type === 'personal' ? 'is-active' : ''} onClick={() => set({ type: 'personal' })}>
            Personal
          </button>
        </div>
      </Field>

      <div className="deduction-card">
        <div>
          <span>Estimated deduction</span>
          <strong>{money(deduction)}</strong>
          <small>
            {form.distance || 0} km × 67¢ · {form.type === 'business' ? 'business use' : 'not deductible'}
          </small>
        </div>
        <span className="deduction-rate">2026 IRS rate</span>
      </div>

      <div className="switch-row">
        <div>
          <strong>Repeat this trip weekly</strong>
          <small>Saves the same route every Monday</small>
        </div>
        <Toggle checked={form.repeat} label="Repeat this trip weekly" onChange={() => set({ repeat: !form.repeat })} />
      </div>
    </Dialog>
  )
}

// ---------------------------------------------------------------------------
// New claim
// ---------------------------------------------------------------------------

export function NewClaimDialog({ open, onClose }) {
  const { addClaim, team } = useApp()
  const [form, setForm] = useState({ name: 'Dana Whitfield', claim: '', amount: '', date: '2026-03-18' })
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setForm({ name: 'Dana Whitfield', claim: '', amount: '', date: '2026-03-18' })
      setError('')
    }
  }, [open])

  const set = (patch) => setForm((f) => ({ ...f, ...patch }))

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="New claim"
      description="Add a purchase a teammate paid for personally. It joins the approval queue and the next payout."
      width={520}
      footer={
        <>
          <button type="button" className="btn btn-ghost btn-md" onClick={onClose}>
            Cancel
          </button>
          <Button
            variant="primary"
            onClick={() => {
              if (!form.claim.trim() || !Number(form.amount)) {
                setError('Add a description and an amount.')
                return
              }
              const member = team.find((m) => m.name === form.name)
              addClaim({ ...form, amount: Number(form.amount), dept: member?.role === 'Admin' ? 'Operations' : 'Design' })
              onClose()
            }}
          >
            Submit claim
          </Button>
        </>
      }
    >
      <div className="form-grid two">
        <Field label="Claimant">
          <select className="input" value={form.name} onChange={(e) => set({ name: e.target.value })}>
            {team.map((member) => (
              <option key={member.id}>{member.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Date">
          <input className="input" type="date" value={form.date} onChange={(e) => set({ date: e.target.value })} />
        </Field>
        <Field label="What was it for?">
          <input className="input" placeholder="Client dinner · Nobu" value={form.claim} onChange={(e) => set({ claim: e.target.value })} />
        </Field>
        <Field label="Amount">
          <input className="input" type="number" min="0" step="0.01" placeholder="0.00" value={form.amount} onChange={(e) => set({ amount: e.target.value })} />
        </Field>
      </div>
      {error ? <p className="field-error">{error}</p> : null}
      <p className="quiet-note">Receipts can be attached after submitting, from the claim’s detail view.</p>
    </Dialog>
  )
}

// ---------------------------------------------------------------------------
// Manage connection
// ---------------------------------------------------------------------------

export function ManageConnectionDialog({ open, onClose, connection }) {
  const { updateConnection, notify, markSynced, workspace } = useApp()
  const [syncing, setSyncing] = useState(false)
  if (!connection) return null
  const connected = connection.status === 'connected'

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={connection.name}
      description={connected ? 'A read-only connection. JOAN can see money movement, never move it.' : 'Connect once. JOAN keeps the two systems in step from then on.'}
      width={520}
      footer={
        <>
          <button type="button" className="btn btn-ghost btn-md" onClick={onClose}>
            Done
          </button>
          {connected ? (
            <Button
              variant="secondary"
              icon={RefreshCw}
              onClick={() => {
                setSyncing(true)
                window.setTimeout(() => {
                  setSyncing(false)
                  markSynced()
                }, 900)
              }}
              disabled={syncing}
            >
              {syncing ? 'Syncing…' : 'Sync now'}
            </Button>
          ) : (
            <Button
              variant="primary"
              onClick={() => {
                updateConnection(connection.id, { status: 'connected', action: 'Manage' })
                notify('Xero connected', { description: 'March can now be posted straight to your ledger.', tone: 'positive' })
                onClose()
              }}
            >
              Connect
            </Button>
          )}
        </>
      }
    >
      <div className="connection-detail">
        <div className="connection-row">
          <span>Status</span>
          <StatusPill status={connection.status} />
        </div>
        <div className="connection-row">
          <span>Workspace</span>
          <strong>{workspace.name}</strong>
        </div>
        {connection.id === 'chase' ? (
          <>
            <div className="connection-row">
              <span>Accounts</span>
              <strong>Business checking · Visa •• 4242</strong>
            </div>
            <div className="connection-row">
              <span>Last sync</span>
              <strong>{appSyncLabel(connection)}</strong>
            </div>
          </>
        ) : null}
        {connection.id === 'inbox' ? (
          <div className="connection-row">
            <span>Address</span>
            <code>receipts@carter.joan.app</code>
          </div>
        ) : null}
      </div>
      {connected ? (
        <button
          type="button"
          className="text-danger link-button"
          onClick={() => {
            updateConnection(connection.id, { status: 'not-connected', action: 'Connect' })
            notify('Connection removed', { description: 'JOAN will no longer read from this source.' })
            onClose()
          }}
        >
          Disconnect
        </button>
      ) : null}
    </Dialog>
  )
}

function appSyncLabel() {
  return '2 hours ago'
}

// ---------------------------------------------------------------------------
// New automation rule
// ---------------------------------------------------------------------------

export function RuleDialog({ open, onClose }) {
  const { addRule } = useApp()
  const [text, setText] = useState('')
  useEffect(() => {
    if (open) setText('')
  }, [open])
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="New automation rule"
      description="Write it as a sentence. You should be able to read exactly what will happen before it does."
      width={520}
      footer={
        <>
          <button type="button" className="btn btn-ghost btn-md" onClick={onClose}>
            Cancel
          </button>
          <Button
            variant="primary"
            disabled={!text.trim()}
            onClick={() => {
              addRule(text.trim())
              onClose()
            }}
          >
            Add rule
          </Button>
        </>
      }
    >
      <Field label="Rule">
        <textarea
          className="input textarea"
          rows={3}
          placeholder="Receipts from … are filed under …"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </Field>
      <div className="rule-suggestions">
        {[
          'Receipts from Uber are filed under Travel.',
          'Anything under $25 is marked no receipt needed.',
          'Match a receipt when the amount is exact and the date is within 1 day.',
        ].map((suggestion) => (
          <button key={suggestion} type="button" onClick={() => setText(suggestion)}>
            {suggestion}
          </button>
        ))}
      </div>
    </Dialog>
  )
}

export { tripsCsv }
