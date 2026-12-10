import { useEffect, useId } from 'react'
import { createPortal } from 'react-dom'
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  CircleAlert,
  FileText,
  Info,
  Landmark,
  ReceiptText,
  TrendingUp,
  X,
} from 'lucide-react'

// ---------------------------------------------------------------------------
// Buttons
// ---------------------------------------------------------------------------

export function Button({
  variant = 'secondary',
  size = 'md',
  icon: Icon,
  iconRight: IconRight,
  className = '',
  children,
  ...props
}) {
  return (
    <button className={`btn btn-${variant} btn-${size} ${className}`.trim()} {...props}>
      {Icon ? <Icon size={size === 'sm' ? 15 : 17} strokeWidth={1.9} /> : null}
      <span>{children}</span>
      {IconRight ? <IconRight size={size === 'sm' ? 15 : 17} strokeWidth={1.9} /> : null}
    </button>
  )
}

export function IconButton({ label, className = '', children, ...props }) {
  return (
    <button className={`icon-btn ${className}`.trim()} aria-label={label} title={label} {...props}>
      {children}
    </button>
  )
}

// ---------------------------------------------------------------------------
// Status & pills
// ---------------------------------------------------------------------------

const TONE = {
  review: { label: 'Needs review', tone: 'attention' },
  attention: { label: 'Needs your attention', tone: 'attention' },
  processing: { label: 'Processing', tone: 'neutral' },
  ready: { label: 'Ready', tone: 'positive' },
  matched: { label: 'Matched', tone: 'positive' },
  failed: { label: 'Failed', tone: 'danger' },
  unmatched: { label: 'Unmatched', tone: 'attention' },
  missing: { label: 'Missing receipt', tone: 'attention' },
  awaiting: { label: 'Awaiting approval', tone: 'attention' },
  reimbursed: { label: 'Reimbursed', tone: 'positive' },
  connected: { label: 'Connected', tone: 'positive' },
  'not-connected': { label: 'Not connected', tone: 'neutral' },
  invited: { label: 'Invited', tone: 'info' },
  business: { label: 'Business', tone: 'positive' },
  personal: { label: 'Personal', tone: 'neutral' },
}

export function StatusPill({ status, label, tone, className = '' }) {
  const meta = TONE[status] || { label: label || status, tone: tone || 'neutral' }
  return (
    <span className={`pill pill-${tone || meta.tone} ${className}`.trim()}>
      {label || meta.label}
    </span>
  )
}

// ---------------------------------------------------------------------------
// Page header
// ---------------------------------------------------------------------------

export function PageHeader({ eyebrow, title, subtitle, actions }) {
  return (
    <header className="page-header">
      <div className="page-header-copy">
        {eyebrow ? <div className="eyebrow">{eyebrow}</div> : null}
        <h1>{title}</h1>
        {subtitle ? <p className="page-subtitle">{subtitle}</p> : null}
      </div>
      {actions ? <div className="page-actions">{actions}</div> : null}
    </header>
  )
}

// ---------------------------------------------------------------------------
// Close bar — the signature JOAN element
// ---------------------------------------------------------------------------

export function CloseBar({
  matched,
  total,
  reviewCount,
  title = 'March close',
  caption,
  children,
  actions,
  compact = false,
  progressValue,
}) {
  const pct = progressValue ?? (total ? Math.floor((matched / total) * 100) : 0)
  const text =
    caption ??
    `${total - matched} bank line${total - matched === 1 ? '' : 's'} and ${reviewCount} receipt${
      reviewCount === 1 ? '' : 's'
    } need you before this month is ready.`

  return (
    <section className={`close-bar ${compact ? 'is-compact' : ''}`.trim()}>
      <div className="close-bar-main">
        <div className="close-bar-kicker">{title}</div>
        <div className="close-bar-headline">
          <span className="close-bar-number">
            {matched} of {total} matched
          </span>
          <span className="close-bar-pct">{pct}%</span>
        </div>
        <div className="progress" aria-hidden="true">
          <div className="progress-fill" style={{ width: `${Math.min(100, pct)}%` }} />
        </div>
        <p className="close-bar-caption">{text}</p>
      </div>
      {children ? <div className="close-bar-middle">{children}</div> : null}
      {actions ? <div className="close-bar-actions">{actions}</div> : null}
    </section>
  )
}

// ---------------------------------------------------------------------------
// Progress & toggle
// ---------------------------------------------------------------------------

export function Progress({ value, tone = 'accent', height }) {
  return (
    <div className={`progress ${tone !== 'accent' ? `progress-${tone}` : ''}`.trim()} style={height ? { height } : undefined}>
      <div className="progress-fill" style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  )
}

export function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`toggle ${checked ? 'is-on' : ''}`.trim()}
      onClick={onChange}
    >
      <span className="toggle-knob" />
    </button>
  )
}

// ---------------------------------------------------------------------------
// Dialog & drawer
// ---------------------------------------------------------------------------

function useModalChrome(open, onClose) {
  useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') onClose?.()
    }
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])
}

export function Dialog({ open, onClose, title, description, children, footer, width = 480, className = '' }) {
  useModalChrome(open, onClose)
  if (!open) return null
  return createPortal(
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className={`dialog ${className}`.trim()} role="dialog" aria-modal="true" aria-label={title} style={{ maxWidth: width }}>
        <div className="dialog-head">
          <div>
            <h2>{title}</h2>
            {description ? <p className="dialog-description">{description}</p> : null}
          </div>
          <IconButton label="Close dialog" onClick={onClose} className="dialog-close">
            <X size={18} />
          </IconButton>
        </div>
        <div className="dialog-body">{children}</div>
        {footer ? <div className="dialog-footer">{footer}</div> : null}
      </div>
    </div>,
    document.body,
  )
}

