import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { categoriesQuery } from "#modules/listings/categories/queries.ts";
import { ListingDetails } from "./ListingDetails.tsx";
import { isNotFound, listingQuery } from "./queries.ts";

export function ListingSection({ id }: { id: string }) {
  const { t } = useTranslation("listings");
  const { data: listing, error } = useQuery(listingQuery(id));
  const { data: categories } = useQuery(categoriesQuery);

  if (isNotFound(error)) {
    return (
      <div data-testid="listing-not-found" className="flex flex-col gap-4">
        <h1 className="text-2xl font-semibold">
          {t("listing.notFound.title")}
        </h1>
        <Link to="/" className="underline">
          {t("listing.notFound.homeLink")}
        </Link>
      </div>
    );
  }
  if (error) {
    return (
      <p role="alert" data-testid="listing-error">
        {t("listing.loadFailed")}
      </p>
    );
  }
  if (!listing) return null;

  const names: Record<string, string | undefined> = t("categories.names", {
    returnObjects: true,
  });
  const slug = categories?.find(
    (category) => category.id === listing.categoryId,
  )?.slug;

  return (
    <ListingDetails
      listing={listing}
      categoryName={slug === undefined ? undefined : names[slug]}
    />
  );
}
