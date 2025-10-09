import { Box } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import React from 'react';
import { Dropped, ItemInstance, SlotKey } from './constants';
import { useTouchDnD } from './useTouchDnD';

type Props = {
  boxUrl: string;
  data: Dropped;
  status: 'correct' | 'wrong' | null;
  locked: boolean;
  
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;     // ← use this, don't call dropIntoSlot here
  onClear?: () => void;
  onDragStartFromSlot: (e: React.DragEvent, data: NonNullable<Dropped>) => void;

  // optional, helps touch fallback hooks find this zone
  slotKey?: SlotKey; // 'slot1' | 'slot2'
  isTouch: boolean;  
  onTouchDropToSlot: (slot: SlotKey, item: ItemInstance) => void;
  onTouchReturnHome: (item: ItemInstance) => void;
};

export default function DropZone({
  boxUrl, data, status, locked, onDragOver, onDrop, onClear, onDragStartFromSlot, slotKey,isTouch, onTouchDropToSlot, onTouchReturnHome
}: Props) {
  const glow =
    status === 'correct'
      ? 'drop-shadow(0 0 50px rgba(0,255,0,0.85)) drop-shadow(0 0 18px rgba(0,255,0,0.5))'
      : status === 'wrong'
      ? 'drop-shadow(0 0 50px rgba(255,0,0,0.85)) drop-shadow(0 0 18px rgba(255,0,0,0.5))'
      : 'none';
      const touchDnD = useTouchDnD({
        enabled: isTouch && !!data && !locked,
        item: data ?? null,
        onDropToSlot: onTouchDropToSlot,
        onReturnHome: onTouchReturnHome,
      });
    
  return (
    <Box
      data-drop-zone
      data-slot={slotKey}
      sx={{ position: 'relative', height: '21%', width: '15%', }}
      onDoubleClick={onClear}
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      <motion.img
        src={boxUrl}
        alt="drop"
        draggable={false}
        style={{ height: '100%', width: '100%' }}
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
              // width: '11vw',
              // height: '19vh',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            {/* WRAPPER is draggable; image itself is not */}
            <div
              className="qv-draghandle"
              draggable={!locked}
              onDragStart={(e) => !locked && onDragStartFromSlot(e, data)}
              style={{ width: '100%', height: '100%',}}
            >
              <img
                className="qv-nd"
                src={data.img}
                alt=""
                draggable={!locked && !isTouch}
                {...(isTouch ? touchDnD : {})}  
                style={{
                  width: '90%',
                  // marginBottom:40,
                  // backgroundColor:"red",
                  margin:"auto",
                  height: '100%',
                  objectFit: 'contain',
                  filter: glow,
                  touchAction: 'none',  
                  
                  WebkitFilter: glow as any,
                  userSelect: 'none',
                }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Box>
  );
}
