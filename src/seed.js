// ---------------------------------------------------------------------------
// JOAN demo data
// Every number below is plausible sample data, wired together so the screens
// react to each other (review a receipt, match a line, log a trip, export).
// ---------------------------------------------------------------------------

export const WORKSPACE = {
  name: 'Carter & Co.',
  owner: 'Alex Carter',
  initials: 'AC',
  email: 'alex@carter.co',
  plan: 'Personal workspace',
  month: 'March 2026',
  monthShort: 'March',
  taxId: 'US 84-2190437',
  address: '12 Bay Street, San Francisco, CA 94111',
  currency: 'USD',
}

export const money = (n, decimals = 2) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Number(n) || 0)

export const moneyShort = (n) => {
  const v = Number(n) || 0
  return money(v, Number.isInteger(v) ? 0 : 2)
}

export const formatDate = (iso, long = false) => {
  if (!iso) return ''
  const [y, m, d] = iso.split('-').map(Number)
  const date = new Date(Date.UTC(y, m - 1, d))
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(long ? { year: 'numeric' } : {}),
    timeZone: 'UTC',
  })
}

const pad = (n) => String(n).padStart(2, '0')
const isoForIndex = (i, count = 63) => {
  const day = 18 - Math.floor((i * 18) / (count - 1))
  return `2026-03-${pad(Math.max(1, Math.min(18, day)))}`
}

const round = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100

// --------------------------------------------------------------------------
// Documents
// --------------------------------------------------------------------------

const DOC_HEAD = [
  { merchant: 'Blue Bottle Coffee', category: 'Meals', amount: 18.4, pages: 1, confidence: 94, detail: 'Receipt · 2 pages' },
  { merchant: 'Shell #2210', category: 'Vehicle', amount: 64.2, pages: 1, confidence: 98, detail: 'Receipt · fuel' },
  { merchant: 'Figma', category: 'Software', amount: 15.0, pages: 1, confidence: 99, detail: 'Invoice · annual' },
  { merchant: 'Staples', category: 'Office', amount: 86.1, pages: 3, confidence: 71, detail: 'Receipt · 3 pages' },
  { merchant: 'Uber', category: 'Travel', amount: 24.8, pages: 1, confidence: 88, detail: 'Receipt · trip' },
  { merchant: 'Home Depot', category: 'Materials', amount: 142.0, pages: 1, confidence: 96, detail: 'Receipt · materials' },
  { merchant: 'Adobe', category: 'Software', amount: 59.99, pages: 1, confidence: 99, detail: 'Invoice · monthly' },
  { merchant: 'Dropbox', category: 'Software', amount: 11.99, pages: 1, confidence: 98, detail: 'Invoice · annual' },
  { merchant: 'Notion', category: 'Software', amount: 12.0, pages: 1, confidence: 97, detail: 'Invoice · monthly' },
  { merchant: 'United Airlines', category: 'Travel', amount: 412.5, pages: 2, confidence: 74, detail: 'Receipt · 2 pages' },
  { merchant: 'WeWork', category: 'Office', amount: 480.0, pages: 2, confidence: 95, detail: 'Invoice · monthly' },
  { merchant: 'Apple Store', category: 'Office', amount: 249.0, pages: 1, confidence: 68, detail: 'Receipt · hardware' },
  { merchant: 'Lyft', category: 'Travel', amount: 19.2, pages: 1, confidence: 90, detail: 'Receipt · trip' },
  { merchant: 'CPA Associates', category: 'Professional', amount: 350.0, pages: 1, confidence: 73, detail: 'Invoice · services' },
  { merchant: 'FedEx', category: 'Shipping', amount: 28.9, pages: 1, confidence: 76, detail: 'Receipt · shipping' },
  { merchant: "Trader Joe's", category: 'Meals', amount: 74.3, pages: 1, confidence: 97, detail: 'Receipt · team lunch' },
  { merchant: 'AWS', category: 'Software', amount: 89.0, pages: 1, confidence: 99, detail: 'Invoice · usage' },
  { merchant: 'Southwest', category: 'Travel', amount: 286.4, pages: 1, confidence: 69, detail: 'Receipt · airfare' },
]

