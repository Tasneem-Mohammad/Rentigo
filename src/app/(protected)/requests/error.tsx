"use client";
import Link from "next/link";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
export default function RequestsError({ reset }: { reset: () => void }) { return <Container><section className="empty-state" role="alert"><h1>Requests unavailable.</h1><p>We couldn’t load your rental requests. Please try again.</p><Button onClick={reset}>Try again</Button><p><Link className="text-link" href="/explore">Explore rentals</Link></p></section></Container>; }
