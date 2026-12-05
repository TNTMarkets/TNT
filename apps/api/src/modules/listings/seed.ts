import type { Db } from "#platform/db/db.ts";
import { categories } from "./categories/schema.ts";
import { listings } from "./listing/schema.ts";

const demoListings = [
  {
    seller: 0,
    category: "electronics",
    title: "Noise cancelling wireless headphones",
    description:
      "Used for a year, ear pads replaced in March. Charging cable included.",
    priceCents: 4500,
    location: "Kyiv",
  },
  {
    seller: 0,
    category: "home-furniture",
    title: "Oak dining table for six",
    description:
      "Solid oak, a few light scratches on top. Pickup only, third floor, no lift.",
    priceCents: 18000,
    location: "Kyiv",
  },
  {
    seller: 0,
    category: "free-stuff",
    title: "20 moving boxes",
    description: "Sturdy, used once. Take all or some.",
    priceCents: 0,
    location: "Kyiv",
  },
  {
    seller: 1,
    category: "sports-outdoor",
    title: "Road bike 54 cm",
    description:
      "Aluminium frame, 2x11 gears. New tyres and chain this spring.",
    priceCents: 42000,
    location: "Tokyo",
  },
  {
    seller: 1,
    category: "books-hobbies",
    title: "Five board games",
    description: "Strategy and party games, played a few times each.",
    priceCents: 6000,
    location: "Tokyo",
  },
  {
    seller: 1,
    category: "electronics",
    title: "Mirrorless camera with 35 mm lens",
    description: "About 8,000 shutter clicks. Box, battery and strap included.",
    priceCents: 55000,
    location: "Tokyo",
  },
  {
    seller: 2,
    category: "clothing",
    title: "Wool winter coat size M",
    description: "Dark green, worn two winters, dry-cleaned.",
    priceCents: 7000,
    location: "London",
  },
  {
    seller: 2,
    category: "kids",
    title: "Foldable baby stroller",
    description: "From birth to 4 years. Rain cover included.",
    priceCents: 9000,
    location: "London",
  },
  {
    seller: 3,
    category: "vehicles",
    title: "50 cc city scooter",
    description: "2019, 8,400 km, serviced in October. Two helmets included.",
    priceCents: 65000,
    location: "Lviv",
  },
  {
    seller: 3,
    category: "books-hobbies",
    title: "Acoustic guitar with soft case",
    description: "Full size, new strings. Small dent on the back.",
    priceCents: 8000,
    location: "Lviv",
  },
];

export async function seedListings(db: Db, sellerIds: string[]): Promise<void> {
  const rows = await db.select().from(categories);
  const categoryIds = new Map(
    rows.map((category) => [category.slug, category.id]),
  );
  await db.insert(listings).values(
    demoListings.map(({ seller, category, ...listing }) => {
      const sellerId = sellerIds[seller];
      const categoryId = categoryIds.get(category);
      if (!sellerId || !categoryId) {
        throw new Error(
          `demo listing "${listing.title}" has no seller or category`,
        );
      }
      return { ...listing, sellerId, categoryId };
    }),
  );
}
