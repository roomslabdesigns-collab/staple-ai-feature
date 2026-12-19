// Static demo data for the suggested auto-accept rule. Fictional values only.
import { documentSummary, lineItems, type ReconException } from './reconcile'

/** The exception pattern this demo watches for. */
export const pricePattern = {
  supplier: documentSummary.vendorName,
  supplierShort: 'Northwind Engineering',
  maxDiffPct: 1,
  label: 'price differs by under 1% for Northwind Engineering',
}

/** After this many force-accepts of the pattern in a month, suggest a rule. */
export const suggestAfter = 14

export const ruleDraft = {
  id: 12,
  defaultMaxAmount: 5000, // SGD, per invoice line
  defaultEndDate: '2027-03-31',
  currency: 'SGD',
}

export const humanReviewNote = 'Bank details and amounts above the limit are always reviewed by a person'

/** Price difference vs PO in percent, or null if the exception is not about price. */
export function priceDiffPct(e: ReconException): number | null {
  if (e.field !== 'poPrice') return null
  const li = lineItems.find((l) => l.id === e.targetId)
  if (!li) return null
  return ((li.invoice.unitPrice - li.po.unitPrice) / li.po.unitPrice) * 100
}

export function lineAmount(e: ReconException): number {
  const li = lineItems.find((l) => l.id === e.targetId)
  return li ? li.invoice.qty * li.invoice.unitPrice : 0
}

/** Does this exception match "price differs by under 1%" for this supplier? Optionally within an amount limit. */
export function matchesPricePattern(e: ReconException, maxAmount?: number): boolean {
  const diff = priceDiffPct(e)
  if (diff === null || Math.abs(diff) >= pricePattern.maxDiffPct) return false
  // All demo exceptions belong to this invoice, whose vendor is the pattern supplier
  if (documentSummary.vendorName !== pricePattern.supplier) return false
  return maxAmount === undefined || lineAmount(e) <= maxAmount
}
