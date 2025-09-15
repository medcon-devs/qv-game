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
import { ItemInstance } from './constants';
import { asset } from '@/lib/assets';
import ProductPreviewModal from './ProductPreviewModal';

type Props = {
  bgUrl: string;
  item: ItemInstance | null;
  homeIndex: number;
  locked: boolean;
  onDragStart: (e: React.DragEvent, item: ItemInstance) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDropBackToHome: (homeIndex: number) => (e: React.DragEvent) => void;
};

export default function ProductHome({
  bgUrl, item, homeIndex, locked, onDragStart, onDragOver, onDropBackToHome,
}: Props) {
  const [open, setOpen] = React.useState(false);

  // If you store desc images with a "_desc" suffix, this resolves it.
  const descUrl = React.useMemo(() => (item ? asset(`${item.pid}_desc`) : ''), [item]);

  return (
    <Box
      sx={{
        backgroundImage: `url(${bgUrl})`,
        width: '12vw',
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
            style={{ width: '11vw', height: '19vh', margin: 'auto', display: 'grid', placeItems: 'center' }}
            whileHover={!locked ? { scale: 1.05, y: -6 } : {}}
            whileTap={!locked ? { scale: 0.98 } : {}}
            transition={{ type: 'spring', stiffness: 350, damping: 22 }}
          >
            {/* Draggable wrapper */}
            <div
              className="qv-draggable"
              draggable={!locked && !open} // disable drag while popup open
              onDragStart={(e) => !locked && !open && onDragStart(e, item)}
              style={{ width: '11vw', height: '19vh', display: 'grid', placeItems: 'center', userSelect: 'none' }}
            >
              <ImageButton
                imageKey={item.pid}
                imageUrl={item.img}
                width={'11vw'}
                height={'19vh'}
                margin={'auto'}
                onClick={() => setOpen(true)} // 👉 open the popup
              />
            </div>
          </motion.div>

          {/* Popup */}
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
