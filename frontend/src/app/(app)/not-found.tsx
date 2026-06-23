import { ButtonLink } from "@/components/ui/button";
import { ErrorPanel } from "@/components/error-panel";

export default function NotFound() {
  return (
    <ErrorPanel
      title="Page not found"
      body="We couldn't find that page — it may have moved or never existed."
      code="ERROR 404 · RESONATE"
    >
      <ButtonLink href="/">BACK TO HOME</ButtonLink>
      <ButtonLink href="/search" variant="secondary">
        SEARCH INSTEAD
      </ButtonLink>
    </ErrorPanel>
  );
}
