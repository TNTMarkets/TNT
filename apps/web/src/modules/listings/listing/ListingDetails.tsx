import { Link } from "@tanstack/react-router";
import { useId } from "react";
import { useTranslation } from "react-i18next";
import type { Listing } from "@tnt/api-schemas/listings";
import { formatPrice } from "./format-price.ts";

export function ListingDetails({
  listing,
  categoryName,
}: {
  listing: Listing;
  categoryName: string | undefined;
}) {
  const { t, i18n } = useTranslation("listings");
  const descriptionId = useId();
  const posted = new Intl.DateTimeFormat(i18n.language, {
    dateStyle: "medium",
  }).format(new Date(listing.createdAt));

  return (
    <article data-testid="listing" className="flex flex-col gap-6">
      <nav aria-label={t("listing.breadcrumbs")}>
        <ol className="flex flex-wrap gap-2 text-sm text-neutral-600 [&>li+li]:before:mr-2 [&>li+li]:before:content-['›'_/_'']">
          <li>
            <Link to="/" className="underline">
              {t("listing.home")}
            </Link>
          </li>
          {categoryName && <li>{categoryName}</li>}
          <li aria-current="page" className="text-neutral-900">
            {listing.title}
          </li>
        </ol>
      </nav>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <header className="flex flex-col gap-3 rounded-2xl bg-neutral-100 p-6 lg:order-2">
          {categoryName && (
            <p className="self-start rounded-full bg-white px-3 py-1 text-sm">
              {categoryName}
            </p>
          )}
          <h1 className="text-2xl font-semibold">{listing.title}</h1>
          <p className="text-2xl font-bold">
            {formatPrice(listing.priceCents, i18n.language)}
          </p>
          <dl className="flex flex-col gap-1 text-sm text-neutral-600">
            <div>
              <dt className="sr-only">{t("listing.location")}</dt>
              <dd>{listing.location}</dd>
            </div>
            <div>
              <dt className="inline after:content-['_']">
                {t("listing.posted")}
              </dt>
              <dd className="inline">
                <time dateTime={listing.createdAt}>{posted}</time>
              </dd>
            </div>
          </dl>
        </header>

        <section
          aria-labelledby={descriptionId}
          className="flex flex-col gap-3 rounded-2xl bg-neutral-100 p-6 lg:order-1">
          <h2 id={descriptionId} className="text-lg font-semibold">
            {t("listing.description")}
          </h2>
          <p className="whitespace-pre-line">{listing.description}</p>
        </section>
      </div>
    </article>
  );
}
