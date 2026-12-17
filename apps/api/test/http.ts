import type { RequestListener } from "node:http";
import { serve } from "#platform/http/serve.ts";

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  path: string;
  body?: unknown;
  rawBody?: string | Uint8Array<ArrayBuffer>;
  headers?: Record<string, string>;
};

export async function request(
  app: RequestListener,
  options: RequestOptions,
): Promise<{ status: number; body: unknown }> {
  const { status, body } = await requestWithHeaders(app, options);
  return { status, body };
}

export async function requestWithHeaders(
  app: RequestListener,
  { method = "GET", path, body, rawBody, headers = {} }: RequestOptions,
): Promise<{ status: number; headers: Headers; body: unknown }> {
  const { port, shutdown } = await serve(app, { port: 0, onClose: () => {} });
  try {
    const hasBody = body !== undefined || rawBody !== undefined;
    const res = await fetch(`http://localhost:${String(port)}${path}`, {
      method,
      redirect: "manual",
      headers: hasBody
        ? { "content-type": "application/json", ...headers }
        : headers,
      ...(hasBody ? { body: rawBody ?? JSON.stringify(body) } : {}),
    });
    const isJson = res.headers.get("content-type")?.includes("json");
    const responseText = await res.text();
    return {
      status: res.status,
      headers: res.headers,
      body:
        isJson && responseText
          ? (JSON.parse(responseText) as unknown)
          : responseText,
    };
  } finally {
    await shutdown();
  }
}
