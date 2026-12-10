import { useState } from 'react'
import { NavLink, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  Building2,
  Check,
  Copy,
  Landmark,
  Mail,
  Plug,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react'
import { useApp } from '../store.jsx'
import { Avatar, Button, Field, PageHeader, StatusPill, Toggle } from '../components/ui.jsx'
import { InviteDialog, ManageConnectionDialog, RuleDialog } from '../components/dialogs.jsx'

const TABS = [
  { id: 'business', label: 'Business', icon: Building2 },
  { id: 'rules', label: 'Automations', icon: Sparkles },
  { id: 'connections', label: 'Integrations', icon: Plug },
  { id: 'team', label: 'Team & access', icon: Users },
]

export default function Settings() {
  const { tab = 'business' } = useParams()
  const app = useApp()
  const navigate = useNavigate()
  const active = TABS.some((t) => t.id === tab) ? tab : 'business'

  return (
    <>
      <PageHeader
        title="Settings"
        subtitle={`${app.workspace.name} · ${app.workspace.plan}`}
        actions={
          <Button icon={Users} onClick={() => navigate('/settings/team')}>
            Invite accountant
          </Button>
        }
      />

      <nav className="settings-tabs" aria-label="Settings sections">
        {TABS.map((item) => (
          <NavLink
            key={item.id}
            to={`/settings/${item.id}`}
            className={({ isActive }) => `settings-tab ${isActive ? 'is-active' : ''}`.trim()}
          >
            <item.icon size={16} strokeWidth={1.8} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {active === 'business' ? <BusinessPanel /> : null}
      {active === 'rules' ? <RulesPanel /> : null}
      {active === 'connections' ? <ConnectionsPanel /> : null}
      {active === 'team' ? <TeamPanel /> : null}
    </>
  )
}

// ---------------------------------------------------------------------------
// Business
// ---------------------------------------------------------------------------

function BusinessPanel() {
  const app = useApp()
  const [form, setForm] = useState(() => ({
    name: app.workspace.name,
    owner: app.workspace.owner,
    email: app.workspace.email,
    taxId: app.workspace.taxId,
    address: app.workspace.address,
    currency: app.workspace.currency,
  }))
  const [reminders, setReminders] = useState(true)
  const [autoClose, setAutoClose] = useState(false)
  const [saved, setSaved] = useState(false)

  const set = (patch) => {
    setForm((current) => ({ ...current, ...patch }))
    setSaved(false)
  }

  const save = () => {
    app.updateWorkspace(form)
    app.notify('Workspace updated', { description: 'Your business details are saved.', tone: 'positive' })
    setSaved(true)
  }

  const copyInbox = async () => {
    try {
      await navigator.clipboard.writeText('receipts@carter.joan.app')
      app.notify('Address copied', { description: 'receipts@carter.joan.app is on your clipboard.', tone: 'positive' })
    } catch {
      app.notify('Copy failed', { description: 'Select receipts@carter.joan.app and copy it manually.' })
    }
  }

  return (
    <div className="settings-stack">
      <section className="card settings-card">
        <div className="card-head">
          <div>
            <h2>Business details</h2>
            <p className="card-subtitle">This is what appears on exports and the accountant package.</p>
          </div>
          {saved ? <StatusPill tone="positive" label="Saved" /> : null}
        </div>
        <div className="form-grid two">
          <Field label="Business name">
            <input className="input" value={form.name} onChange={(e) => set({ name: e.target.value })} />
          </Field>
          <Field label="Owner">
            <input className="input" value={form.owner} onChange={(e) => set({ owner: e.target.value })} />
          </Field>
          <Field label="Email">
            <input className="input" type="email" value={form.email} onChange={(e) => set({ email: e.target.value })} />
          </Field>
          <Field label="Tax ID">
            <input className="input" value={form.taxId} onChange={(e) => set({ taxId: e.target.value })} />
          </Field>
          <Field label="Address" className="span-2">
            <input className="input" value={form.address} onChange={(e) => set({ address: e.target.value })} />
          </Field>
          <Field label="Currency">
            <select className="input" value={form.currency} onChange={(e) => set({ currency: e.target.value })}>
              <option value="USD">USD · US dollar</option>
              <option value="CAD">CAD · Canadian dollar</option>
              <option value="GBP">GBP · British pound</option>
              <option value="EUR">EUR · Euro</option>
            </select>
          </Field>
          <Field label="Close month" hint="Demo">
            <input className="input" value={app.workspace.month} readOnly />
          </Field>
        </div>
        <div className="settings-actions">
          <span className="muted">Changes apply across the app immediately.</span>
          <Button variant="primary" onClick={save}>
            Save changes
          </Button>
        </div>
      </section>

      <div className="settings-grid">
        <section className="card settings-card">
          <div className="card-head tight">
            <h2>Close reminders</h2>
            <Sparkles size={16} />
          </div>
          <div className="switch-row">
            <div>
              <strong>Weekly close reminder</strong>
              <small>Every Friday at 9:00, with what still needs you.</small>
            </div>
            <Toggle checked={reminders} label="Weekly close reminder" onChange={() => setReminders((v) => !v)} />
          </div>
          <div className="switch-row">
            <div>
              <strong>Auto-close when ready</strong>
              <small>Lock the month once every line and receipt is done.</small>
            </div>
            <Toggle checked={autoClose} label="Auto-close when ready" onChange={() => setAutoClose((v) => !v)} />
          </div>
          <p className="quiet-note">These switches are illustrative in the showcase and are not persisted.</p>
        </section>

        <section className="card settings-card">
          <div className="card-head tight">
            <h2>Receipt inbox</h2>
            <Mail size={16} />
          </div>
          <p className="settings-lead">
            Forward any receipt to this address and it lands in Documents, read and matched.
          </p>
          <button type="button" className="copy-row" onClick={copyInbox}>
            <code>receipts@carter.joan.app</code>
            <Copy size={15} />
          </button>
          <div className="settings-mini-stats">
            <div>
              <span>Documents received</span>
              <strong>41</strong>
            </div>
            <div>
              <span>Last received</span>
              <strong>2 hours ago</strong>
            </div>
          </div>
        </section>
      </div>

      <section className="card danger-card">
        <div>
          <h2>Reset the showcase</h2>
          <p>
            Put every screen back to its starting state. Receipts, matches, trips, claims, and settings all reset.
          </p>
        </div>
        <Button
          variant="ghost-danger"
          icon={Trash2}
          onClick={() => {
            app.resetDemo()
          }}
        >
          Reset demo data
        </Button>
      </section>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Rules
// ---------------------------------------------------------------------------

function RulesPanel() {
  const app = useApp()
  const [ruleOpen, setRuleOpen] = useState(false)

  return (
    <div className="settings-stack">
      <section className="card settings-card">
        <div className="card-head">
          <div>
            <h2>Automations</h2>
            <p className="card-subtitle">
              Rules read as sentences. You can see exactly what will happen before it does.
            </p>
          </div>
          <Button variant="primary" icon={Plus} onClick={() => setRuleOpen(true)}>
            New rule
          </Button>
        </div>

        <div className="rule-list">
          {app.automationRules.map((rule) => (
            <div className={`rule-row ${rule.enabled ? '' : 'is-off'}`.trim()} key={rule.id}>
              <span className="rule-icon">
                <Sparkles size={16} />
              </span>
              <div className="rule-copy">
                <strong>{rule.text}</strong>
                <small>{rule.enabled ? rule.applied : 'Paused — nothing will apply'}</small>
              </div>
              <Toggle
                checked={rule.enabled}
                label={`Toggle rule: ${rule.text}`}
                onChange={() => {
                  app.toggleRule(rule.id)
                  app.notify(rule.enabled ? 'Rule paused' : 'Rule enabled', { description: rule.text })
                }}
              />
            </div>
          ))}
        </div>

        <div className="settings-actions">
          <span className="muted">
            {app.automationRules.filter((r) => r.enabled).length} of {app.automationRules.length} rules active
          </span>
          <button type="button" className="text-link" onClick={() => setRuleOpen(true)}>
            Add a sentence <ArrowRight size={14} />
          </button>
        </div>
      </section>

      <div className="settings-grid">
        <section className="card settings-card">
          <div className="card-head tight">
            <h2>Good rules to try</h2>
            <BookOpen size={16} />
          </div>
          <ul className="tip-list">
            <li>Receipts from Uber are filed under Travel.</li>
            <li>Anything under $25 without a receipt is marked no receipt needed.</li>
            <li>Match a receipt when the amount is exact and the date is within 1 day.</li>
          </ul>
        </section>
        <section className="card settings-card">
          <div className="card-head tight">
            <h2>This month</h2>
            <Check size={16} />
          </div>
          <div className="settings-mini-stats is-stacked">
            <div>
              <span>Rules applied</span>
              <strong>79 times</strong>
            </div>
            <div>
              <span>Time saved</span>
              <strong>≈ 2.5 hours</strong>
            </div>
            <div>
              <span>Documents filed</span>
              <strong>{app.docCounts.all}</strong>
            </div>
          </div>
        </section>
      </div>

      <RuleDialog open={ruleOpen} onClose={() => setRuleOpen(false)} />
    </div>
  )
}

// ---------------------------------------------------------------------------
// Connections
// ---------------------------------------------------------------------------

function ConnectionsPanel() {
  const app = useApp()
  const [manage, setManage] = useState(null)

  const iconFor = (connection) =>
    connection.icon === 'mail' ? Mail : connection.icon === 'ledger' ? BookOpen : Landmark

  return (
    <div className="settings-stack">
      <section className="card settings-card">
        <div className="card-head">
          <div>
            <h2>Integrations</h2>
            <p className="card-subtitle">
              Read-only by default. JOAN can see money movement, never move it.
            </p>
          </div>
          <StatusPill tone="positive" label="Bank-grade encryption" />
        </div>

        <div className="connection-list">
          {app.connections.map((connection) => {
            const Icon = iconFor(connection)
            return (
              <div className="connection-card" key={connection.id}>
                <span className="connection-icon">
                  <Icon size={19} />
                </span>
                <div className="connection-copy">
                  <div className="connection-title">
                    <strong>{connection.name}</strong>
                    <StatusPill status={connection.status} />
                  </div>
                  <small>{connection.detail}</small>
                </div>
                <Button
                  size="sm"
                  variant={connection.status === 'connected' ? 'secondary' : 'primary'}
                  onClick={() => {
                    if (connection.action === 'Copy address') {
                      navigator.clipboard
                        ?.writeText('receipts@carter.joan.app')
                        .then(() =>
                          app.notify('Address copied', {
                            description: 'receipts@carter.joan.app is on your clipboard.',
                            tone: 'positive',
                          }),
                        )
                        .catch(() => app.notify('Copy failed', { description: 'Copy the address manually.' }))
                    } else {
                      setManage(connection)
                    }
                  }}
                >
                  {connection.action}
                </Button>
              </div>
            )
          })}
        </div>
      </section>

      <div className="settings-grid">
        <section className="card connection-note">
          <ShieldCheck size={20} />
          <div>
            <strong>Your data, your call</strong>
            <p>
              Nothing is emailed, posted, or sent anywhere until you press export. Disconnecting stops all reads
              immediately.
            </p>
          </div>
        </section>
        <section className="card connection-note">
          <Plug size={20} />
          <div>
            <strong>Need another source?</strong>
            <p>QuickBooks, Gusto, and Stripe are on the roadmap for this workspace.</p>
            <button
              type="button"
              className="small-link"
              onClick={() => app.notify('Request noted', { description: 'Integrations are illustrative in this showcase.' })}
            >
              Request a connection <ArrowRight size={13} />
            </button>
          </div>
        </section>
      </div>

      <ManageConnectionDialog open={Boolean(manage)} connection={manage} onClose={() => setManage(null)} />
    </div>
  )
}

// ---------------------------------------------------------------------------
// Team
// ---------------------------------------------------------------------------

function TeamPanel() {
  const app = useApp()
  const [inviteOpen, setInviteOpen] = useState(false)

  const roles = ['Admin', 'Member', 'Accountant · read only', 'Bookkeeper · edit documents']

  return (
    <div className="settings-stack">
      <section className="card settings-card">
        <div className="card-head">
          <div>
            <h2>Team &amp; access</h2>
            <p className="card-subtitle">Invite people, set what they can do, and revoke access anytime.</p>
          </div>
          <Button variant="primary" icon={Plus} onClick={() => setInviteOpen(true)}>
            Invite accountant
          </Button>
        </div>

        <div className="team-list">
          {app.team.map((member, index) => (
            <div className="team-row" key={member.id}>
              <Avatar initials={member.initials} tone={index} size={36} />
              <div className="team-copy">
                <strong>
                  {member.name}
                  {member.you ? <span className="you-tag">You</span> : null}
                </strong>
                <small>{member.email}</small>
              </div>
              <StatusPill
                tone={member.status === 'invited' ? 'info' : 'positive'}
                label={member.status === 'invited' ? 'Invite pending' : 'Active'}
              />
              {member.role === 'Admin' ? (
                <span className="role-static">Admin</span>
              ) : (
                <select
                  className="input input-sm role-select"
                  value={member.role}
                  aria-label={`Role for ${member.name}`}
                  onChange={(e) => app.updateTeamRole(member.id, e.target.value)}
                >
                  {roles.map((role) => (
                    <option key={role}>{role}</option>
                  ))}
                </select>
              )}
              {member.you ? (
                <span className="team-spacer" />
              ) : (
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={`Remove ${member.name}`}
                  title={`Remove ${member.name}`}
                  onClick={() => app.removeTeamMember(member.id)}
                >
                  <Trash2 size={15} />
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="settings-actions">
          <span className="muted">{app.team.length} people · read-only accountants see everything, change nothing.</span>
        </div>
      </section>

      <div className="settings-grid">
        <section className="card connection-note">
          <ShieldCheck size={20} />
          <div>
            <strong>Accountant access</strong>
            <p>
              Accountants get read-only access to every document, bank line, and report. They cannot edit or delete
              anything, and you can revoke access at any time.
            </p>
          </div>
        </section>
        <section className="card connection-note">
          <Users size={20} />
          <div>
            <strong>Everyone sees the same close</strong>
            <p>One shared queue, one readiness number. No separate copies of the truth.</p>
            <button type="button" className="small-link" onClick={() => setInviteOpen(true)}>
              Invite someone <ArrowRight size={13} />
            </button>
          </div>
        </section>
      </div>

      <InviteDialog open={inviteOpen} onClose={() => setInviteOpen(false)} />
    </div>
  )
}
