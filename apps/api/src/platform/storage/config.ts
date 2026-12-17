export interface StorageConfig {
  endpoint: string;
  accessKey: string;
  secretKey: string;
}

export function storageConfigFromEnv(
  env: Record<string, string | undefined>,
): StorageConfig {
  const accessKey = env["STORAGE_ACCESS_KEY"];
  const secretKey = env["STORAGE_SECRET_KEY"];
  if (!accessKey || !secretKey) {
    const missing = Object.entries({
      STORAGE_ACCESS_KEY: accessKey,
      STORAGE_SECRET_KEY: secretKey,
    })
      .filter(([, value]) => !value)
      .map(([name]) => name);
    throw new Error(
      `Not set: ${missing.join(", ")}. Locally: run scripts/setup.sh, it adds them to .env.`,
    );
  }
  const host = env["STORAGE_HOST"] || "localhost";
  const port = env["STORAGE_PORT"] || "7070";
  return { endpoint: `http://${host}:${port}`, accessKey, secretKey };
}