const EXTRA_POOL = [
  { merchant: 'Sweetgreen', category: 'Meals', amount: 16.8 },
  { merchant: 'Office Depot', category: 'Office', amount: 63.2 },
  { merchant: 'Google Workspace', category: 'Software', amount: 14.4 },
  { merchant: 'ParkMobile', category: 'Vehicle', amount: 8.75 },
  { merchant: 'Delta Air Lines', category: 'Travel', amount: 342.4 },
  { merchant: 'Blue Bottle Coffee', category: 'Meals', amount: 12.4 },
  { merchant: 'Canva', category: 'Software', amount: 14.99 },
  { merchant: 'UPS Store', category: 'Shipping', amount: 22.9 },
  { merchant: 'Peet’s Coffee', category: 'Meals', amount: 9.99 },
  { merchant: 'Hertz', category: 'Vehicle', amount: 187.3 },
  { merchant: 'Best Buy', category: 'Office', amount: 129.0 },
  { merchant: 'Loom', category: 'Software', amount: 12.5 },
  { merchant: 'Chipotle', category: 'Meals', amount: 34.6 },
  { merchant: 'Shell #4482', category: 'Vehicle', amount: 58.7 },
  { merchant: 'Mailchimp', category: 'Software', amount: 27.3 },
]

const INVOICES = [
  { merchant: 'Google Workspace', category: 'Software', amount: 14.4, detail: 'Invoice · monthly' },
  { merchant: 'WeWork', category: 'Office', amount: 480.0, detail: 'Invoice · monthly' },
  { merchant: 'Slack', category: 'Software', amount: 26.4, detail: 'Invoice · monthly' },
  { merchant: 'Legal & Co.', category: 'Professional', amount: 620.0, detail: 'Invoice · services' },
  { merchant: 'QuickBooks', category: 'Software', amount: 38.0, detail: 'Invoice · monthly' },
  { merchant: 'Internet Co.', category: 'Office', amount: 79.99, detail: 'Invoice · monthly' },
  { merchant: 'Insurance Co.', category: 'Professional', amount: 210.0, detail: 'Invoice · quarterly' },
]

const INCOMES = [
  { merchant: 'Acme retainer', category: 'Income', amount: 2400.0, detail: 'Income · transfer' },
  { merchant: 'Stripe payout', category: 'Income', amount: 1840.5, detail: 'Income · payout' },
  { merchant: 'Northstar consulting', category: 'Income', amount: 3200.0, detail: 'Income · invoice paid' },
  { merchant: 'Bank interest', category: 'Income', amount: 12.4, detail: 'Income · interest' },
]

const STATEMENTS = [
  { merchant: 'Chase business checking', category: 'Bank', amount: 0, detail: 'Statement · 12 pages' },
  { merchant: 'Visa business card', category: 'Bank', amount: 0, detail: 'Statement · 8 pages' },
]

const REVIEW_INDEXES = new Set([0, 3, 9, 11, 13, 14, 17])
const PROCESSING_INDEXES = new Set([4, 12])
const INVOICE_INDEXES = new Set([2, 6, 10, 18, 23, 27, 35, 44, 53])
const INCOME_INDEXES = new Set([20, 34, 52, 60])
const STATEMENT_INDEXES = new Set([49, 62])

