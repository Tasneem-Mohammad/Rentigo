import Link from "next/link";
import { Suspense } from "react";
import { PublishedRentals, RentalSkeletons } from "@/components/listings/published-rentals";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const categories = ["Home & kitchen", "Tools", "Outdoor & leisure", "Events", "Other"];
type SearchParams = Record<string, string | string[] | undefined>;
function value(input: string | string[] | undefined) { return ((Array.isArray(input) ? input[0] : input) ?? "").trim().slice(0, 120); }

export default async function ExplorePage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const q = value(params.q), area = value(params.area), category = value(params.category);
  return <div className="discovery"><Container>
    <header className="discovery-heading"><p className="eyebrow">— Vijayawada goods circulation</p><h1>Useful things, closer to home.</h1><p>Discover peer-to-peer neighbourhood rentals across Vijayawada. Find useful things nearby, without unnecessary ownership.</p></header>
    {/* Reset uncontrolled inputs when navigation changes the applied filters. */}
    <form key={`filters:${JSON.stringify([q, category, area])}`} action="/explore" className="discovery-filters">
      <div className="discovery-inputs"><Input id="q" name="q" label="Search rentals" defaultValue={q} maxLength={120} placeholder="Search by item name or keyword"/><Input id="area" name="area" label="Pickup area" defaultValue={area} maxLength={120} placeholder="Any area, e.g. Tadepalli"/><Button type="submit">Search rentals →</Button></div>
      <fieldset className="discovery-categories"><legend className="sr-only">Category</legend>{["", ...categories].map(item => <label key={item} className="discovery-category"><input type="radio" name="category" value={item} defaultChecked={category === item || (!item && !categories.includes(category))}/><span>{item || "All categories"}</span></label>)}</fieldset>
      <Link className="discovery-clear" href="/explore">↻ Clear filters</Link>
    </form>
    <p className="discovery-notice">Testing prototype. Requests do not reserve items. Identity checks, owner approval and payments are not enabled.</p>
    <Suspense key={`results:${JSON.stringify([q, category, area])}`} fallback={<RentalSkeletons/>}><PublishedRentals q={q} category={category} area={area}/></Suspense>
  </Container></div>;
}
