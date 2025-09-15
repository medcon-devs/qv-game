// src/game/useDragPreview.ts
import { useEffect, useRef } from 'react';

function preload(url: string, cache: Map<string, HTMLImageElement>) {
  if (cache.has(url)) return cache.get(url)!;
  const img = new Image();
  img.src = url;
  cache.set(url, img);
  return img;
}

export function useDragPreview(imageUrls: string[]) {
  const cacheRef = useRef<Map<string, HTMLImageElement>>(new Map());

  useEffect(() => {
    imageUrls.forEach((u) => preload(u, cacheRef.current));
  }, [imageUrls]);

  /**
   * Creates a temporary offscreen <img>, sized to rect * scale,
   * uses it as drag image synchronously, then removes it.
   */
  const setPreviewFromRect = (
    e: React.DragEvent,
    url: string,
    rect: DOMRect,
    scale = 1
  ) => {
    const w = Math.max(24, Math.round(rect.width * scale));
    const h = Math.max(24, Math.round(rect.height * scale));

    const ghost = document.createElement('img');
    ghost.src = url;
    ghost.style.width = `${w}px`;
    ghost.style.height = `${h}px`;
    ghost.style.position = 'fixed';
    ghost.style.left = '-10000px';
    ghost.style.top = '-10000px';
    ghost.style.pointerEvents = 'none';
    ghost.style.opacity = '0';
    document.body.appendChild(ghost);

    const apply = () => {
      try {
        e.dataTransfer.setDragImage(ghost, Math.round(w / 2), Math.round(h / 2));
      } finally {
        // remove on next frame to ensure UA consumed the node
        requestAnimationFrame(() => {
          if (ghost.parentNode) ghost.parentNode.removeChild(ghost);
        });
      }
    };

    // If already cached/loaded, apply immediately
    const cached = cacheRef.current.get(url);
    if (cached && cached.complete) {
      apply();
    } else {
      // Best-effort immediate apply; if image not yet decoded,
      // browsers still use the node's CSS size for the ghost.
      apply();
    }
  };

  return { setPreviewFromRect };
}
