import { crc32, deflateSync } from "node:zlib";
import sharp from "sharp";

export async function testImage({
  width = 300,
  height = 200,
  format = "jpeg",
  orientation,
  gps = false,
}: {
  width?: number;
  height?: number;
  format?: "jpeg" | "png" | "webp" | "gif";
  orientation?: number;
  gps?: boolean;
} = {}): Promise<Uint8Array<ArrayBuffer>> {
  let image = sharp({
    create: { width, height, channels: 3, background: "#c33" },
  }).toFormat(format);
  if (orientation) image = image.withMetadata({ orientation });
  if (gps) {
    image = image.withExif({
      IFD3: { GPSLatitudeRef: "N", GPSLatitude: "51/1 30/1 3230/100" },
    });
  }
  return new Uint8Array(await image.toBuffer());
}

// sharp can't write HEIC
export function heicHeader(): Uint8Array<ArrayBuffer> {
  const size = Buffer.alloc(4);
  size.writeUInt32BE(24);
  return new Uint8Array(
    Buffer.concat([
      size,
      Buffer.from("ftypheic"),
      Buffer.alloc(4),
      Buffer.from("mif1heic"),
    ]),
  );
}

// A real one needs about 300 MB of memory
export function hugePng(): Uint8Array<ArrayBuffer> {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(10_001, 0);
  header.writeUInt32BE(10_000, 4);
  header.writeUInt8(8, 8);
  header.writeUInt8(2, 9);
  return new Uint8Array(
    Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      chunk("IHDR", header),
      chunk("IDAT", deflateSync(Buffer.from([0]))),
      chunk("IEND", Buffer.alloc(0)),
    ]),
  );
}

function chunk(type: string, data: Buffer): Buffer {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const typeAndData = Buffer.concat([Buffer.from(type), data]);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(typeAndData));
  return Buffer.concat([length, typeAndData, checksum]);
}
