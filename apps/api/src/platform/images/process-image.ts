import sharp, { type FormatEnum } from "sharp";
import { HttpError } from "#platform/http/errors.ts";

const formats: ReadonlySet<keyof FormatEnum> = new Set(["jpeg", "png", "webp"]);
const maxPixels = 50_000_000;
const maxSide = 2048;

// Several images decoded at once can run the api out of memory
export const processImage = queued(reencode);

async function reencode(input: Uint8Array): Promise<Uint8Array> {
  const { format, width, height } = await readHeader(input);
  if (!formats.has(format)) throw unsupported();
  if (width * height > maxPixels) throw new HttpError(413, "payload_too_large");

  try {
    const output = await sharp(input, { limitInputPixels: maxPixels })
      .autoOrient()
      .resize(maxSide, maxSide, { fit: "inside", withoutEnlargement: true })
      .webp()
      .toBuffer();
    return new Uint8Array(output);
  } catch (error) {
    throw new HttpError(415, "unsupported_image_type", { cause: error });
  }
}

async function readHeader(input: Uint8Array) {
  try {
    return await sharp(input).metadata();
  } catch {
    throw unsupported();
  }
}

function queued<T, R>(run: (input: T) => Promise<R>): (input: T) => Promise<R> {
  let queue: Promise<unknown> = Promise.resolve();
  return (input) => {
    const result = queue.then(() => run(input));
    queue = result.catch(() => undefined);
    return result;
  };
}

function unsupported() {
  return new HttpError(415, "unsupported_image_type");
}