function makeDocument(i, extraExpenses) {
  const isIncome = INCOME_INDEXES.has(i)
  const isStatement = STATEMENT_INDEXES.has(i)
  const isInvoice = INVOICE_INDEXES.has(i)
  let base

  if (isIncome) base = INCOMES[(i / 3) % INCOMES.length | 0]
  else if (isStatement) base = STATEMENTS[i === 49 ? 0 : 1]
  else if (isInvoice) base = INVOICES[(i * 3) % INVOICES.length]
  else if (i < DOC_HEAD.length) base = DOC_HEAD[i]
  else base = EXTRA_POOL[(i * 7) % EXTRA_POOL.length]

  // Make sure early rows read exactly like the design.
  if (i < DOC_HEAD.length) base = DOC_HEAD[i]

  const type = isIncome ? 'Income' : isStatement ? 'Statement' : isInvoice ? 'Invoice' : 'Receipt'
  const status = REVIEW_INDEXES.has(i) ? 'review' : PROCESSING_INDEXES.has(i) ? 'processing' : 'ready'
  const amount = round(base.amount)
  const tax = round(amount * 0.085)
  const enteredTax = i === 0 ? 1.42 : round(tax + (i % 3 === 0 ? 0.14 : 0))
  const payment = i % 4 === 0 ? '' : i % 2 === 0 ? 'Visa •• 4242' : 'Chase •• 4021'
  const matched = type === 'Invoice' && i !== 18

  return {
    id: `doc-${i}`,
    merchant: base.merchant,
    type,
    category: base.category,
    amount,
    date: isoForIndex(i),
    status,
    pages: base.pages || (type === 'Statement' ? 8 : 1),
    confidence: base.confidence || (type === 'Invoice' ? 99 : 92 + (i % 6)),
    detail: base.detail || `${type} · ${type === 'Invoice' ? 'monthly' : `${base.pages || 1} page${(base.pages || 1) > 1 ? 's' : ''}`}`,
    tax,
    enteredTax,
    payment,
    matched,
    markedNoReceipt: false,
    lineItems: buildLineItems(base.merchant, amount, tax, type),
  }
}

function buildLineItems(merchant, amount, tax, type) {
  if (type === 'Statement' || type === 'Income') {
    return [
      { label: type === 'Income' ? 'Payment received' : 'Opening balance', value: amount },
      { label: type === 'Income' ? 'Processing fee' : 'Closing balance', value: 0 },
    ]
  }
  if (/Blue Bottle/i.test(merchant)) {
    return [
      { label: 'Latte', value: 5.25 },
      { label: 'Cold Brew', value: 5.75 },
      { label: 'Croissant', value: 4.6 },
      { label: 'Tip', value: 1.52 },
      { label: 'Tax 8.5%', value: tax },
    ]
  }
  const subtotal = round(amount - tax)
  return [
    { label: type === 'Invoice' ? 'Professional services' : 'Merchandise', value: round(subtotal * 0.62) },
    { label: type === 'Invoice' ? 'Platform fee' : 'Supplies', value: round(subtotal * 0.38) },
    { label: `Tax 8.5%`, value: tax },
  ]
}

const documents = Array.from({ length: 63 }, (_, i) => makeDocument(i, null))

// Tune the expense total to the showcase figure ($4,280.40).
{
  const expenses = documents.filter((d) => d.type === 'Receipt' || d.type === 'Invoice')
  const sum = round(expenses.reduce((acc, d) => acc + d.amount, 0))
  const diff = round(4280.4 - sum)
  const last = expenses[expenses.length - 1]
  if (last) {
    last.amount = round(last.amount + diff)
    last.tax = round(last.amount * 0.085)
    last.lineItems = buildLineItems(last.merchant, last.amount, last.tax, last.type)
    last.merchant = 'Delta Air Lines'
    last.category = 'Travel'
  }
}

// --------------------------------------------------------------------------
// Transactions
// --------------------------------------------------------------------------

