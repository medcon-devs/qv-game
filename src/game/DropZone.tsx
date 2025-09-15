import { Box } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import React from 'react';
import { Dropped } from './constants';

type Props = {
  boxUrl: string;
  data: Dropped;
  status: 'correct' | 'wrong' | null;
  locked: boolean;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
  onClear?: () => void;
  onDragStartFromSlot: (e: React.DragEvent, data: NonNullable<Dropped>) => void;
};

export default function DropZone({
  boxUrl, data, status, locked, onDragOver, onDrop, onClear, onDragStartFromSlot,
}: Props) {
  const glow =
  status === 'correct'
    ? 'drop-shadow(0 0 50px rgba(0,255,0,0.85)) drop-shadow(0 0 18px rgba(0,255,0,0.5))'
    : status === 'wrong'
    ? 'drop-shadow(0 0 50px rgba(255,0,0,0.85)) drop-shadow(0 0 18px rgba(255,0,0,0.5))'
    : 'none';


  return (
    <Box sx={{ position: 'relative', height: '21vh', width: '10vw' }} onDoubleClick={onClear}>
      <motion.img
        src={boxUrl}
        alt="drop"
        style={{ height: '24vh', width: '10vw' }}
        onDragOver={onDragOver}
        onDrop={onDrop}
        whileHover={!locked ? { scale: 1.02 } : {}}
        transition={{ type: 'spring', stiffness: 260, damping: 18 }}
      />
      <AnimatePresence>
        {data && (
          <motion.div
            key={data.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            style={{
              position: 'absolute',
              inset: 0,
              margin: 'auto',
              width: '11vw',
              height: '19vh',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            {/* Native draggable on a plain IMG for proper DragEvent */}
            <img
             className="qv-draggable"
             src={data.img}
             alt=""
             draggable={!locked}
             onDragStart={(e) => !locked && onDragStartFromSlot(e, data)}
             
             style={{ height: '22vh', width: '9vw', objectFit: 'cover',marginRight:"1vw", userSelect: 'none' ,
                filter: glow,
                WebkitFilter: glow as any,

             }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </Box>
  );
}
