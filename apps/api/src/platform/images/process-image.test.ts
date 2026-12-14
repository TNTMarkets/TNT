import sharp from "sharp";
import { expect, test } from "vitest";
import { heicHeader, hugePng, testImage } from "#test/images.ts";
import { processImage } from "./process-image.ts";

test("re-encodes to WebP of at most 2048 px, without metadata", async () => {
  const input = await testImage({ width: 4000, height: 3000, gps: true });

  const metadata = await sharp(await processImage(input)).metadata();

  expect(metadata).toMatchObject({ format: "webp", width: 2048, height: 1536 });
  expect(metadata.exif).toBeUndefined();
});

test("doesn't enlarge a small image", async () => {
  const input = await testImage({ width: 800, height: 600 });

  const metadata = await sharp(await processImage(input)).metadata();

  expect(metadata).toMatchObject({ format: "webp", width: 800, height: 600 });
});

test("turns the image the way its EXIF orientation says", async () => {
  const input = await testImage({ width: 300, height: 200, orientation: 6 });

  const metadata = await sharp(await processImage(input)).metadata();

  expect(metadata).toMatchObject({ width: 200, height: 300 });
});

test.for(["png", "webp"] as const)("accepts %s", async (format) => {
  const input = await testImage({ width: 4000, height: 3000, format });

  const metadata = await sharp(await processImage(input)).metadata();

  expect(metadata).toMatchObject({ format: "webp", width: 2048, height: 1536 });
});

test.for([
  {
    name: "text",
    input: () => Promise.resolve(new TextEncoder().encode("hello")),
  },
  { name: "GIF", input: () => testImage({ format: "gif" }) },
  { name: "HEIC", input: () => Promise.resolve(heicHeader()) },
  {
    name: "truncated JPEG",
    input: async () => {
      const jpeg = await testImage();
      return jpeg.slice(0, jpeg.length / 2);
    },
  },
  { name: "empty", input: () => Promise.resolve(new Uint8Array()) },
])("rejects $name with 415 unsupported_image_type", async ({ input }) => {
  await expect(processImage(await input())).rejects.toMatchObject({
    status: 415,
    code: "unsupported_image_type",
  });
});

test("rejects an image over 100 million pixels with 413 payload_too_large", async () => {
  await expect(processImage(hugePng())).rejects.toMatchObject({
    status: 413,
    code: "payload_too_large",
  });
});
