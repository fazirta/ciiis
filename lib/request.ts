import type { UploadTarget } from "./server/store";

export class RequestError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

const RETRY_DELAYS = [700, 2500];
export const isTemporary = (e: unknown) => e instanceof RequestError && (e.status === 0 || e.status >= 500);

export async function withRetry<T>(run: () => Promise<T>): Promise<T> {
  for (const delay of RETRY_DELAYS) {
    try {
      return await run();
    } catch (e) {
      if (!isTemporary(e)) throw e;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  return run();
}

export async function request<T>(
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
  url: string,
  { body, headers }: { body?: unknown; headers?: Record<string, string> } = {},
): Promise<T> {
  let r: Response;
  try {
    r = await fetch(url, {
      method,
      headers: { ...(body === undefined ? {} : { "content-type": "application/json" }), ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new RequestError(0, "Koneksi internet terputus. Coba lagi.");
  }
  const response = (await r.json().catch(() => null)) as (T & { message?: string }) | null;
  if (!r.ok || !response)
    throw new RequestError(r.status, response?.message ?? "Server lagi bermasalah. Coba lagi nanti ya.");
  return response;
}

const send = (target: UploadTarget, blob: Blob, progress?: (n: number) => void) =>
  new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", target.url);
    for (const [k, v] of Object.entries(target.headers)) xhr.setRequestHeader(k, v);
    xhr.upload.onprogress = (e) => e.lengthComputable && progress?.(e.loaded / e.total);
    xhr.onload = () =>
      xhr.status < 300 ? resolve() : reject(new RequestError(xhr.status, "Foto gagal dikirim. Coba lagi."));
    xhr.onerror = () => reject(new RequestError(0, "Koneksi terputus pas kirim foto. Coba lagi."));
    xhr.send(blob);
  });
export const upload = (...args: Parameters<typeof send>) => withRetry(() => send(...args));

export const download = (url: string) =>
  withRetry(async () => {
    const r = await fetch(url, { cache: "no-store" }).catch(() => null);
    const blob = r?.ok && (await r.blob().catch(() => null));
    if (!blob) throw new RequestError(r?.ok ? 0 : (r?.status ?? 0), "Foto gagal dimuat. Coba lagi.");
    return blob;
  });

export const errorCode = (e: unknown) =>
  e instanceof RequestError
    ? `request ${e.status}`
    : e instanceof Error
      ? `${e.name}: ${e.message}`.slice(0, 120)
      : "unknown";

export const errorMessage = (e: unknown) =>
  e instanceof RequestError ? e.message : "Ada yang error. Coba lagi ya.";
