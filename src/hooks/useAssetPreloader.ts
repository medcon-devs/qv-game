import { useEffect, useState } from "react";
import { preloadImages } from "@/lib/preloadImages";

export function useAssetPreloader(urls: string[]) {
  const [percent, setPercent] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!urls.length) return;
    let cancelled = false;
    (async () => {
      await preloadImages(urls, {
        concurrency: 8,
        onProgress: (loaded, total) => {
          if (!cancelled) setPercent(Math.round((loaded / total) * 100));
        },
      });
      if (!cancelled) setDone(true);
    })();
    return () => { cancelled = true; };
  }, [urls]);

  return { percent, done };
}