const TX_HEAD = [
  {
    merchant: 'STARBUCKS #4471',
    display: 'Starbucks',
    category: 'Coffee',
    amount: -18.4,
    account: 'Chase •• 4021',
    status: 'unmatched',
    receiptId: null,
    confidence: 98,
    description: 'Same merchant, exact amount, same day',
  },
  { merchant: 'SHELL OIL 5742', display: 'Shell', category: 'Fuel', amount: -64.2, account: 'Chase •• 4021', status: 'matched', receiptId: 'doc-1', confidence: 100 },
  { merchant: 'FIGMA INC', display: 'Figma', category: 'Software', amount: -15.0, account: 'Visa •• 4242', status: 'matched', receiptId: 'doc-2', confidence: 100 },
  { merchant: 'STAPLES 1042', display: 'Staples', category: 'Office', amount: -86.1, account: 'Visa •• 4242', status: 'matched', receiptId: 'doc-3', confidence: 100 },
  { merchant: 'UBER TRIP', display: 'Uber', category: 'Travel', amount: -24.8, account: 'Chase •• 4021', status: 'matched', receiptId: 'doc-4', confidence: 100 },
  { merchant: 'ADOBE SYSTEMS', display: 'Adobe', category: 'Software', amount: -59.99, account: 'Visa •• 4242', status: 'matched', receiptId: 'doc-6', confidence: 100 },
  { merchant: 'GOOGLE WORKSPACE', display: 'Google', category: 'Software', amount: -14.4, account: 'Visa •• 4242', status: 'matched', receiptId: 'doc-18', confidence: 100 },
  { merchant: 'UNITED AIRLINES', display: 'United', category: 'Travel', amount: -412.5, account: 'Chase •• 4021', status: 'matched', receiptId: 'doc-9', confidence: 96 },
]

const TX_POOL = [
  { merchant: 'SWEETGREEN 0192', display: 'Sweetgreen', category: 'Meals', amount: -16.8 },
  { merchant: 'OFFICE DEPOT 882', display: 'Office Depot', category: 'Office', amount: -63.2 },
  { merchant: 'PARKMOBILE SF', display: 'ParkMobile', category: 'Parking', amount: -8.75 },
  { merchant: 'DELTA AIR 006', display: 'Delta', category: 'Travel', amount: -342.4 },
  { merchant: 'CANVA PTY LTD', display: 'Canva', category: 'Software', amount: -14.99 },
  { merchant: 'UPS STORE 4471', display: 'UPS Store', category: 'Shipping', amount: -22.9 },
  { merchant: 'PEETS COFFEE 118', display: 'Peet’s', category: 'Meals', amount: -9.99 },
  { merchant: 'HERTZ RENTAL', display: 'Hertz', category: 'Vehicle', amount: -187.3 },
  { merchant: 'BEST BUY 1142', display: 'Best Buy', category: 'Office', amount: -129.0 },
  { merchant: 'LOOM INC', display: 'Loom', category: 'Software', amount: -12.5 },
  { merchant: 'CHIPOTLE 2280', display: 'Chipotle', category: 'Meals', amount: -34.6 },
  { merchant: 'SHELL OIL 4482', display: 'Shell', category: 'Fuel', amount: -58.7 },
  { merchant: 'MAILCHIMP', display: 'Mailchimp', category: 'Software', amount: -27.3 },
  { merchant: 'LYFT RIDE', display: 'Lyft', category: 'Travel', amount: -19.2 },
  { merchant: 'WEWORK MARCH', display: 'WeWork', category: 'Office', amount: -480.0 },
]

const MISSING_RECEIPT_INDEXES = new Set([10, 22, 37, 58])

const transactions = Array.from({ length: 84 }, (_, i) => {
  const base = i < TX_HEAD.length ? TX_HEAD[i] : TX_POOL[(i * 5) % TX_POOL.length]
  const amount = round(base.amount || -42.1)
  const missingReceipt = MISSING_RECEIPT_INDEXES.has(i)
  return {
    id: `tx-${i}`,
    merchant: base.merchant,
    display: base.display,
    account: base.account || (i % 3 === 0 ? 'Visa •• 4242' : 'Chase •• 4021'),
    category: base.category,
    amount,
    date: isoForIndex(i, 84),
    status: base.status || 'matched',
    receiptId: missingReceipt ? null : base.receiptId || null,
    confidence: base.confidence || 100,
    description: base.description || '',
    missingReceipt,
    markedNoReceipt: false,
  }
})

