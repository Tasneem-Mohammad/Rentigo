import { formatINR } from "@/lib/money";
export type CostTerms = { days: number; dailyRatePaise: number; rentalSubtotalPaise: number; depositPaise: number; platformFeePaise: number; totalPaise: number };
export function RequestSummary({ terms }: { terms: CostTerms }) {
  return <dl className="request-costs"><div><dt>Duration</dt><dd>{terms.days} {terms.days === 1 ? "day" : "days"}</dd></div><div><dt>Daily rate</dt><dd>{formatINR(terms.dailyRatePaise)}</dd></div><div><dt>Rental subtotal</dt><dd>{formatINR(terms.rentalSubtotalPaise)}</dd></div><div><dt>Refundable deposit</dt><dd>{formatINR(terms.depositPaise)}</dd></div><div><dt>Platform fee</dt><dd>{formatINR(terms.platformFeePaise)}</dd></div><div className="request-total"><dt>Proposed total</dt><dd>{formatINR(terms.totalPaise)}</dd></div></dl>;
}
