import { motion, useAnimationControls, Variants } from "framer-motion";
import React from "react";
const starBase: Variants = {
    hidden: { opacity: 0, scale: 0.6, y: 10, rotate: -8 },
    show:   { opacity: 1, scale: 1,   y: 0,  rotate: 0,
              transition: { type: 'spring', stiffness: 700, damping: 32 } },
  };
  
