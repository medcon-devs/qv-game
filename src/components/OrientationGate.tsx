// // src/components/OrientationGate.tsx
// import { useEffect, useState } from "react";

// function isPortraitNow() {
//   const so = (screen as any).orientation;
//   if (so?.type) return so.type.startsWith("portrait");
//   return window.matchMedia("(orientation: portrait)").matches;
// }

// export default function OrientationGate({ children }: { children: React.ReactNode }) {
//   const [mounted, setMounted] = useState(false);
//   const [portrait, setPortrait] = useState(false);

//   // Ensure first render matches SSR (no overlay), then enable logic
//   useEffect(() => {
//     setMounted(true);
//     const update = () => setPortrait(isPortraitNow());
//     update();

//     const so = (screen as any).orientation;
//     if (so?.addEventListener) {
//       so.addEventListener("change", update);
//       return () => so.removeEventListener("change", update);
//     } else {
//       const mm = window.matchMedia("(orientation: portrait)");
//       const handler = () => update();
//       mm.addEventListener?.("change", handler as any);
//       return () => mm.removeEventListener?.("change", handler as any);
//     }
//   }, []);

//   // Try locking only after first user gesture (optional)
//   useEffect(() => {
//     if (!mounted) return;
//     const handler = async () => {
//       try {
//         if (document.fullscreenElement == null) {
//           await document.documentElement.requestFullscreen?.();
//         }
//         await (screen as any).orientation?.lock?.("landscape");
//       } catch {}
//     };
//     window.addEventListener("click", handler, { once: true });
//     window.addEventListener("touchstart", handler, { once: true });
//     return () => {
//       window.removeEventListener("click", handler);
//       window.removeEventListener("touchstart", handler);
//     };
//   }, [mounted]);

//   return (
//     <>
//       <div className="app-root" style={{ width: "100%", height: "100%" }}>
//         {children}
//       </div>

//       {/* Only show overlay after mount to avoid hydration mismatch */}
//       {mounted && portrait && (
//         <div
//           style={{
//             position: "fixed",
//             inset: 0,
//             background: "rgba(0,0,0,0.9)",
//             color: "#fff",
//             display: "grid",
//             placeItems: "center",
//             zIndex: 9999,
//             textAlign: "center",
//             padding: 24,
//           }}
//         >
//           <div style={{ maxWidth: 420 }}>
//             <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 12 }}>
//               Please rotate your device
//             </div>
//             <div style={{ opacity: 0.8 }}>
//               This game is designed for landscape. Turn your phone sideways.
//             </div>
//           </div>
//         </div>
//       )}
//     </>
//   );
// }


// src/components/OrientationGate.tsx
import React, { useEffect, useState } from "react";

function isPortraitNow() {
  const so = (screen as any).orientation;
  if (so?.type) return so.type.startsWith("portrait");
  return window.matchMedia("(orientation: portrait)").matches;
}

export default function OrientationGate({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const [portrait, setPortrait] = useState(false);

  // dynamic vh fallback for browsers that don't support 100dvh
  const [vhPx, setVhPx] = useState<number | null>(null);
  const supportsDvh =
    typeof CSS !== "undefined" && typeof (CSS as any).supports === "function"
      ? (CSS as any).supports("height", "100dvh")
      : false;

  useEffect(() => {
    setMounted(true);

    const updateOrient = () => setPortrait(isPortraitNow());
    updateOrient();

    const so = (screen as any).orientation;
    if (so?.addEventListener) {
      so.addEventListener("change", updateOrient);
    } else {
      const mm = window.matchMedia("(orientation: portrait)");
      const handler = () => updateOrient();
      mm.addEventListener?.("change", handler as any);
    }

    // Cleanup
    return () => {
      if (so?.removeEventListener) so.removeEventListener("change", updateOrient);
      else {
        const mm = window.matchMedia("(orientation: portrait)");
        mm.removeEventListener?.("change", updateOrient as any);
      }
    };
  }, []);

  // Measure viewport height for older Safari (and as a robust fallback)
  useEffect(() => {
    if (!mounted) return;
    const updateVh = () => {
      const h = window.visualViewport?.height ?? window.innerHeight;
      setVhPx(h);
      // also expose a CSS variable if you ever want to use calc(var(--vh) * 100)
      document.documentElement.style.setProperty("--vh", `${h * 0.01}px`);
    };
    updateVh();

    // listeners that actually fire on mobile UI changes
    window.visualViewport?.addEventListener("resize", updateVh);
    window.addEventListener("resize", updateVh);
    window.addEventListener("orientationchange", updateVh);

    return () => {
      window.visualViewport?.removeEventListener("resize", updateVh);
      window.removeEventListener("resize", updateVh);
      window.removeEventListener("orientationchange", updateVh);
    };
  }, [mounted]);

  // Keep your existing optional lock-on-first-gesture
  useEffect(() => {
    if (!mounted) return;
    const handler = async () => {
      try {
        if (document.fullscreenElement == null) {
          await document.documentElement.requestFullscreen?.();
        }
        await (screen as any).orientation?.lock?.("landscape");
      } catch {}
    };
    window.addEventListener("click", handler, { once: true });
    window.addEventListener("touchstart", handler, { once: true });
    return () => {
      window.removeEventListener("click", handler);
      window.removeEventListener("touchstart", handler);
    };
  }, [mounted]);

  // Use 100dvh when available; otherwise the measured px height; final fallback 100vh
  const rootHeight = supportsDvh ? "100dvh" : vhPx ? `${vhPx}px` : "100vh";

  return (
    <>
    {/* <main className="safe-area"> */}
      <div
        className="app-root"
        style={{
          margin:"auto",
          width: "100vw",
          // maxWidth:"200vh",
          height: "100%",
          minHeight: "400px",
          // keep content off the notch/home bar
          paddingTop: "env(safe-area-inset-top)",
          paddingBottom: "env(safe-area-inset-bottom)",
        }}
      >
        {children}
      </div>

      {/* Only show overlay after mount to avoid hydration mismatch */}
      {mounted && portrait && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.9)",
            color: "#fff",
            display: "grid",
            placeItems: "center",
            zIndex: 9999,
            textAlign: "center",
            padding: 24,
          }}
        >
          <div style={{ maxWidth: 420 }}>
            <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 12 }}>
              Please rotate your device
            </div>
            <div style={{ opacity: 0.8 }}>
              This game is designed for landscape. Turn your phone sideways.
            </div>
          </div>
        </div>
      )}
      {/* </main> */}
    </>
  );
}
