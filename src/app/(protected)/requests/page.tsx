import Link from "next/link";
import { Container } from "@/components/layout/container";
import { EmptyState } from "@/components/shared/states";
import { getMyRentalRequests } from "@/server/services/rental-requests";
import { RequestPhoto } from "@/components/bookings/request-photo";
import { formatINR } from "@/lib/money";
import { displayAvailabilityDate } from "@/lib/listing-availability";
export default async function RequestsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const params = await searchParams;
  const page = /^\d{1,4}$/.test(params.page ?? "1") ? Number(params.page ?? "1") : 1;
  const { items, hasMore } = await getMyRentalRequests(page);
  return <Container><header className="request-heading"><p className="eyebrow">Your space</p><h1>My rental requests.</h1><p>Prototype requests awaiting owner response. Nothing is reserved or paid.</p></header><div className="request-list">{items.length ? items.map(item => <article key={item.id} className="request-list-item"><RequestPhoto listingId={item.listingId} photoId={item.coverPhotoId} title={item.title}/><div><p className="request-reference">REQ #{item.id.slice(-8).toUpperCase()} · {item.area}</p><h2><Link href={`/requests/${item.id}`}>{item.title}</Link></h2><p>{displayAvailabilityDate(item.pickupDate)} – {displayAvailabilityDate(item.returnDate)}</p><p>{formatINR(item.totalPaise)} proposed total</p></div><div className="request-list-actions"><span className="request-status">Requested — awaiting owner response</span><Link className="text-link" href={`/requests/${item.id}`}>View details →</Link></div></article>) : <EmptyState title="Your next possibility starts here." description="No rental requests on this page." href="/explore" action="Explore rentals"/>}</div><nav className="request-pagination" aria-label="Request pages">{page > 1 && <Link className="text-link" href={`/requests?page=${page - 1}`}>← Newer requests</Link>}{hasMore && <Link className="text-link" href={`/requests?page=${page + 1}`}>Older requests →</Link>}</nav></Container>;
}
