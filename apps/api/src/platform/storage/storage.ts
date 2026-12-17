import {
  BucketAlreadyOwnedByYou,
  CreateBucketCommand,
  DeleteObjectsCommand,
  GetObjectCommand,
  NoSuchKey,
  PutObjectCommand,
  S3Client,
  paginateListObjectsV2,
} from "@aws-sdk/client-s3";
import type { StorageConfig } from "./config.ts";

export interface Storage {
  ensureBucket(): Promise<void>;
  put(key: string, bytes: Uint8Array): Promise<void>;
  get(key: string): Promise<Uint8Array | null>;
  deletePrefix(prefix: string): Promise<void>;
}

const bucket = "files";

export function createStorage({
  endpoint,
  accessKey,
  secretKey,
}: StorageConfig): Storage {
  const client = new S3Client({
    endpoint,
    forcePathStyle: true,
    // The SDK has no default region; this is Versity's
    region: "us-east-1",
    credentials: { accessKeyId: accessKey, secretAccessKey: secretKey },
  });

  return {
    async ensureBucket() {
      try {
        await client.send(new CreateBucketCommand({ Bucket: bucket }));
      } catch (error) {
        if (!(error instanceof BucketAlreadyOwnedByYou)) throw error;
      }
    },
    async put(key, bytes) {
      await client.send(
        new PutObjectCommand({ Bucket: bucket, Key: key, Body: bytes }),
      );
    },
    async get(key) {
      try {
        const { Body } = await client.send(
          new GetObjectCommand({ Bucket: bucket, Key: key }),
        );
        return Body ? await Body.transformToByteArray() : null;
      } catch (error) {
        if (error instanceof NoSuchKey) return null;
        throw error;
      }
    },
    async deletePrefix(prefix) {
      const pages = paginateListObjectsV2(
        { client },
        { Bucket: bucket, Prefix: prefix },
      );
      for await (const page of pages) {
        const objects = (page.Contents ?? []).flatMap(({ Key }) =>
          Key ? [{ Key }] : [],
        );
        if (objects.length === 0) continue;
        const { Errors } = await client.send(
          new DeleteObjectsCommand({
            Bucket: bucket,
            Delete: { Objects: objects, Quiet: true },
          }),
        );
        if (Errors?.length) {
          throw new Error(
            `Couldn't delete ${String(Errors.length)} files under ${prefix}`,
          );
        }
      }
    },
  };
}