// A few matched lines legitimately have no receipt to document.
transactions.forEach((tx, i) => {
  if (MISSING_RECEIPT_INDEXES.has(i)) {
    tx.status = 'matched'
    tx.receiptId = null
    tx.missingReceipt = true
    tx.amount = [-142.0, -249.0, -480.0, -412.5][[...MISSING_RECEIPT_INDEXES].indexOf(i)]
  }
})

// --------------------------------------------------------------------------
// Mileage
// --------------------------------------------------------------------------

const tripSeed = [
  { date: '2026-03-18', from: 'Home', to: '4471 Market St', purpose: 'Client visit', distance: 24, type: 'business' },
  { date: '2026-03-17', from: 'Office', to: 'SFO Terminal 2', purpose: 'Airport run', distance: 32, type: 'business' },
  { date: '2026-03-15', from: 'Office', to: 'Staples', purpose: 'Supplies pickup', distance: 11, type: 'business' },
  { date: '2026-03-12', from: 'Office', to: '220 Bayview', purpose: 'Site survey', distance: 38, type: 'business' },
  { date: '2026-03-09', from: 'Home', to: 'Office', purpose: 'Commute', distance: 18, type: 'personal' },
  { date: '2026-03-06', from: 'Office', to: 'Blue Bottle', purpose: 'Client coffee', distance: 9, type: 'business' },
  { date: '2026-03-03', from: 'Home', to: 'Office', purpose: 'Commute', distance: 18, type: 'personal' },
  { date: '2026-03-02', from: 'Office', to: 'Client site — Sacramento', purpose: 'Day trip', distance: 207, type: 'business' },
  { date: '2026-03-01', from: 'Home', to: 'Napa', purpose: 'Weekend', distance: 55, type: 'personal' },
]

const trips = tripSeed.map((t, i) => ({
  id: `trip-${i}`,
  ...t,
  vehicle: 'Car',
  repeat: false,
  deduction: t.type === 'business' ? round(t.distance * 0.67) : 0,
}))

// --------------------------------------------------------------------------
// Claims
// --------------------------------------------------------------------------

const claims = [
  { id: 'claim-0', initials: 'DW', name: 'Dana Whitfield', dept: 'Design', claim: 'Client dinner · Nobu', date: '2026-03-18', receipts: 1, amount: 248.6, status: 'awaiting', submitted: '3 days ago' },
  { id: 'claim-1', initials: 'ML', name: 'Marcus Lee', dept: 'Engineering', claim: 'Flight to Austin', date: '2026-03-16', receipts: 2, amount: 612.0, status: 'awaiting', submitted: '2 days ago' },
  { id: 'claim-2', initials: 'PR', name: 'Priya Raman', dept: 'Sales', claim: 'Conference hotel', date: '2026-03-14', receipts: 1, amount: 424.0, status: 'awaiting', submitted: '1 day ago' },
  { id: 'claim-3', initials: 'DW', name: 'Dana Whitfield', dept: 'Design', claim: 'Taxi, SFO', date: '2026-03-11', receipts: 1, amount: 64.2, status: 'reimbursed' },
  { id: 'claim-4', initials: 'ML', name: 'Marcus Lee', dept: 'Engineering', claim: 'Team lunch', date: '2026-03-08', receipts: 1, amount: 186.4, status: 'reimbursed' },
  { id: 'claim-5', initials: 'SO', name: 'Sam Osei', dept: 'Operations', claim: 'Office supplies', date: '2026-03-07', receipts: 1, amount: 320.5, status: 'reimbursed' },
  { id: 'claim-6', initials: 'PR', name: 'Priya Raman', dept: 'Sales', claim: 'Client offsite', date: '2026-03-05', receipts: 3, amount: 640.2, status: 'reimbursed' },
  { id: 'claim-7', initials: 'DW', name: 'Dana Whitfield', dept: 'Design', claim: 'Design tools', date: '2026-03-04', receipts: 1, amount: 412.3, status: 'reimbursed' },
  { id: 'claim-8', initials: 'SO', name: 'Sam Osei', dept: 'Operations', claim: 'Team breakfast', date: '2026-03-02', receipts: 1, amount: 516.4, status: 'reimbursed' },
]

