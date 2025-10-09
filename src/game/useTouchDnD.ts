// import { useRef } from "react";
// import type { ItemInstance, SlotKey } from "./constants";

// const preventSelect = (e: Event) => e.preventDefault();

// type Opts = {
//   enabled: boolean;
//   item: ItemInstance | null;
//   onDropToSlot: (slot: SlotKey, item: ItemInstance) => void;
//   onReturnHome: (item: ItemInstance) => void;
// };

// export function useTouchDnD({ enabled, item, onDropToSlot, onReturnHome }: Opts) {
//   const draggingRef = useRef<{ item: ItemInstance; ghost: HTMLImageElement } | null>(null);
//   const rafRef = useRef<number | null>(null);

//   const createGhost = (src: string) => {
//     const el = document.createElement("img");
//     el.src = src;
//     Object.assign(el.style, {
//       position: "fixed",
//       left: "0px",
//       top: "0px",
//       width: "11vw",
//       height: "19vh",
//       objectFit: "contain",
//       pointerEvents: "none",
//       zIndex: "9999",
//       transform: "translate(-9999px, -9999px)",
//       filter: "drop-shadow(0 8px 16px rgba(0,0,0,.25))",
//     } as CSSStyleDeclaration);
//     document.body.appendChild(el);
//     return el;
//   };

//   const start = (e: React.PointerEvent) => {
//     if (!enabled || !item) return;
//     if (e.pointerType === "mouse") return; // mouse keeps native DnD
//     e.preventDefault();
//     (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
//     document.addEventListener("selectstart", preventSelect, { passive: false });

//     const ghost = createGhost(item.img);
//     draggingRef.current = { item, ghost };
//     move(e); // position immediately
//   };

//   const move = (e: React.PointerEvent) => {
//     const d = draggingRef.current;
//     if (!d) return;
//     e.preventDefault();
//     if (rafRef.current) cancelAnimationFrame(rafRef.current);
//     rafRef.current = requestAnimationFrame(() => {
//       d.ghost.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
//     });
//   };

//   const end = (e: React.PointerEvent) => {
//     const d = draggingRef.current;
//     if (!d) return;
//     e.preventDefault();
//     (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
//     document.removeEventListener("selectstart", preventSelect);

//     const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
//     const dz = el?.closest?.("[data-drop-zone]") as HTMLElement | null;

//     if (dz) {
//       const slot = (dz.dataset.slot as SlotKey) || "slot1";
//       onDropToSlot(slot, d.item);
//     } else {
//       onReturnHome(d.item);
//     }
//     d.ghost.remove();
//     draggingRef.current = null; 
//   };

//   return {
//     onPointerDown: start,
//     onPointerMove: move,
//     onPointerUp: end,
//     onPointerCancel: end,
//   };
// }

// src/game/useTouchDnD.ts
import { useRef } from "react";
import type { ItemInstance, SlotKey } from "./constants";

type Opts = {
  enabled: boolean;
  item: ItemInstance | null;
  onDropToSlot: (slot: SlotKey, item: ItemInstance) => void;
  onReturnHome: (item: ItemInstance) => void;
};

export function useTouchDnD({ enabled, item, onDropToSlot, onReturnHome }: Opts) {
  const activeId = useRef<number | null>(null);
  const ghostRef = useRef<HTMLImageElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const preventSelect = (e: Event) => e.preventDefault();

  const createGhost = (src: string, w: number, h: number) => {
    const el = document.createElement("img");
    el.src = src;
    Object.assign(el.style, {
      position: "fixed",
      left: "0px",
      top: "0px",
      width: `${w}px`,
      height: `${h}px`,
      objectFit: "contain",
      pointerEvents: "none",
      zIndex: "9999",
      transform: "translate(-9999px, -9999px)",
      filter: "drop-shadow(0 8px 16px rgba(0,0,0,.25))",
    } as CSSStyleDeclaration);
    document.body.appendChild(el);
    return el;
  };

  const start = (e: React.PointerEvent<HTMLElement>) => {
    if (!enabled || !item) return;
    if (e.pointerType === "mouse") return; // keep native DnD on desktop
    if (activeId.current !== null) return; // ignore additional touches

    e.preventDefault();
    activeId.current = e.pointerId;

    const target = e.currentTarget as HTMLElement;
    target.setPointerCapture?.(e.pointerId);
    document.addEventListener("selectstart", preventSelect, { passive: false });

    const rect = target.getBoundingClientRect();
    ghostRef.current = createGhost(item.img, rect.width, rect.height);

    move(e); // position ghost immediately
  };

  const move = (e: React.PointerEvent<HTMLElement>) => {
    if (activeId.current !== e.pointerId) return;
    const ghost = ghostRef.current;
    if (!ghost) return;
    e.preventDefault();

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      ghost.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
    });
  };

  const end = (e: React.PointerEvent<HTMLElement>) => {
    if (activeId.current !== e.pointerId) return;

    const ghost = ghostRef.current;
    ghostRef.current = null;
    activeId.current = null;

    e.preventDefault();
    (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
    document.removeEventListener("selectstart", preventSelect);
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (ghost) ghost.remove();

    if (!item) return;

    const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
    const dz = el?.closest?.("[data-drop-zone]") as HTMLElement | null;

    const slotAttr = dz?.dataset?.slot as SlotKey | undefined;
    if (slotAttr) {
      onDropToSlot(slotAttr, item);
    } else {
      onReturnHome(item);
    }
  };

  return {
    onPointerDown: start,
    onPointerMove: move,
    onPointerUp: end,
    onPointerCancel: end,
  };
}
