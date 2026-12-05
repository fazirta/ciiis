export const tunggu = (ms: number, sinyal?: AbortSignal) =>
  new Promise<void>((oke, gagal) => {
    if (sinyal?.aborted) return gagal(new DOMException("Dibatalkan", "AbortError"));
    const henti = () => {
      clearTimeout(t);
      gagal(new DOMException("Dibatalkan", "AbortError"));
    };
    const t = setTimeout(() => {
      sinyal?.removeEventListener("abort", henti);
      oke();
    }, ms);
    sinyal?.addEventListener("abort", henti, { once: true });
  });
