import React from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, type Variants } from 'framer-motion';
import { Box, IconButton } from '@mui/material';
import { asset } from '@/lib/assets';

type Props = {
  open: boolean;
  onClose: () => void;
  mainSrc: string;    // base key, e.g. "flare_up_wash_prod"
  zIndex?: number;
};

const backVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

const cardVariants: Variants = {
  hidden:  { opacity: 0, scale: 0.92, y: 18, rotate: -1 },
  visible: {
    opacity: 1, scale: 1, y: 0, rotate: 0,
    transition: { type: 'spring', stiffness: 520, damping: 28, mass: 0.7 },
  },
  exit:    { opacity: 0, scale: 0.96, y: -10, rotate: 1, transition: { duration: 0.18 } },
};

export default function ProductPreviewModal({ open, onClose, mainSrc, zIndex = 2000 }: Props) {
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!mounted) return null;

  return createPortal(
    <AnimatePresence mode="wait">
      {open && (
        <>
          {/* Backdrop: click anywhere closes */}
          <motion.div
            key="backdrop"
            variants={backVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={onClose}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.45)',
              backdropFilter: 'blur(6px)',
              WebkitBackdropFilter: 'blur(6px)',
              zIndex,
            }}
          />

          {/* Card: also closes when clicking the card itself */}
          <motion.div
            key="card"
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            // extra silky blur-in/out (kept outside variants to satisfy TS)
            style={{
              position: 'fixed',
              top: '20vh',
              left: '0vw',
              zIndex: zIndex + 1,
              borderRadius: '24px',
              overflow: 'hidden',
              display: 'grid',
              gridTemplateRows: 'auto 1fr',
              // layout unchanged per your request
            }}
            onClick={onClose}
          >
            {/* optional top bar (kept empty to preserve your layout) */}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', p: 1 }}>
              <IconButton onClick={onClose} aria-label="Close preview" />
            </Box>

            {/* Content */}
            <motion.div
              initial={{ filter: 'blur(8px)' }}
              animate={{ filter: 'blur(0px)' }}
              exit={{ filter: 'blur(6px)' }}
              transition={{ filter: { duration: 0.25, ease: 'easeOut' } }}
              style={{ padding: '0 20px 24px', overflowY: 'auto' }}
            >
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                style={{ display: 'grid', placeItems: 'center', marginBottom: 16 }}
              >
                <img
                  src={asset(`${mainSrc}_title`)}
                  alt="Product"
                  style={{ width: '30vw', height: '30vh', objectFit: 'contain' }}
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.25, ease: 'easeOut', delay: 0.05 }}
                style={{ display: 'grid', placeItems: 'center' }}
              >
                <img
                  src={asset(`${mainSrc}_desc`)}
                  alt="Product description"
                  style={{ width: '30vw', height: '20vh', objectFit: 'contain', borderRadius: 16 }}
                />
              </motion.div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
}
