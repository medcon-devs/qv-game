import { useEffect, useState } from "react";
import { Box } from "@mui/material";
import { AnimatePresence, motion } from "framer-motion";
import { asset, AssetName } from "@/lib/assets";

type Props = {
  /** Asset name for the instruction image (default: "instruction") */
  instructionAsset?: AssetName;
  /** Asset name for the info button (default: "info_btn") */
  infoAsset?: AssetName;

  /** Position & size of the info button (percentages or px) */
  top?: string | number;     // e.g. '6%'
  left?: string | number;    // e.g. '3%'
  right?: string | number;
  bottom?: string | number;
  size?: string | number;    // e.g. '5vw' or 96

  /** z-index stacking for the overlay & button */
  zIndex?: number;

  /** Optional external state hook */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export default function InstructionOverlay({
  instructionAsset = "instruction",
  infoAsset = "info_btn",
  top = "6%",
  left = "3%",
  right,
  bottom,
  size = "5vw",
  zIndex = 2000,
  defaultOpen = false,
  onOpenChange,
}: Props) {
  const [open, setOpen] = useState(defaultOpen);

  // Close on ESC
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        onOpenChange?.(false);
      }
    }
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    onOpenChange?.(next);
  };

  return (
    <>
      {/* Info button */}
      <Box
        sx={{
          position: "absolute",
          top,
          left,
          right,
          bottom,
          width: size,
          height: size,
          backgroundImage: `url(${asset(infoAsset)})`,
          backgroundRepeat: "no-repeat",
          backgroundPosition: "center",
          backgroundSize: "contain",
          cursor: "pointer",
          zIndex,
          userSelect: "none",
        }}
        onClick={handleToggle}
        aria-label="Show instructions"
        role="button"
      />

      {/* Fullscreen overlay + animated scroll image */}
      <AnimatePresence>
        {open && (
          <>
            {/* Dim/blur backdrop */}
            <motion.div
              key="backdrop"
              onClick={handleToggle}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              style={{
                position: "fixed",
                inset: 0,
                background:
                  "radial-gradient(ellipse at center, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.85) 100%)",
                backdropFilter: "blur(2px)",
                zIndex: zIndex + 1,
              }}
            />

            {/* The scroll image with a “super vibe” pop animation */}
            <motion.img
              key="sheet"
              src={asset(instructionAsset)}
              onClick={handleToggle}
              alt="Instructions"
              initial={{ opacity: 0, scale: 0.8, y: 30, rotate: -2 }}
              animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.85, y: 20, rotate: 2 }}
              transition={{
                type: "spring",
                stiffness: 260,
                damping: 18,
              }}
              style={{
                position: "fixed",
                inset: 0,
                margin: "auto",
                maxWidth: "90vw",
                maxHeight: "80vh",
                width: "auto",
                height: "auto",
                zIndex: zIndex + 2,
                filter:
                  "drop-shadow(0 10px 30px rgba(0,0,0,.45)) drop-shadow(0 2px 8px rgba(0,0,0,.35))",
                userSelect: "none",
              }}
            />
          </>
        )}
      </AnimatePresence>
    </>
  );
}
