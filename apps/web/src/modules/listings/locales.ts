import categoriesEn from "./categories/locales/en.json" with { type: "json" };
import categoriesJa from "./categories/locales/ja.json" with { type: "json" };
import categoriesUk from "./categories/locales/uk.json" with { type: "json" };
import listingEn from "./listing/locales/en.json" with { type: "json" };
import listingJa from "./listing/locales/ja.json" with { type: "json" };
import listingUk from "./listing/locales/uk.json" with { type: "json" };

export const listingsLocales = {
  en: { categories: categoriesEn, listing: listingEn },
  uk: { categories: categoriesUk, listing: listingUk },
  ja: { categories: categoriesJa, listing: listingJa },
};