// --------------------------------------------------------------------------
// Settings / workspace data
// --------------------------------------------------------------------------

const connections = [
  {
    id: 'chase',
    name: 'Chase · Business checking',
    detail: '2 accounts · last sync 2 hours ago · 84 lines in March',
    status: 'connected',
    action: 'Manage',
    icon: 'bank',
  },
  {
    id: 'inbox',
    name: 'Receipt inbox',
    detail: 'receipts@carter.joan.app · 41 documents received',
    status: 'connected',
    action: 'Copy address',
    icon: 'mail',
  },
  {
    id: 'xero',
    name: 'Xero',
    detail: 'Post the month straight into your ledger',
    status: 'not-connected',
    action: 'Connect',
    icon: 'ledger',
  },
]

const automationRules = [
  { id: 'rule-0', text: 'Receipts from Figma are filed under Software.', applied: 'Applied 4 times this month', enabled: true },
  { id: 'rule-1', text: 'Anything under $25 without a receipt is marked no receipt needed.', applied: 'Applied 12 times this month', enabled: true },
  { id: 'rule-2', text: 'Match a receipt when the amount and date are within 2 days.', applied: 'Applied 63 times this month', enabled: true },
]

const categories = [
  { id: 'cat-software', name: 'Software', color: '#F97316', count: 18 },
  { id: 'cat-travel', name: 'Travel', color: '#2B5FA8', count: 14 },
  { id: 'cat-meals', name: 'Meals', color: '#B45309', count: 12 },
  { id: 'cat-office', name: 'Office', color: '#1F7A4D', count: 9 },
  { id: 'cat-vehicle', name: 'Vehicle', color: '#6E5C50', count: 5 },
  { id: 'cat-materials', name: 'Materials', color: '#8A6BBE', count: 2 },
  { id: 'cat-shipping', name: 'Shipping', color: '#A08D7F', count: 2 },
  { id: 'cat-professional', name: 'Professional', color: '#B42318', count: 3 },
  { id: 'cat-income', name: 'Income', color: '#1F7A4D', count: 4 },
  { id: 'cat-bank', name: 'Bank', color: '#201612', count: 2 },
  { id: 'cat-other', name: 'Other', color: '#C7B7AA', count: 0 },
]

const team = [
  { id: 'team-0', initials: 'AC', name: 'Alex Carter', email: 'alex@carter.co', role: 'Admin', status: 'active', you: true },
  { id: 'team-1', initials: 'DW', name: 'Dana Whitfield', email: 'dana@carter.co', role: 'Member', status: 'active' },
  { id: 'team-2', initials: 'ML', name: 'Marcus Lee', email: 'marcus@carter.co', role: 'Member', status: 'active' },
  { id: 'team-3', initials: 'PR', name: 'Priya Raman', email: 'priya@carter.co', role: 'Member', status: 'active' },
  { id: 'team-4', initials: 'SO', name: 'Sam Osei', email: 'sam@carter.co', role: 'Member', status: 'active' },
]

export const seedState = {
  workspace: WORKSPACE,
  documents,
  transactions,
  trips,
  claims,
  connections,
  automationRules,
  categories,
  team,
  lastExport: 'Feb 28, 2026',
  lastSync: '2 hours ago',
  personalTransactions: 2,
  activitySeen: false,
}
