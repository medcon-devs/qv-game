// src/components/BackgroundImage.tsx
import { ReactNode } from "react";
import { asset, AssetName } from "@/lib/assets";
import InstructionOverlay from "./InstructionOverlay";
import { Box } from "@mui/material";
import { Color } from "@mui/material/styles";

type Props = {
  image: AssetName;     // asset name (e.g. "main_bk")
  children?: ReactNode; // optional content inside
  stretch?: boolean;    // true = 100% 100%, false = contain/cover
  with_info?: boolean;
  shadowColor?:String;
};

export default function BackgroundImage({ image, children, stretch = true, with_info = true ,shadowColor}: Props) {
  const bg = asset(image);

  return (
    <Box
      sx={{
        position: "relative",       // so absolute children can be anchored
        width: "100%",
        height: "100%",
        minHeight: {md:"100vh" ,xs:"100dvh"},
        backgroundImage: `url(${bg})`,
        backgroundSize: stretch ? "100% 100%" : "cover", // default = stretch
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        overflow: "hidden",
      }}
    >
      {shadowColor !=null?(<Box
        sx={{
          position: "absolute",
          top: "10%",   // start at vertical middle
          left: 0,
          right: 0,
          bottom: 0,
          background: `linear-gradient(to top, ${shadowColor}, rgba(0,128,0,0))`,
          pointerEvents: "none", // so clicks pass through
          zIndex: 1,
        }}
      />):<Box></Box>}
      
      {with_info ? (<InstructionOverlay
        top="6%"
        left="3%"
        size="5vw"
      />) : <Box></Box>}
      {children}
    </Box>
  );
}
