import { useEffect, useMemo, useRef, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BarChart3,
  Car,
  ChevronDown,
  Command,
  CornerDownLeft,
  Home,
  Landmark,
  LogOut,
  MessageSquare,
  Plug,
  Plus,
  ReceiptText,
  RotateCcw,
  Search,
  Send,
  Settings2,
  Sparkles,
  Users,
  Wallet,
  X,
} from 'lucide-react'
import { useApp } from '../store.jsx'
import { Avatar, Button, IconButton, StatusPill } from './ui.jsx'

// ---------------------------------------------------------------------------
// Brand
// ---------------------------------------------------------------------------

export function Brand({ compact = false }) {
  return (
    <div className="brand">
      <span className="brand-mark" aria-hidden="true">
        J
      </span>
      {!compact ? <span className="brand-word">JOAN</span> : null}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Sidebar
// ---------------------------------------------------------------------------

const MAIN_NAV = [
  { to: '/', label: 'Overview', icon: Home, end: true },
  { to: '/documents', label: 'Documents', icon: ReceiptText, badge: 'docs' },
  { to: '/transactions', label: 'Transactions', icon: Landmark },
  { to: '/mileage', label: 'Mileage', icon: Car },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
  { to: '/claims', label: 'Claims', icon: Wallet, badge: 'claims' },
]

const MANAGE_NAV = [
  { to: '/settings/rules', label: 'Automations', icon: Sparkles },
  { to: '/settings/connections', label: 'Integrations', icon: Plug },
  { to: '/settings/team', label: 'Team & accountant', icon: Users },
  { to: '/settings/business', label: 'Settings', icon: Settings2 },
]

function NavItem({ item, badge }) {
  const Icon = item.icon
  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) => `nav-item ${isActive ? 'is-active' : ''}`.trim()}
    >
      <span className="nav-bar" aria-hidden="true" />
      <Icon size={18} strokeWidth={1.7} className="nav-icon" />
      <span className="nav-label">{item.label}</span>
      {badge ? <span className={`nav-badge ${badge === '2' ? 'nav-badge-muted' : ''}`.trim()}>{badge}</span> : null}
    </NavLink>
  )
}

export function Sidebar() {
  const { docCounts, claimStats, workspace } = useApp()
  const [open, setOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const { resetDemo, notify } = useApp()
  const menuRef = useRef(null)

  useEffect(() => {
    if (!menuOpen) return undefined
    const close = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setMenuOpen(false)
    }
    window.addEventListener('mousedown', close)
    return () => window.removeEventListener('mousedown', close)
  }, [menuOpen])

  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <Brand />
        <button className="workspace-switcher" onClick={() => setOpen((v) => !v)} type="button">
          <span>{workspace.name}</span>
          <ChevronDown size={14} strokeWidth={2} className={open ? 'flip' : ''} />
        </button>
        {open ? (
          <div className="workspace-popover">
            <button type="button" className="popover-row is-active" onClick={() => setOpen(false)}>
              <span className="popover-dot" />
              <span>
                <strong>{workspace.name}</strong>
                <small>{workspace.plan}</small>
              </span>
            </button>
            <button type="button" className="popover-row" onClick={() => { setOpen(false); notify('Carter & Co. is the only workspace in this demo.') }}>
              <span className="popover-dot popover-dot-muted" />
              <span>
                <strong>Personal</strong>
                <small>Switch workspace</small>
              </span>
            </button>
          </div>
        ) : null}
      </div>

      <nav className="sidebar-nav" aria-label="Primary">
        {MAIN_NAV.map((item) => (
          <NavItem
            key={item.to}
            item={item}
            badge={item.badge === 'docs' ? docCounts.review : item.badge === 'claims' ? claimStats.awaitingCount : null}
          />
        ))}
        <div className="nav-group-label">Manage</div>
        {MANAGE_NAV.map((item) => (
          <NavItem key={item.to} item={item} />
        ))}
      </nav>

      <div className="sidebar-foot" ref={menuRef}>
        <div className="sidebar-rule" />
        <button className="sidebar-user" type="button" onClick={() => setMenuOpen((v) => !v)}>
          <Avatar initials={workspace.initials} size={28} tone={0} />
          <span className="sidebar-user-copy">
            <strong>{workspace.owner}</strong>
            <small>{workspace.plan}</small>
          </span>
          <ChevronDown size={14} strokeWidth={1.9} />
        </button>
        {menuOpen ? (
          <div className="account-popover">
            <button type="button" onClick={() => { setMenuOpen(false); resetDemo() }}>
              <RotateCcw size={15} /> Reset demo data
            </button>
            <NavLink to="/settings/business" onClick={() => setMenuOpen(false)}>
              <Settings2 size={15} /> Workspace settings
            </NavLink>
            <button type="button" onClick={() => { setMenuOpen(false); notify('This is a front-end showcase — there is no account to sign out of.') }}>
              <LogOut size={15} /> Sign out
            </button>
          </div>
        ) : null}
      </div>
    </aside>
  )
}

