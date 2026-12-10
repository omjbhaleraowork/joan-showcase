import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { seedState } from './seed.js'

const StoreContext = createContext(null)
const STORAGE_KEY = 'joan-showcase-state-v1'
const round = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100

const cloneSeed = () => JSON.parse(JSON.stringify(seedState))

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return cloneSeed()
    const parsed = JSON.parse(raw)
    if (!parsed || !Array.isArray(parsed.documents) || !Array.isArray(parsed.transactions)) return cloneSeed()
    return { ...cloneSeed(), ...parsed }
  } catch {
    return cloneSeed()
  }
}

export function AppProvider({ children }) {
  const [state, setState] = useState(loadState)
  const [toasts, setToasts] = useState([])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // A full or unavailable storage must never break the demo.
    }
  }, [state])

  const dismissToast = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id))
  }, [])

  const notify = useCallback((title, options = {}) => {
    const id = `toast-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`
    setToasts((list) => [...list.slice(-3), { id, title, ...options }])
    window.setTimeout(() => dismissToast(id), options.duration || 4200)
    return id
  }, [dismissToast])

  const derived = useMemo(() => {
    const reviewQueue = state.documents.filter((d) => d.status === 'review')
    const docCounts = {
      all: state.documents.length,
      review: reviewQueue.length,
      processing: state.documents.filter((d) => d.status === 'processing').length,
      ready: state.documents.filter((d) => d.status === 'ready').length,
      receipts: state.documents.filter((d) => d.type === 'Receipt').length,
      invoices: state.documents.filter((d) => d.type === 'Invoice').length,
      income: state.documents.filter((d) => d.type === 'Income').length,
      statements: state.documents.filter((d) => d.type === 'Statement').length,
    }

    const expenses = state.documents.filter((d) => d.type === 'Receipt' || d.type === 'Invoice')
    const spend = round(expenses.reduce((sum, d) => sum + d.amount, 0))

    const byCategory = {}
    expenses.forEach((d) => {
      const key = d.category || 'Other'
      byCategory[key] = round((byCategory[key] || 0) + d.amount)
    })
    const categoriesSpent = Object.entries(byCategory)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)

    const txStats = {
      total: state.transactions.length,
      matched: state.transactions.filter((t) => t.status === 'matched').length,
      unmatched: state.transactions.filter((t) => t.status === 'unmatched').length,
      needsReceipt: state.transactions.filter((t) => t.missingReceipt && !t.markedNoReceipt).length,
      noReceipt: state.transactions.filter((t) => t.markedNoReceipt).length,
    }

    const missingReceipts = state.transactions.filter((t) => t.missingReceipt && !t.markedNoReceipt)
    const tripStats = {
      count: state.trips.length,
      totalKm: state.trips.reduce((sum, t) => sum + Number(t.distance || 0), 0),
      businessKm: state.trips.filter((t) => t.type === 'business').reduce((sum, t) => sum + Number(t.distance || 0), 0),
      deduction: round(state.trips.reduce((sum, t) => sum + Number(t.deduction || 0), 0)),
      rate: 0.67,
    }
    tripStats.businessPct = tripStats.totalKm ? Math.round((tripStats.businessKm / tripStats.totalKm) * 100) : 0

    const awaitingClaims = state.claims.filter((c) => c.status === 'awaiting')
    const reimbursedClaims = state.claims.filter((c) => c.status === 'reimbursed')
    const claimStats = {
      awaitingCount: awaitingClaims.length,
      awaitingTotal: round(awaitingClaims.reduce((sum, c) => sum + c.amount, 0)),
      reimbursedCount: reimbursedClaims.length,
      reimbursedTotal: round(reimbursedClaims.reduce((sum, c) => sum + c.amount, 0)),
      teamCount: new Set(state.claims.map((c) => c.name)).size,
    }

    const categorized = Math.min(docCounts.all, 60 + (7 - reviewQueue.length))
    const documented = Math.min(7, 4 + (4 - missingReceipts.length))
    const readiness = Math.max(
      0,
      Math.min(100, 100 - txStats.unmatched * 2 - missingReceipts.length * 2 - reviewQueue.length),
    )

    return {
      reviewQueue,
      docCounts,
      spend,
      categoriesSpent,
      txStats,
      missingReceipts,
      tripStats,
      claimStats,
      readiness,
      categorized,
      documented,
    }
  }, [state])

  const updateDocument = useCallback((id, patch) => {
    setState((s) => ({
      ...s,
      documents: s.documents.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    }))
  }, [])

  const addDocument = useCallback((input = {}) => {
    const id = `doc-new-${Date.now()}`
    const amount = round(input.amount ?? 24.8)
    const tax = round(amount * 0.085)
    const doc = {
      id,
      merchant: input.merchant || 'New receipt',
      type: input.type || 'Receipt',
      category: input.category || 'Uncategorized',
      amount,
      date: input.date || '2026-03-18',
      status: 'processing',
      pages: 1,
      confidence: 0,
      detail: 'Receipt · reading…',
      tax,
      enteredTax: tax,
      payment: '',
      matched: false,
      markedNoReceipt: false,
      lineItems: [
        { label: 'Subtotal', value: round(amount - tax) },
        { label: 'Tax 8.5%', value: tax },
      ],
    }
    setState((s) => ({ ...s, documents: [doc, ...s.documents] }))
    window.setTimeout(() => {
      setState((s) => ({
        ...s,
        documents: s.documents.map((d) =>
          d.id === id
            ? { ...d, status: 'ready', confidence: 93, detail: 'Receipt · 1 page' }
            : d,
        ),
      }))
      notify('Receipt read', {
        description: `${doc.merchant} landed in Documents and is ready to review.`,
        tone: 'positive',
      })
    }, 2400)
    return id
  }, [notify])

  const deleteDocument = useCallback((id) => {
    setState((s) => ({
      ...s,
      documents: s.documents.filter((d) => d.id !== id),
      transactions: s.transactions.map((t) =>
        t.receiptId === id ? { ...t, receiptId: null } : t,
      ),
    }))
  }, [])

  const completeReview = useCallback((id, patch = {}) => {
    setState((s) => ({
      ...s,
      documents: s.documents.map((d) =>
        d.id === id
          ? {
              ...d,
              ...patch,
              status: 'ready',
              detail: d.detail?.replace('Uncategorized', patch.category || d.category) || d.detail,
            }
          : d,
      ),
    }))
  }, [])

  const confirmMatch = useCallback((txId, docId) => {
    setState((s) => ({
      ...s,
      transactions: s.transactions.map((t) =>
        t.id === txId
          ? { ...t, status: 'matched', receiptId: docId, confidence: 100, missingReceipt: false }
          : t,
      ),
      documents: s.documents.map((d) =>
        d.id === docId ? { ...d, status: 'ready', matched: true } : d,
      ),
    }))
    notify('Match confirmed', {
      description: 'The receipt is linked to its bank line and the close bar moves forward.',
      tone: 'positive',
    })
  }, [notify])

  const unlinkMatch = useCallback((txId) => {
    setState((s) => ({
      ...s,
      transactions: s.transactions.map((t) =>
        t.id === txId
          ? { ...t, status: 'unmatched', receiptId: null, confidence: 92 }
          : t,
      ),
    }))
    notify('Receipt unlinked', { description: 'The bank line is back in the review queue.' })
  }, [notify])

  const markNoReceipt = useCallback((txId, reason) => {
    setState((s) => ({
      ...s,
      transactions: s.transactions.map((t) =>
        t.id === txId
          ? { ...t, missingReceipt: false, markedNoReceipt: true, noReceiptReason: reason }
          : t,
      ),
    }))
    notify('Marked as no receipt needed', {
      description: 'It leaves the missing-receipt list and stays in your books.',
      tone: 'positive',
    })
  }, [notify])

  const addTrip = useCallback((trip) => {
    const deduction = trip.type === 'business' ? round(Number(trip.distance || 0) * 0.67) : 0
    const entry = {
      id: `trip-new-${Date.now()}`,
      vehicle: 'Car',
      repeat: false,
      ...trip,
      distance: Number(trip.distance || 0),
      deduction,
    }
    setState((s) => ({ ...s, trips: [entry, ...s.trips] }))
    notify('Trip logged', {
      description: `${entry.distance} km · ${trip.type === 'business' ? 'business use' : 'personal'}`,
      tone: 'positive',
    })
    return entry
  }, [notify])

  const approveClaim = useCallback((id) => {
    setState((s) => ({
      ...s,
      claims: s.claims.map((c) => (c.id === id ? { ...c, status: 'reimbursed', submitted: 'Approved just now' } : c)),
    }))
    notify('Claim approved', { description: 'It is queued for the next payout run.', tone: 'positive' })
  }, [notify])

  const approveAllClaims = useCallback(() => {
    setState((s) => ({
      ...s,
      claims: s.claims.map((c) =>
        c.status === 'awaiting' ? { ...c, status: 'reimbursed', submitted: 'Approved just now' } : c,
      ),
    }))
    notify('All claims approved', { description: 'Three claims are ready for the Mar 31 payout.', tone: 'positive' })
  }, [notify])

  const addClaim = useCallback((claim) => {
    const entry = {
      id: `claim-new-${Date.now()}`,
      initials: (claim.name || 'New claim')
        .split(' ')
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase(),
      dept: claim.dept || 'Team',
      date: claim.date || '2026-03-18',
      receipts: 1,
      status: 'awaiting',
      submitted: 'Just now',
      ...claim,
      amount: round(Number(claim.amount || 0)),
    }
    setState((s) => ({ ...s, claims: [entry, ...s.claims] }))
    notify('Claim submitted', { description: 'It is waiting for approval in Claims.', tone: 'positive' })
  }, [notify])

  const runPayouts = useCallback(() => {
    setState((s) => ({
      ...s,
      claims: s.claims.map((c) => (c.status === 'awaiting' ? { ...c, status: 'reimbursed', submitted: 'Paid just now' } : c)),
      lastPayout: 'Mar 31, 2026',
    }))
    notify('Payout scheduled', { description: 'Mar 31 · three people · bank details on file.', tone: 'positive' })
  }, [notify])

  const updateConnection = useCallback((id, patch) => {
    setState((s) => ({
      ...s,
      connections: s.connections.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }))
  }, [])

  const toggleRule = useCallback((id) => {
    setState((s) => ({
      ...s,
      automationRules: s.automationRules.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)),
    }))
  }, [])

  const addRule = useCallback((text) => {
    setState((s) => ({
      ...s,
      automationRules: [
        ...s.automationRules,
        { id: `rule-${Date.now()}`, text, applied: 'Applied 0 times this month', enabled: true },
      ],
    }))
    notify('Rule added', { description: 'It will start applying to new documents.', tone: 'positive' })
  }, [notify])

  const addTeamMember = useCallback((member) => {
    const entry = {
      id: `team-${Date.now()}`,
      status: 'invited',
      role: member.role || 'Accountant · read only',
      ...member,
      initials: (member.name || member.email || 'NA')
        .split(' ')
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase(),
    }
    setState((s) => ({ ...s, team: [...s.team, entry] }))
    notify('Invite sent', { description: `${member.email} can join with read-only access.`, tone: 'positive' })
  }, [notify])

  const updateTeamRole = useCallback((id, role) => {
    setState((s) => ({
      ...s,
      team: s.team.map((m) => (m.id === id ? { ...m, role } : m)),
    }))
    notify('Access updated', { description: 'The change applies on their next sign-in.' })
  }, [notify])

  const removeTeamMember = useCallback((id) => {
    setState((s) => ({ ...s, team: s.team.filter((m) => m.id !== id) }))
    notify('Access removed', { description: 'They can no longer see this workspace.' })
  }, [notify])

  const updateWorkspace = useCallback((patch) => {
    setState((s) => ({ ...s, workspace: { ...s.workspace, ...patch } }))
  }, [])

  const addCategory = useCallback((category) => {
    setState((s) => ({
      ...s,
      categories: [
        ...s.categories,
        { id: `cat-${Date.now()}`, count: 0, color: '#F97316', ...category },
      ],
    }))
    notify('Category added', { description: category.name, tone: 'positive' })
  }, [notify])

  const setLastExport = useCallback((label) => {
    setState((s) => ({ ...s, lastExport: label }))
  }, [])

  const markSynced = useCallback(() => {
    setState((s) => ({ ...s, lastSync: 'Just now' }))
    notify('Chase synced', { description: 'No new lines since the last import.', tone: 'positive' })
  }, [notify])

  const resetDemo = useCallback(() => {
    setState(cloneSeed())
    notify('Demo reset', { description: 'Every screen is back to its starting state.' })
  }, [notify])

  const value = {
    ...state,
    ...derived,
    toasts,
    notify,
    dismissToast,
    updateDocument,
    addDocument,
    deleteDocument,
    completeReview,
    confirmMatch,
    unlinkMatch,
    markNoReceipt,
    addTrip,
    approveClaim,
    approveAllClaims,
    addClaim,
    runPayouts,
    updateConnection,
    toggleRule,
    addRule,
    addTeamMember,
    updateTeamRole,
    removeTeamMember,
    updateWorkspace,
    addCategory,
    setLastExport,
    markSynced,
    resetDemo,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useApp() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
