import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Check,
  CheckCheck,
  CircleDollarSign,
  Download,
  Plus,
  Send,
  Users,
  Wallet,
} from 'lucide-react'
import { useApp } from '../store.jsx'
import { formatDate, money } from '../seed.js'
import { Avatar, Button, EmptyState, PageHeader, StatusPill } from '../components/ui.jsx'
import { NewClaimDialog } from '../components/dialogs.jsx'
import { claimsCsv, downloadText } from '../utils/exporters.js'

export default function Claims() {
  const app = useApp()
  const navigate = useNavigate()
  const [claimOpen, setClaimOpen] = useState(false)

  const awaiting = app.claims.filter((c) => c.status === 'awaiting')
  const reimbursed = app.claims.filter((c) => c.status === 'reimbursed')
  const nextPayout = app.lastPayout || 'Mar 31, 2026'

  const exportClaims = () => {
    downloadText('JOAN-March-2026-claims.csv', claimsCsv(app.claims), 'text/csv;charset=utf-8')
    app.notify('Claims exported', {
      description: `${app.claims.length} claims written to CSV.`,
      tone: 'positive',
    })
  }

  const toneFor = (name) => {
    const index = app.team.findIndex((t) => t.name === name)
    return index < 0 ? 0 : index
  }

  return (
    <>
      <PageHeader
        title="Claims"
        subtitle={`${app.claimStats.awaitingCount} awaiting · ${money(app.claimStats.awaitingTotal)} · ${app.claimStats.teamCount} teammates`}
        actions={
          <>
            <Button icon={Download} onClick={exportClaims}>
              Export CSV
            </Button>
            <Button variant="primary" icon={Plus} onClick={() => setClaimOpen(true)}>
              New claim
            </Button>
          </>
        }
      />

      <div className="stat-strip">
        <article className="stat-card">
          <span className="stat-label">Awaiting approval</span>
          <strong className="stat-value">{money(app.claimStats.awaitingTotal)}</strong>
          <span className="stat-foot">
            {app.claimStats.awaitingCount} claim{app.claimStats.awaitingCount === 1 ? '' : 's'} to approve
          </span>
        </article>
        <article className="stat-card">
          <span className="stat-label">Reimbursed</span>
          <strong className="stat-value">{money(app.claimStats.reimbursedTotal)}</strong>
          <span className="stat-foot">
            {app.claimStats.reimbursedCount} claim{app.claimStats.reimbursedCount === 1 ? '' : 's'} this month
          </span>
        </article>
        <article className="stat-card">
          <span className="stat-label">People claiming</span>
          <strong className="stat-value">{app.claimStats.teamCount}</strong>
          <span className="stat-foot">Across {new Set(app.claims.map((c) => c.dept)).size} departments</span>
        </article>
        <article className="stat-card">
          <span className="stat-label">Next payout</span>
          <strong className="stat-value stat-value-date">{nextPayout}</strong>
          <span className="stat-foot">Bank details on file for everyone</span>
        </article>
      </div>

      <div className="claims-layout">
        <section className="card claims-card">
          <div className="card-head">
            <div>
              <h2>Awaiting approval</h2>
              <p className="card-subtitle">Review the story, then approve or send back.</p>
            </div>
            {awaiting.length ? (
              <div className="card-head-actions">
                <Button size="sm" icon={CheckCheck} onClick={app.approveAllClaims}>
                  Approve all
                </Button>
                <Button size="sm" variant="primary" icon={Send} onClick={app.runPayouts}>
                  Run payout
                </Button>
              </div>
            ) : null}
          </div>

          {awaiting.length ? (
            <div className="table-wrap">
              <table className="data-table claims-table">
                <thead>
                  <tr>
                    <th>Claimant</th>
                    <th>Claim</th>
                    <th>Date</th>
                    <th className="num">Receipts</th>
                    <th className="num">Amount</th>
                    <th className="action-col" aria-label="Approve" />
                  </tr>
                </thead>
                <tbody>
                  {awaiting.map((claim) => (
                    <tr key={claim.id}>
                      <td>
                        <div className="table-entity">
                          <Avatar initials={claim.initials} tone={toneFor(claim.name)} size={32} />
                          <div>
                            <strong>{claim.name}</strong>
                            <small>{claim.dept}</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="claim-cell">
                          <strong>{claim.claim}</strong>
                          <small>Submitted {claim.submitted}</small>
                        </div>
                      </td>
                      <td className="muted nowrap">{formatDate(claim.date)}</td>
                      <td className="num">{claim.receipts}</td>
                      <td className="num">
                        <strong>{money(claim.amount)}</strong>
                      </td>
                      <td className="action-col">
                        <Button size="sm" variant="primary" icon={Check} onClick={() => app.approveClaim(claim.id)}>
                          Approve
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              icon={CheckCheck}
              title="Every claim is approved"
              description={`${money(app.claimStats.reimbursedTotal)} is queued for the ${nextPayout} payout run.`}
              action={
                <Button size="sm" variant="primary" icon={Plus} onClick={() => setClaimOpen(true)}>
                  Submit a claim
                </Button>
              }
            />
          )}
        </section>

        <aside className="claims-side">
          <section className="card payout-card">
            <span className="payout-icon">
              <CircleDollarSign size={20} />
            </span>
            <div className="mini-label">Next payout run</div>
            <strong className="payout-date">{nextPayout}</strong>
            <p>
              {awaiting.length
                ? `${awaiting.length} claim${awaiting.length === 1 ? '' : 's'} totalling ${money(
                    awaiting.reduce((sum, c) => sum + c.amount, 0),
                  )} will go out to ${new Set(awaiting.map((c) => c.name)).size} people.`
                : 'Nothing is waiting. The next run is clear.'}
            </p>
            <Button
              variant="primary"
              icon={Send}
              className="btn-block"
              onClick={app.runPayouts}
              disabled={!awaiting.length}
            >
              Run payout
            </Button>
            <span className="payout-note">A demo action — no money moves in this showcase.</span>
          </section>

          <section className="card policy-card">
            <div className="card-head tight">
              <h2>How claims work</h2>
              <Users size={16} />
            </div>
            <ol className="policy-steps">
              <li>
                <span>1</span>
                <div>
                  <strong>Someone submits</strong>
                  <small>A receipt, a reason, and an amount.</small>
                </div>
              </li>
              <li>
                <span>2</span>
                <div>
                  <strong>You approve</strong>
                  <small>One tap per claim, or approve the whole queue.</small>
                </div>
              </li>
              <li>
                <span>3</span>
                <div>
                  <strong>Payout runs</strong>
                  <small>Everyone on file is paid in the monthly run.</small>
                </div>
              </li>
            </ol>
            <button type="button" className="text-link" onClick={() => navigate('/settings/team')}>
              Manage team &amp; access
            </button>
          </section>
        </aside>
      </div>

      <section className="card claims-card is-muted">
        <div className="card-head">
          <div>
            <h2>Reimbursed</h2>
            <p className="card-subtitle">
              {reimbursed.length} claims · {money(app.claimStats.reimbursedTotal)} paid this month
            </p>
          </div>
          <StatusPill status="reimbursed" />
        </div>
        {reimbursed.length ? (
          <div className="table-wrap">
            <table className="data-table claims-table">
              <thead>
                <tr>
                  <th>Claimant</th>
                  <th>Claim</th>
                  <th>Date</th>
                  <th className="num">Receipts</th>
                  <th className="num">Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {reimbursed.map((claim) => (
                  <tr key={claim.id}>
                    <td>
                      <div className="table-entity">
                        <Avatar initials={claim.initials} tone={toneFor(claim.name)} size={30} />
                        <div>
                          <strong>{claim.name}</strong>
                          <small>{claim.dept}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="claim-cell">
                        <strong>{claim.claim}</strong>
                        <small>{claim.submitted || 'Paid'}</small>
                      </div>
                    </td>
                    <td className="muted nowrap">{formatDate(claim.date)}</td>
                    <td className="num">{claim.receipts}</td>
                    <td className="num">{money(claim.amount)}</td>
                    <td>
                      <StatusPill status="reimbursed" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={Wallet} title="Nothing reimbursed yet" description="Approved claims will appear here." />
        )}
      </section>

      <NewClaimDialog open={claimOpen} onClose={() => setClaimOpen(false)} />
    </>
  )
}