// ---------------------------------------------------------------------------
// Topbar
// ---------------------------------------------------------------------------

export function Topbar({ onSearch, onAsk }) {
  const { workspace, docCounts } = useApp()
  return (
    <header className="topbar">
      <button className="global-search" type="button" onClick={onSearch}>
        <Search size={16} strokeWidth={1.8} />
        <span>Search documents</span>
        <kbd>⌘K</kbd>
      </button>
      <div className="topbar-right">
        <button className="ask-joan" type="button" onClick={onAsk}>
          <Sparkles size={16} strokeWidth={1.8} />
          <span>Ask JOAN</span>
        </button>
        <span className="topbar-divider" />
        <div className="topbar-user">
          <Avatar initials={workspace.initials} size={28} tone={0} />
          <span className="topbar-user-copy">
            <strong>{workspace.owner}</strong>
            <small>
              {docCounts.review} to review
            </small>
          </span>
        </div>
      </div>
    </header>
  )
}

export function MobileTopbar({ onSearch, onAsk }) {
  const { workspace } = useApp()
  return (
    <header className="mobile-topbar">
      <Brand />
      <div className="mobile-topbar-actions">
        <IconButton label="Search" onClick={onSearch}>
          <Search size={19} />
        </IconButton>
        <button className="mobile-avatar" type="button" onClick={onAsk} aria-label={`Ask JOAN, ${workspace.owner}`}>
          <Avatar initials={workspace.initials} size={34} tone={0} />
        </button>
      </div>
    </header>
  )
}

// ---------------------------------------------------------------------------
// Mobile bottom navigation
// ---------------------------------------------------------------------------

export function MobileNav({ onAdd }) {
  const location = useLocation()
  const items = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/documents', label: 'Docs', icon: ReceiptText },
    null,
    { to: '/mileage', label: 'Trips', icon: Car },
    { to: '/reports', label: 'Reports', icon: BarChart3 },
  ]
  return (
    <nav className="mobile-nav" aria-label="Mobile navigation">
      {items.map((item, index) =>
        item ? (
          <NavLink key={item.to} to={item.to} end={item.to === '/'} className={({ isActive }) => `mobile-nav-item ${isActive ? 'is-active' : ''}`.trim()}>
            <item.icon size={20} strokeWidth={1.8} />
            <span>{item.label}</span>
          </NavLink>
        ) : (
          <button key={`add-${index}`} type="button" className="mobile-add" onClick={onAdd} aria-label="Add document">
            <Plus size={22} strokeWidth={2.1} />
          </button>
        ),
      )}
    </nav>
  )
}

// ---------------------------------------------------------------------------
// Command palette
// ---------------------------------------------------------------------------

const PAGES = [
  { label: 'Overview', sub: 'Month close, needs attention, recent activity', to: '/' },
  { label: 'Documents', sub: 'Receipts, invoices, income, statements', to: '/documents' },
  { label: 'Transactions', sub: 'Bank lines and receipt matching', to: '/transactions' },
  { label: 'Review', sub: 'The receipt review queue', to: '/review' },
  { label: 'Mileage', sub: 'Trips, business use and deduction', to: '/mileage' },
  { label: 'Reports', sub: 'Month-end readiness and exports', to: '/reports' },
  { label: 'Claims', sub: 'Expense claims and reimbursements', to: '/claims' },
  { label: 'Settings', sub: 'Business, rules, connections, team, billing', to: '/settings/business' },
]

