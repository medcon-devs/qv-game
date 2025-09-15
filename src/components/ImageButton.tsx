// src/components/ImageButton.tsx
import { Box } from "@mui/material";
import { asset, AssetName } from "@/lib/assets";

type Props = {
  /** Use either imageKey (from assets) or imageUrl */
  imageKey?: AssetName;
  imageUrl?: string;

  width?: number | string;   // e.g. 220 or '12vw'
  height?: number | string;  // e.g. 80 or '4vw'

  onClick?: () => void;
  alt?: string;
  /** Optional positioning if you want to absolutely place it */
  position?: "static" | "relative" | "absolute" | "fixed";
  top?: number | string;
  left?: number | string;
  right?: number | string;
  bottom?: number | string;

  zIndex?: number;
  margin?:number | string;
};

export default function ImageButton({
  imageKey,
  imageUrl,
  width,
  height,
  onClick,
  alt,
  position = "static",
  top,
  left,
  right,
  bottom,
  zIndex,
  margin
}: Props) {
  const url = imageUrl ?? (imageKey ? asset(imageKey) : undefined);

  return (
    <Box
      role="button"
      aria-label={alt ?? "button"}
      onClick={onClick}
      sx={{
        position,
        top,
        left,
        right,
        bottom,
        zIndex,
        width,
        height,
        backgroundImage: url ? `url(${url})` : "none",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center",
        backgroundSize: "contain",
        cursor: "pointer",
        userSelect: "none",
        // optional focus/press feedback
        transition: "transform .08s ease",
        "&:active": { transform: "scale(0.98)" },
        margin:margin
      }}
    />
  );
}
