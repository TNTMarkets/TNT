import { getRouteApi } from "@tanstack/react-router";
import { ListingSection } from "#modules/listings/index.ts";

const route = getRouteApi("/listings/$id");

export function ListingPage() {
  const { id } = route.useParams();

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-8 p-8">
      <ListingSection id={id} />
    </main>
  );
}