export function CommandPalette({ open, onClose }) {
  const { documents, transactions } = useApp()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const navigate = useNavigate()
  const inputRef = useRef(null)

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const pageHits = PAGES.filter((p) => !q || `${p.label} ${p.sub}`.toLowerCase().includes(q))
    const docHits = q
      ? documents.filter((d) => `${d.merchant} ${d.category} ${d.type}`.toLowerCase().includes(q)).slice(0, 5)
      : documents.slice(0, 4)
    const txHits = q
      ? transactions.filter((t) => `${t.merchant} ${t.category}`.toLowerCase().includes(q)).slice(0, 4)
      : transactions.slice(0, 3)
    return [
      ...pageHits.map((p) => ({ kind: 'Page', label: p.label, sub: p.sub, to: p.to })),
      ...docHits.map((d) => ({ kind: 'Document', label: d.merchant, sub: `${d.type} · ${d.category}`, to: `/documents?doc=${d.id}` })),
      ...txHits.map((t) => ({ kind: 'Transaction', label: t.merchant, sub: `${t.account} · ${t.category}`, to: `/transactions?tx=${t.id}` })),
    ]
  }, [query, documents, transactions])

  useEffect(() => {
    if (!open) return undefined
    setQuery('')
    setActive(0)
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30)
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  useEffect(() => {
    setActive(0)
  }, [query])

  if (!open) return null
  const go = (result) => {
    if (!result) return
    onClose()
    navigate(result.to)
  }

  return (
    <div className="overlay overlay-top" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="palette" role="dialog" aria-modal="true" aria-label="Search JOAN">
        <div className="palette-input-row">
          <Search size={18} strokeWidth={1.9} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search documents, transactions, or jump to a screen…"
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown') {
                event.preventDefault()
                setActive((i) => Math.min(results.length - 1, i + 1))
              }
              if (event.key === 'ArrowUp') {
                event.preventDefault()
                setActive((i) => Math.max(0, i - 1))
              }
              if (event.key === 'Enter') {
                event.preventDefault()
                go(results[active])
              }
            }}
          />
          <kbd>esc</kbd>
        </div>
        <div className="palette-results">
          {results.length ? (
            results.map((result, index) => (
              <button
                key={`${result.kind}-${result.label}-${index}`}
                type="button"
                className={`palette-result ${index === active ? 'is-active' : ''}`.trim()}
                onMouseEnter={() => setActive(index)}
                onClick={() => go(result)}
              >
                <span className="palette-kind">{result.kind}</span>
                <span className="palette-copy">
                  <strong>{result.label}</strong>
                  <small>{result.sub}</small>
                </span>
                {index === active ? <CornerDownLeft size={15} /> : <ArrowRight size={15} />}
              </button>
            ))
          ) : (
            <div className="palette-empty">
              <Command size={18} /> Nothing matches “{query}”.
            </div>
          )}
        </div>
        <div className="palette-foot">
          <span>
            <kbd>↑</kbd> <kbd>↓</kbd> to move
          </span>
          <span>
            <kbd>↵</kbd> to open
          </span>
          <span className="palette-brand">JOAN</span>
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Ask JOAN panel
// ---------------------------------------------------------------------------

