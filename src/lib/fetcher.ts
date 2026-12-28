export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export async function api<T = unknown>(
  url: string,
  init?: { method?: string; body?: unknown; signal?: AbortSignal },
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method: init?.method ?? "GET",
      signal: init?.signal,
      ...(init?.body instanceof FormData
        ? { body: init.body }
        : init?.body !== undefined && {
            body: JSON.stringify(init.body),
            headers: { "Content-Type": "application/json" },
          }),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError("İnternet bağlantısını yoxlayın.", 0);
  }
  const json = (await res.json().catch(() => null)) as (T & { error?: string }) | null;
  if (!res.ok) throw new ApiError(json?.error ?? "Sorğu alınmadı. Yenidən cəhd edin.", res.status);
  return json as T;
}

export const errorText = (e: unknown) => (e instanceof ApiError ? e.message : "Gözlənilməz xəta baş verdi.");
