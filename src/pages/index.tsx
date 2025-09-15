import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import OrientationGate from "@/components/OrientationGate";
import { preloadImages } from "@/lib/preloadImages";
import { GAME_ASSETS } from "@/lib/assets";
import { appColor } from "@/Constant/colors";
import { motion, useSpring, useReducedMotion, useTransform } from "framer-motion";

export default function Boot() {
  const router = useRouter();
  const urls = useMemo(
    () => Array.from(new Set(GAME_ASSETS.map((a) => a.url))),
    []
  );
  const [pct, setPct] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  // Smooth out the progress bar width
  const progress = useSpring(0, { stiffness: 220, damping: 28, mass: 0.6 });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await preloadImages(urls, {
        concurrency: 10,
        crossOrigin: "anonymous",
        onProgress: (loaded, total) => {
          if (!cancelled) setPct(Math.round((loaded / total) * 100));
        },
      });
      if (!cancelled) router.replace("/login");
    })();
    return () => {
      cancelled = true;
    };
  }, [urls, router]);

  useEffect(() => {
    progress.set(pct);
  }, [pct, progress]);
  const progressWidth = useTransform(progress, (v) => `${v}%`);
  const sparkLeft = useTransform(progress, (v) => `calc(${v}% - 8px)`);
  return (
    <OrientationGate>
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100vh", // dynamic vh for mobile
          overflow: "hidden",
          background:
            "radial-gradient(1200px 800px at 75% -10%, rgba(255,255,255,.45), transparent), radial-gradient(1200px 800px at 20% 110%, rgba(255,255,255,.35), transparent), linear-gradient(180deg, #ffffff 0%, #f6f7fb 100%)",
        }}
      >
        {/* Soft animated blobs (super subtle) */}
        {!prefersReducedMotion && (
          <>
            <motion.div
              aria-hidden
              initial={{ x: "-15%", y: "-10%" }}
              animate={{ x: ["-15%", "-12%", "-15%"], y: ["-10%", "-6%", "-10%"] }}
              transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "40vw",
                height: "40vw",
                borderRadius: "50%",
                filter: "blur(40px)",
                background: `radial-gradient(closest-side, ${appColor.mainColor}33, transparent)`,
                pointerEvents: "none",
              }}
            />
            <motion.div
              aria-hidden
              initial={{ x: "55%", y: "60%" }}
              animate={{ x: ["55%", "58%", "55%"], y: ["60%", "64%", "60%"] }}
              transition={{ duration: 11, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
              style={{
                position: "absolute",
                bottom: 0,
                right: 0,
                width: "38vw",
                height: "38vw",
                borderRadius: "50%",
                filter: "blur(42px)",
                background: "radial-gradient(closest-side, rgba(0,0,0,0.08), transparent)",
                pointerEvents: "none",
              }}
            />
          </>
        )}

        {/* Center content */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeItems: "center",
            padding: "24px",
          }}
        >
          <div
            style={{
              width: "min(86vw, 480px)",
              borderRadius: 24,
              padding: "28px 24px",
              background: "rgba(255,255,255,0.7)",
              boxShadow:
                "0 8px 30px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.6)",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
            }}
          >
            {/* Title */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              style={{ textAlign: "center", marginBottom: 14 }}
            >
              <div
                style={{
                  fontSize: "clamp(20px, 3.2vw, 28px)",
                  fontWeight: 800,
                  color: appColor.mainColor,
                  letterSpacing: 0.2,
                }}
              >
                Preparing your experience…
              </div>
              <div
                style={{
                  opacity: 0.7,
                  fontSize: "clamp(12px, 2.4vw, 14px)",
                  marginTop: 6,
                }}
              >
                Loading assets: <strong>{pct}%</strong>
              </div>
            </motion.div>

            {/* Progress bar */}
            <div
              aria-label="Loading progress"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
              style={{
                position: "relative",
                height: 14,
                borderRadius: 999,
                overflow: "hidden",
                background:
                  "linear-gradient(180deg, rgba(0,0,0,0.06), rgba(0,0,0,0.04))",
                boxShadow: "inset 0 2px 4px rgba(0,0,0,0.05)",
              }}
            >
              {/* fill */}
              <motion.div
                style={{
                  height: "100%",
                  width: progressWidth,
                  background: `linear-gradient(90deg, ${appColor.mainColor}, #7aa8ff)`,
                  boxShadow:
                    "0 0 24px rgba(86,126,255,0.35), inset 0 0 8px rgba(255,255,255,0.45)",
                }}
                transition={{ type: "spring", stiffness: 220, damping: 28 }}
              />

              {/* spark riding the bar */}
              {!prefersReducedMotion && (
                <motion.div
                  aria-hidden
                  style={{
                    position: "absolute",
                    top: "50%",
                    left: sparkLeft,
                    transform: "translateY(-50%)",
                    width: 16,
                    height: 16,
                    borderRadius: "50%",
                    background: "#fff",
                    boxShadow:
                      "0 0 0 2px rgba(255,255,255,0.5), 0 0 24px rgba(122,168,255,0.9)",
                  }}
                />
              )}
            </div>

            {/* Tiny helper text */}
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.1 }}
              style={{
                marginTop: 12,
                textAlign: "center",
                fontSize: 12,
                opacity: 0.6,
              }}
            >
              Tip: rotate your device for the best view.
            </motion.div>
          </div>
        </div>
      </div>
    </OrientationGate>
  );
}