const CANNED = [
  {
    match: /close|ready|finish|progress/i,
    text: 'March is 83% ready. One bank line is unmatched and 7 receipts still need review — both are on the Overview.',
  },
  {
    match: /missing|receipt/i,
    text: 'Four March transactions over $75 have no receipt. The largest is United Airlines at $412.50. Open Transactions and choose “Missing receipts”.',
  },
  {
    match: /export|report|pdf|csv|zip/i,
    text: 'Reports has four deliberate outputs: a PDF summary, a CSV ledger, a ZIP accountant package, and a ledger sync. Nothing leaves until you confirm.',
  },
  {
    match: /mileage|trip|deduct|km|rate/i,
    text: 'You logged 9 trips · 412 km this month. 321 km are business, which is an estimated $215.07 at 67¢/km.',
  },
  {
    match: /match|starbucks|bank/i,
    text: 'Starbucks · $18.40 on Mar 18 is a 98% match with the receipt in Documents. Confirm it from the Transactions screen.',
  },
  {
    match: /claim|reimburse|payout/i,
    text: 'Three claims are waiting, $1,284.60 in total. The next payout run is Mar 31 to three people.',
  },
  {
    match: /rule|automat/i,
    text: 'Three rules are active. They read as sentences, and each one shows how often it ran this month.',
  },
]

export function AskPanel({ open, onClose }) {
  const { notify } = useApp()
  const [messages, setMessages] = useState([
    {
      from: 'joan',
      text: 'Ask me about this month’s close. I can point to the receipts, matches, trips and exports that need you.',
    },
  ])
  const [value, setValue] = useState('')
  const scroller = useRef(null)

  useEffect(() => {
    if (scroller.current) scroller.current.scrollTop = scroller.current.scrollHeight
  }, [messages, open])

  if (!open) return null

  const send = (textArg) => {
    const text = (textArg ?? value).trim()
    if (!text) return
    const reply = CANNED.find((c) => c.match.test(text))?.text ||
      'I can help with the close: receipts to review, unmatched bank lines, mileage, claims, and month-end exports. Try one of the suggestions.'
    setMessages((list) => [...list, { from: 'you', text }, { from: 'joan', text: reply }])
    setValue('')
  }

  return (
    <div className="overlay overlay-drawer" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside className="ask-panel" role="dialog" aria-modal="true" aria-label="Ask JOAN">
        <div className="ask-head">
          <div className="ask-title">
            <span className="ask-mark">
              <Sparkles size={17} />
            </span>
            <div>
              <strong>Ask JOAN</strong>
              <small>The in-app agent, on your books</small>
            </div>
          </div>
          <IconButton label="Close Ask JOAN" onClick={onClose}>
            <X size={18} />
          </IconButton>
        </div>
        <div className="ask-thread" ref={scroller}>
          {messages.map((message, index) => (
            <div key={index} className={`ask-bubble ask-${message.from}`}>
              {message.from === 'joan' ? <span className="ask-bubble-mark">J</span> : null}
              <p>{message.text}</p>
            </div>
          ))}
        </div>
        <div className="ask-suggestions">
          {['What needs me this month?', 'Which receipts are missing?', 'How is mileage tracking?'].map((suggestion) => (
            <button key={suggestion} type="button" onClick={() => send(suggestion)}>
              {suggestion}
            </button>
          ))}
        </div>
        <form
          className="ask-form"
          onSubmit={(event) => {
            event.preventDefault()
            send()
          }}
        >
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Ask about this month…"
            aria-label="Question for JOAN"
          />
          <button type="submit" className="ask-send" aria-label="Send" disabled={!value.trim()}>
            <Send size={16} />
          </button>
        </form>
        <p className="ask-note">
          A front-end demo assistant. Answers use the sample data on this page; nothing is sent anywhere.
        </p>
      </aside>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Shell
// ---------------------------------------------------------------------------

export function Shell({ children }) {
  const [searchOpen, setSearchOpen] = useState(false)
  const [askOpen, setAskOpen] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const onKey = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen(true)
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'j') {
        event.preventDefault()
        setAskOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="shell">
      <Sidebar />
      <div className="main">
        <Topbar onSearch={() => setSearchOpen(true)} onAsk={() => setAskOpen(true)} />
        <MobileTopbar onSearch={() => setSearchOpen(true)} onAsk={() => setAskOpen(true)} />
        <main className="content" id="main">
          {children}
        </main>
      </div>
      <MobileNav onAdd={() => navigate('/documents?add=1')} />
      <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
      <AskPanel open={askOpen} onClose={() => setAskOpen(false)} />
    </div>
  )
}

export function DemoPill() {
  return <StatusPill status="ready" label="Live demo · front-end only" tone="neutral" />
}

export { Button }
