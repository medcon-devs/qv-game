export async function preloadImages(
    urls: string[],
    {
      concurrency = 10,
      onProgress,
      crossOrigin = "anonymous",
      timeoutMs = 20000,
    }: {
      concurrency?: number;
      onProgress?: (loaded: number, total: number, url: string) => void;
      crossOrigin?: "anonymous" | "use-credentials";
      timeoutMs?: number;
    } = {}
  ) {
    const total = urls.length;
    let loaded = 0;
    let idx = 0;
    const errors: string[] = [];
  
    const loadOne = (url: string) =>
      new Promise<void>((resolve, reject) => {
        const img = new Image();
        let to: any = setTimeout(() => reject(new Error("timeout")), timeoutMs);
        img.crossOrigin = crossOrigin;
        img.onload = () => {
          const anyImg = img as any;
          if (typeof anyImg.decode === "function") {
            anyImg.decode().catch(() => {}).finally(() => {
              clearTimeout(to); resolve();
            });
          } else {
            clearTimeout(to); resolve();
          }
        };
        img.onerror = () => { clearTimeout(to); reject(new Error("load error")); };
        img.src = url;
      });
  
    async function worker() {
      while (idx < total) {
        const i = idx++;
        const u = urls[i];
        try { await loadOne(u); }
        catch { errors.push(u); }
        finally { loaded++; onProgress?.(loaded, total, u); }
      }
    }
  
    await Promise.all(Array.from({ length: Math.min(concurrency, total) }, worker));
    return { ok: errors.length === 0, errors, total, loaded };
  }
  