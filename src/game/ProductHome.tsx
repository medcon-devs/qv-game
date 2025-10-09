// import { Box } from '@mui/material';
// import { motion } from 'framer-motion';
// import ImageButton from '@/components/ImageButton';
// import React from 'react';
// import { ItemInstance } from './constants';

// type Props = {
//     bgUrl: string;
//     item: ItemInstance | null;
//     homeIndex: number;
//     locked: boolean;
//     onDragStart: (e: React.DragEvent, item: ItemInstance) => void;
//     onDragOver: (e: React.DragEvent) => void;
//     onDropBackToHome: (homeIndex: number) => (e: React.DragEvent) => void;
// };

// export default function ProductHome({
//     bgUrl, item, homeIndex, locked, onDragStart, onDragOver, onDropBackToHome,
// }: Props) {
//     return (
//         <Box
//             sx={{
//                 backgroundImage: `url(${bgUrl})`,
//                 width: '12vw',
//                 height: '20vh',
//                 backgroundSize: 'contain',
//                 backgroundRepeat: 'no-repeat',
//                 backgroundPosition: 'center',
//                 alignContent: 'center',
//                 position: 'relative',
//             }}
//             onDragOver={onDragOver}
//             onDrop={onDropBackToHome(homeIndex)}
//         >
//             {item && (
//                 <motion.div
//                     style={{ width: '11vw', height: '19vh', margin: 'auto', display: 'grid', placeItems: 'center' }}
//                     whileHover={!locked ? { scale: 1.05, y: -6 } : {}}
//                     whileTap={!locked ? { scale: 0.98 } : {}}
//                     transition={{ type: 'spring', stiffness: 350, damping: 22 }}
//                 >
//                     {/* Native draggable lives on a PLAIN element */}
//                     <div
//                         className="qv-draggable"
//                         draggable={!locked}
//                         onDragStart={(e) => !locked && onDragStart(e, item)}
//                         style={{ width: '11vw', height: '19vh', display: 'grid', placeItems: 'center', userSelect: 'none' }}>
//                         <ImageButton
//                             imageKey={item.pid}
//                             imageUrl={item.img}
//                             width={'11vw'}
//                             height={'19vh'}
//                             margin={'auto'}
//                             onClick={() => { }}
//                         />
//                     </div>
//                 </motion.div>
//             )}
//         </Box>
//     );
// }


// ProductHome.tsx
import { Box } from '@mui/material';
import { motion } from 'framer-motion';
import ImageButton from '@/components/ImageButton';
import React from 'react';
import { ItemInstance, SlotKey } from './constants';
import ProductPreviewModal from './ProductPreviewModal';
import { useTouchDnD } from './useTouchDnD';

type Props = {
  bgUrl: string;
  item: ItemInstance | null;
  homeIndex: number;
  locked: boolean;
  onDragStart: (e: React.DragEvent, item: ItemInstance) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDropBackToHome: (homeIndex: number) => (e: React.DragEvent) => void;

  // touch fallback
  isTouch: boolean;
  performDropToSlot: (slot: SlotKey, item: ItemInstance) => void;
  performReturnHome: (item: ItemInstance) => void;
};

export default function ProductHome({
  bgUrl, item, homeIndex, locked,
  onDragStart, onDragOver, onDropBackToHome,
  isTouch, performDropToSlot, performReturnHome,
}: Props) {
  const [open, setOpen] = React.useState(false);

  const touchDnD = useTouchDnD({
    enabled: !locked && !!item && isTouch && !open,
    item: item || null,
    onDropToSlot: performDropToSlot,
    onReturnHome: performReturnHome,
  });

  return (
    <Box
      sx={{
        backgroundImage: `url(${bgUrl})`,
        width: '12vw',
        maxWidth:"25vh",
        height: '20vh',
        backgroundSize: 'contain',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center',
        alignContent: 'center',
        position: 'relative',
      }}
      onDragOver={onDragOver}
      onDrop={onDropBackToHome(homeIndex)}
    >
      {item && (
        <>
          <motion.div
            style={{ width: '12vw',maxWidth:"25vh",  height: '19vh', margin: 'auto', display: 'grid', placeItems: 'center' }}
            whileHover={!locked ? { scale: 1.05, y: -6 } : {}}
            whileTap={!locked ? { scale: 0.98 } : {}}
            transition={{ type: 'spring', stiffness: 350, damping: 22 }}
            
          >
            {/* Make the WRAPPER the draggable element. */}
            <div
              className="qv-draghandle"
              draggable={!locked && !isTouch && !open}
              onDragStart={(e) => !locked && !isTouch && onDragStart(e, item)}
              // attach instant pointer-drag on touch
              {...(isTouch ? touchDnD : {})}
              style={{width: '12vw', maxWidth:"25vh",height: '19vh', display: 'grid', placeItems: 'center', userSelect: 'none' }}
            >
              {/* Background-image button (no native img drag) */}
              <ImageButton
                imageKey={item.pid}
                imageUrl={item.img}
                width={'100%'}
                height={'19vh'}
                margin={'auto'}
                
                // maxwidth={"25vh"}
                onClick={() => setOpen(true)}
              />
            </div>
          </motion.div>

          <ProductPreviewModal
            open={open}
            onClose={() => setOpen(false)}
            mainSrc={item.pid}
          />
        </>
      )}
    </Box>
  );
}
