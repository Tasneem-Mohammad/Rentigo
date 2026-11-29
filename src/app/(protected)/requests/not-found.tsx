import { Container } from "@/components/layout/container";
import { EmptyState } from "@/components/shared/states";
export default function RequestNotFound() { return <Container><EmptyState title="Request unavailable." description="We couldn’t find a rental request available to your account." href="/requests" action="My rental requests"/></Container>; }