export function Drawer({ open, onClose, title, description, children, footer, width = 460 }) {
  useModalChrome(open, onClose)
  if (!open) return null
  return createPortal(
    <div className="overlay overlay-drawer" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={title} style={{ maxWidth: width }}>
        <div className="drawer-head">
          <div>
            <h2>{title}</h2>
            {description ? <p className="dialog-description">{description}</p> : null}
          </div>
          <IconButton label="Close panel" onClick={onClose}>
            <X size={18} />
          </IconButton>
        </div>
        <div className="drawer-body">{children}</div>
        {footer ? <div className="drawer-footer">{footer}</div> : null}
      </aside>
    </div>,
    document.body,
  )
}

// ---------------------------------------------------------------------------
// Form primitives
// ---------------------------------------------------------------------------

export function Field({ label, hint, error, children, className = '' }) {
  const id = useId()
  return (
    <label className={`field ${className}`.trim()} htmlFor={id}>
      <span className="field-label">
        {label}
        {hint ? <span className="field-hint">{hint}</span> : null}
      </span>
      {children}
      {error ? <span className="field-error">{error}</span> : null}
    </label>
  )
}

// ---------------------------------------------------------------------------
// Document visuals
// ---------------------------------------------------------------------------

export function DocThumb({ doc, small = false }) {
  const Icon =
    doc?.type === 'Income' ? TrendingUp : doc?.type === 'Statement' ? Landmark : doc?.type === 'Invoice' ? FileText : ReceiptText
  return (
    <span className={`doc-thumb ${small ? 'is-small' : ''}`.trim()}>
      <Icon size={small ? 14 : 16} strokeWidth={1.7} />
    </span>
  )
}

export function Avatar({ initials, size = 28, tone = 0, className = '' }) {
  const tones = ['avatar-0', 'avatar-1', 'avatar-2', 'avatar-3', 'avatar-4']
  return (
    <span
      className={`avatar ${tones[tone % tones.length]} ${className}`.trim()}
      style={{ width: size, height: size, fontSize: Math.max(9, Math.round(size * 0.36)) }}
    >
      {initials}
    </span>
  )
}

export function ReceiptPaper({ doc, compact = false, className = '' }) {
  if (!doc) return null
  const items = doc.lineItems || []
  const subtotal = Math.max(0, doc.amount - doc.tax)
  return (
    <div className={`receipt-paper ${compact ? 'is-compact' : ''} ${className}`.trim()}>
      <div className="receipt-top">
        <div className="receipt-merchant">{doc.merchant.toUpperCase()}</div>
        <div className="receipt-address">4471 Market Street</div>
        <div className="receipt-address">San Francisco, CA 94103</div>
      </div>
      <div className="receipt-meta">
        <span>{doc.date?.slice(5).replace('-', '/')} / 2026</span>
        <span>{doc.payment || 'VISA •• 4242'}</span>
      </div>
      <div className="receipt-rule" />
      <div className="receipt-items">
        {items.map((item, index) => (
          <div className="receipt-line" key={`${item.label}-${index}`}>
            <span>{item.label}</span>
            <span>{item.value ? item.value.toFixed(2) : '—'}</span>
          </div>
        ))}
      </div>
      <div className="receipt-rule" />
      <div className="receipt-line">
        <span>Subtotal</span>
        <span>{subtotal.toFixed(2)}</span>
      </div>
      <div className="receipt-line">
        <span>Tax 8.5%</span>
        <span>{Number(doc.tax || 0).toFixed(2)}</span>
      </div>
      <div className="receipt-total">
        <span>TOTAL</span>
        <span>${Number(doc.amount || 0).toFixed(2)}</span>
      </div>
      <div className="receipt-payment">{doc.payment || 'VISA •• 4242'} · AUTH 004217</div>
      <div className="receipt-thanks">THANK YOU</div>
      <div className="receipt-footer">MERCHANT COPY · PAGE 1 OF {doc.pages || 1}</div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Empty state
// ---------------------------------------------------------------------------

export function EmptyState({ icon: Icon = CheckCircle2, title, description, action }) {
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <Icon size={22} strokeWidth={1.7} />
      </span>
      <h3>{title}</h3>
      {description ? <p>{description}</p> : null}
      {action}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Toasts
// ---------------------------------------------------------------------------

export function ToastStack({ toasts, onDismiss }) {
  return createPortal(
    <div className="toast-stack" aria-live="polite">
      {toasts.map((toast) => {
        const Icon =
          toast.tone === 'positive' ? CheckCircle2 : toast.tone === 'danger' ? CircleAlert : toast.tone === 'attention' ? AlertTriangle : Info
        return (
          <div key={toast.id} className={`toast toast-${toast.tone || 'neutral'}`}>
            <Icon size={18} strokeWidth={1.8} className="toast-icon" />
            <div className="toast-copy">
              <div className="toast-title">{toast.title}</div>
              {toast.description ? <div className="toast-description">{toast.description}</div> : null}
            </div>
            <button className="toast-close" aria-label="Dismiss" onClick={() => onDismiss(toast.id)}>
              <X size={14} />
            </button>
          </div>
        )
      })}
    </div>,
    document.body,
  )
}

export function ArrowLink({ children, ...props }) {
  return (
    <a className="arrow-link" {...props}>
      <span>{children}</span>
      <ArrowRight size={15} strokeWidth={2} />
    </a>
  )
}
