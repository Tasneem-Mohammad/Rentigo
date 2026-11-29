"use client";
import Image from "next/image";
import { useState } from "react";
export function RequestPhoto({ listingId, photoId, title }: { listingId: string; photoId: string | null; title: string }) {
  const [failed, setFailed] = useState(false);
  return <div className="request-photo">{photoId && !failed ? <Image src={`/api/v1/listings/${listingId}/photos/${photoId}`} alt={title} width={200} height={200} unoptimized onError={() => setFailed(true)}/> : <span>Photo unavailable</span>}</div>;
}
