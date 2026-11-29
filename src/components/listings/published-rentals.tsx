import Image from "next/image";
import Link from "next/link";
import { getPublishedListings } from "@/server/services/published-listings";
import { formatINR } from "@/lib/money";
import { EmptyState } from "@/components/shared/states";

type Filters = { q: string; category: string; area: string };
type Rental = Awaited<ReturnType<typeof getPublishedListings>>[number];

export function RentalCard({ item }: { item: Rental }) {
  const cover = item.photos[0];
  return <article className="rental-card"><Link href={`/items/${item.id}`} className="rental-card-link">
    <div className="rental-cover">{cover ? <Image src={cover.url} alt={item.title} width={cover.width} height={cover.height} unoptimized/> : <span>Photo unavailable</span>}<span className="rental-category">{item.category}</span></div>
    <div className="rental-copy"><p className="rental-area">⌖ {item.area}, Vijayawada</p><h2>{item.title}</h2><p className="rental-description">{item.description || `Owner-reported condition: ${item.condition === "has_issues" ? "Has some issues" : "Working well"}.`}</p><div className="rental-price"><div><span>Daily rate</span><p>{formatINR(item.dailyRatePaise)} <small>/ day</small></p></div><span className="rental-view">View details →</span></div></div>
  </Link></article>;
}

export function RentalSkeletons() {
  return <div role="status" aria-label="Loading rentals"><span className="sr-only">Loading rentals…</span><div className="rental-grid" aria-hidden="true">{[0,1,2].map(item => <div className="rental-skeleton" key={item}><div/><p/><p/></div>)}</div></div>;
}

export async function PublishedRentals(filters: Filters) {
  let listings;
  try { listings = await getPublishedListings(filters); }
  catch { return <section className="empty-state" role="status"><h2>We couldn’t load rentals.</h2><p>Please try again in a moment.</p><a className="button button-secondary" href={`/explore?${new URLSearchParams(filters)}`}>Try again</a></section>; }
  const filtered = Boolean(filters.q || filters.category || filters.area);
  return <section className="discovery-results" aria-label="Rental results"><p className="discovery-count">{listings.length === 100 ? "Showing the 100 most recent matching rentals" : `Showing ${listings.length} ${listings.length === 1 ? "rental" : "rentals"}`} in Vijayawada</p>{listings.length ? <div className="rental-grid">{listings.map(item => <RentalCard key={item.id} item={item}/>)}</div> : <EmptyState title={filtered ? "A little more room to explore." : "Good things are on their way."} description={filtered ? "No published rentals match. Try another keyword, category or pickup area." : "There are no published rentals to browse yet."} href={filtered ? "/explore" : "/listings/new"} action={filtered ? "Clear filters" : "List an item"}/>}</section>;
}
