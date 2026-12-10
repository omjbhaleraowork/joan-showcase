import JSZip from 'jszip'
import { formatDate, money, WORKSPACE } from '../seed.js'

export function downloadBlob(filename, blob) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1500)
}

export function downloadText(filename, text, mime = 'text/plain;charset=utf-8') {
  downloadBlob(filename, new Blob([text], { type: mime }))
}

const csvCell = (value) => {
  const text = String(value ?? '')
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export function ledgerCsv(documents, transactions) {
  const rows = [
    ['Date', 'Type', 'Merchant', 'Category', 'Amount', 'Status', 'Source'],
    ...documents
      .filter((d) => d.type !== 'Statement')
      .map((d) => [d.date, d.type, d.merchant, d.category, d.amount.toFixed(2), d.status, 'JOAN']),
    [],
    ['Date', 'Merchant', 'Account', 'Category', 'Amount', 'Status'],
    ...transactions.map((t) => [t.date, t.merchant, t.account, t.category, t.amount.toFixed(2), t.status]),
  ]
  return rows.map((row) => row.map(csvCell).join(',')).join('\n')
}

export function tripsCsv(trips) {
  const rows = [
    ['Date', 'From', 'To', 'Purpose', 'Distance (km)', 'Type', 'Vehicle', 'Deduction (USD)'],
    ...trips.map((t) => [
      t.date,
      t.from,
      t.to,
      t.purpose,
      t.distance,
      t.type,
      t.vehicle,
      Number(t.deduction || 0).toFixed(2),
    ]),
  ]
  return rows.map((row) => row.map(csvCell).join(',')).join('\n')
}

export function claimsCsv(claims) {
  const rows = [
    ['Claimant', 'Department', 'Claim', 'Date', 'Receipts', 'Amount', 'Status'],
    ...claims.map((c) => [c.name, c.dept, c.claim, c.date, c.receipts, c.amount.toFixed(2), c.status]),
  ]
  return rows.map((row) => row.map(csvCell).join(',')).join('\n')
}

function summaryHtml({ documents, transactions, trips, categoriesSpent, spend, txStats, tripStats, readiness, docCounts }) {
  const topCategories = categoriesSpent
    .slice(0, 6)
    .map(
      (c) => `<tr><td>${c.name}</td><td class="num">${money(c.value)}</td></tr>`,
    )
    .join('')
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>JOAN · ${WORKSPACE.month} summary</title>
<style>
  @page { margin: 18mm; }
  * { box-sizing: border-box; }
  body { font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #201612; background: #fff; margin: 0; }
  .sheet { max-width: 760px; margin: 0 auto; padding: 28px; }
  .brand { display: flex; align-items: center; gap: 10px; font-weight: 650; letter-spacing: .08em; font-size: 13px; }
  .mark { width: 28px; height: 28px; border-radius: 8px; background: #F97316; display: grid; place-items: center; font-size: 14px; }
  h1 { font-size: 30px; letter-spacing: -.02em; margin: 28px 0 4px; }
  .sub { color: #6E5C50; font-size: 14px; }
  .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin: 28px 0; }
  .stat { border: 1px solid #F2E3D5; border-radius: 12px; padding: 14px; }
  .stat span { display: block; color: #A08D7F; font-size: 11px; text-transform: uppercase; letter-spacing: .06em; }
  .stat strong { display: block; font-size: 20px; margin-top: 6px; letter-spacing: -.02em; }
  h2 { font-size: 16px; margin: 26px 0 10px; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th, td { text-align: left; padding: 9px 6px; border-bottom: 1px solid #F2E3D5; }
  th { color: #6E5C50; font-weight: 500; font-size: 11px; text-transform: uppercase; letter-spacing: .05em; }
  td.num, th.num { text-align: right; font-variant-numeric: tabular-nums; }
  .total { font-size: 17px; font-weight: 600; }
  .note { margin-top: 28px; color: #A08D7F; font-size: 11px; line-height: 1.6; }
  .rule { height: 8px; border-radius: 4px; background: #FFF1E4; margin-top: 8px; overflow: hidden; }
  .rule > span { display: block; height: 100%; width: ${readiness}%; background: #F97316; }
</style>
</head>
<body>
  <div class="sheet">
    <div class="brand"><span class="mark">J</span> JOAN</div>
    <h1>${WORKSPACE.month} expense summary</h1>
    <div class="sub">${WORKSPACE.name} · prepared ${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</div>

    <div class="grid">
      <div class="stat"><span>Spent</span><strong>${money(spend)}</strong></div>
      <div class="stat"><span>Documents</span><strong>${docCounts.all}</strong></div>
      <div class="stat"><span>Matched</span><strong>${txStats.matched} of ${txStats.total}</strong></div>
      <div class="stat"><span>Mileage</span><strong>${tripStats.totalKm} km</strong></div>
    </div>

    <h2>Month-end readiness</h2>
    <div style="font-size: 26px; font-weight: 600; letter-spacing: -.02em;">${readiness}% ready</div>
    <div class="rule"><span></span></div>
    <p class="sub">${txStats.unmatched} bank line${txStats.unmatched === 1 ? '' : 's'} unmatched · ${docCounts.review} receipt${docCounts.review === 1 ? '' : 's'} to review · ${tripStats.count} trips logged.</p>

    <h2>Spend by category</h2>
    <table>
      <thead><tr><th>Category</th><th class="num">Amount</th></tr></thead>
      <tbody>${topCategories}</tbody>
      <tfoot><tr><td class="total">Total spend</td><td class="num total">${money(spend)}</td></tr></tfoot>
    </table>

    <h2>Mileage</h2>
    <table>
      <thead><tr><th>Trips</th><th>Business use</th><th class="num">Deduction</th></tr></thead>
      <tbody><tr><td>${tripStats.count} trips · ${tripStats.totalKm} km</td><td>${tripStats.businessKm} km (${tripStats.businessPct}%)</td><td class="num">${money(tripStats.deduction)}</td></tr></tbody>
    </table>

    <p class="note">Generated by the JOAN design showcase. Every figure is sample data. This summary is built from the documents, bank lines and trips currently in the app.</p>
  </div>
</body>
</html>`
}

export function printSummary(state) {
  const win = window.open('', '_blank', 'width=920,height=760')
  if (!win) return false
  win.document.open()
  win.document.write(summaryHtml(state))
  win.document.close()
  win.focus()
  window.setTimeout(() => win.print(), 450)
  return true
}

export async function accountantZip({ documents, transactions, trips, claims, categoriesSpent, spend, txStats, tripStats, readiness, docCounts }) {
  const zip = new JSZip()
  zip.file('ledger.csv', ledgerCsv(documents, transactions))
  zip.file('mileage.csv', tripsCsv(trips))
  zip.file('claims.csv', claimsCsv(claims))
  zip.file(
    'README.txt',
    [
      `JOAN · ${WORKSPACE.month} accountant package`,
      `${WORKSPACE.name}`,
      `Prepared ${new Date().toLocaleDateString('en-US')}`,
      '',
      `Documents: ${docCounts.all}`,
      `Spend: ${money(spend)}`,
      `Bank lines matched: ${txStats.matched} of ${txStats.total}`,
      `Mileage: ${tripStats.count} trips · ${tripStats.totalKm} km · ${money(tripStats.deduction)} deduction`,
      `Readiness: ${readiness}%`,
      '',
      'This package was generated by the JOAN front-end showcase. All data is sample data.',
    ].join('\n'),
  )
  zip.file(
    'summary.html',
    summaryHtml({ documents, transactions, trips, categoriesSpent, spend, txStats, tripStats, readiness, docCounts }),
  )
  const blob = await zip.generateAsync({ type: 'blob' })
  downloadBlob('JOAN-March-2026-accountant-package.zip', blob)
}

export { formatDate }
