import BackgroundImage from '@/components/BackgroundImage';
import ImageButton from '@/components/ImageButton';
import OrientationGate from '@/components/OrientationGate';
import { appColor } from '@/Constant/colors';
import { CASES, ProductID } from '@/game/constants';
import { asset } from '@/lib/assets';
import { Box, Divider, Typography } from '@mui/material';
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, type Variants, useAnimationControls } from 'framer-motion';
import { useRouter } from 'next/navigation';
const titleVariants: Variants = {
  hidden: { opacity: 0, y: -12, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 480, damping: 28 } },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 16, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 520, damping: 30 } },
};

const starsContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};

const starItem = {
  hidden: { opacity: 0, scale: 0.6, y: 10, rotate: -8 },
  show: { opacity: 1, scale: 1, y: 0, rotate: 0, transition: { type: 'spring', stiffness: 700, damping: 32 } },

  // endless loops as variant labels (no layout change)
  loopFilled: {
    scale: [1, 1.08, 1], rotate: [0, -4, 0, 4, 0],
    transition: { duration: 2.4, ease: 'easeInOut', repeat: Infinity }
  },
  loopEmpty: {
    opacity: [0.8, 1, 0.8],
    transition: { duration: 3.0, ease: 'easeInOut', repeat: Infinity }
  },
};
const rightPanelVariants: Variants = {
  hidden: { opacity: 0, x: 20 },
  show: { opacity: 1, x: 0, transition: { type: 'spring', stiffness: 400, damping: 32 } },
};
const starBase: Variants = {
  hidden: { opacity: 0, scale: 0.6, y: 10, rotate: -8 },
  show: {
    opacity: 1, scale: 1, y: 0, rotate: 0,
    transition: { type: 'spring', stiffness: 700, damping: 32 }
  },
};



type PatientKey = typeof CASES[number]['key'];
type PerPatientScore = Record<PatientKey, 0 | 1>;
type WrongPick = { patient: PatientKey; pid: ProductID; img: string };

type GameResult = {
  totalScore: number;
  perPatient: PerPatientScore;
  wrongSelections: WrongPick[];
};

type QVUser = { name: string; email: string; savedAt: number };

export default function ResultPage() {
  const router = useRouter();
  const [user, setUser] = useState<QVUser | null>(null);
  const [result, setResult] = useState<GameResult | null>(null);

  // Load from localStorage once (client-side)
  useEffect(() => {
    try {
      const u = localStorage.getItem('qv_user');
      if (u) setUser(JSON.parse(u) as QVUser);
    } catch { }

    try {
      const r = localStorage.getItem('qv_game_result');
      if (r) setResult(JSON.parse(r) as GameResult);
    } catch { }
  }, []);

  // Debug logs (optional)
  useEffect(() => {
    if (user) console.log('User:', user);
    if (result) {
      console.log('Total:', result.totalScore);
      console.log('Per patient:', result.perPatient);
      console.log('Wrong picks:', result.wrongSelections);
    }
  }, [user, result]);

  // ✅ Safe default so star rendering never crashes
  const per: PerPatientScore = result?.perPatient ?? { sara: 0, fares: 0, amira: 0 };

  return (
    <OrientationGate>
      <BackgroundImage image="result_bk" with_info={false}>
        <Box width="100vw" height={{md:'100vh',xs:"100dvh"}} display="flex">
          <Box flex={1} alignContent="center">
            <Box>
              {/* Title pop-in */}
              <motion.div variants={titleVariants} initial="hidden" animate="show">
                <Typography
                  sx={{
                    color: appColor.mainColor,
                    textAlign: 'center',
                    lineHeight: 1.05,
                    m: 0,
                    fontSize: '5vw',
                  }}
                >
                  <strong>Eczema Skin</strong>
                  <br />
                  <span style={{ fontSize: '4vw' }}>Challenge</span>
                </Typography>
              </motion.div>

              {/* Name card fade-up */}
              <motion.div variants={cardVariants} initial="hidden" animate="show">
                <Box
                  sx={{
                    backgroundImage: `url(${asset('name_space_result')})`,
                    width: '50vw',
                    height: '50vh',
                    backgroundRepeat: 'no-repeat',
                    backgroundSize: 'contain',
                    backgroundPosition: 'center',
                    alignContent: 'center',
                    justifyItems: 'center',
                  }}
                >
                  <Box
                    sx={{
                      width: '25vw',
                      height: '25vh',
                      maxWidth: '50vh',
                      minWidth: '200px',
                      maxHeight: '25vw',
                      alignContent: 'center',
                      justifyItems: 'center',
                      textAlign: 'center',
                      margin:"auto"
                    }}
                  >
                    <Typography fontSize="2vw" sx={{ color: appColor.mainColor, fontWeight: 'bold' }}>
                      Dr. {user?.name ?? '—'}
                    </Typography>

                    <Divider
                      sx={{
                        width: '20vw',
                        my: 0.5,
                        borderColor: appColor.mainColor,
                        borderBottomWidth: 2,
                      }}
                    />

                    <Typography fontSize="1.5vw" textAlign="center" sx={{ color: appColor.mainColor }}>
                      Thank you for playing and sharing your experience!
                    </Typography>
                  </Box>
                </Box>
              </motion.div>

              {/* Home button gentle pulse on hover */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.98 }}
              // style={{ display: 'inline-block', }}
              >
                <ImageButton
                  margin="auto"
                  top="8vh"
                  imageKey="home_btn"
                  width="22vw"
                  height="8vh"
                  onClick={() => {
                    router.replace('/login')
                  }}
                />
              </motion.div>
            </Box>
          </Box>

          {/* Right panel slide-in */}
          <Box flex={1} alignContent="flex-start">
            <motion.div variants={rightPanelVariants} initial="hidden" animate="show">
              <Box
                sx={{
                  backgroundImage: `url(${asset('dashboard_result')})`,
                  width: '50vw',
                  height: '70vh',
                  backgroundRepeat: 'no-repeat',
                  backgroundSize: 'contain',
                  backgroundPosition: 'center',
                  alignContent: 'flex-start',
                  justifyItems: 'center',
                  pt: '12vh',
                  mt: '10vh',
                }}
              >
                <Box
                  component={motion.div}
                  initial="hidden"
                  animate="show"
                  height="10vh"
                  width="70%"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  textAlign="center"
                  margin={"auto"}
                  gap={"4vw"}
                >
                  {(['sara', 'fares', 'amira'] as const).map((p, i) => {
                    const filled = (per[p] === 1); // ✅ correct condition
                    return (
                      <Star
                        key={`${p}-${per[p]}`}
                        filled={filled}
                        src={asset(filled ? 'star' : 'empty_star')}
                        style={{ height: '7vh', width: 'auto', marginTop: i === 1 ? 10 : 0 }}
                      />
                    );
                  })}
                </Box>


                {/* Result images: soft stagger + infinite float */}
                <Box height="35vh" margin={"auto"} justifyContent="center" width={0.7} display="flex">
                  {[asset('sara_result'), asset('fares_result'), asset('amira_result')].map((src, idx) => (
                    <motion.img
                      key={src}
                      src={src}
                      initial={{ opacity: 0, y: 10, scale: 0.98 }}
                      animate={{ opacity: 1, y: [0, -6, 0], scale: [1, 1.01, 1] }}
                      transition={{
                        opacity: { duration: 0.35, delay: 0.1 * idx },
                        y: { duration: 2.2 + idx * 0.2, ease: 'easeInOut', repeat: Infinity },
                        scale: { duration: 2.2 + idx * 0.2, ease: 'easeInOut', repeat: Infinity },
                      }}
                    // no width/height set → respects your existing layout
                    />
                  ))}
                </Box>
              </Box>
            </motion.div>
          </Box>
        </Box>
      </BackgroundImage>
    </OrientationGate>


  );
  function Star({
    src,
    filled,
    style,
  }: {
    src: string;
    filled: boolean;
    style?: React.CSSProperties;
  }) {
    const controls = useAnimationControls();

    React.useEffect(() => {
      let alive = true;
      (async () => {
        // 1) play the “show” variant once
        await controls.start('show');
        if (!alive) return;
        // 2) then run the endless loop
        if (filled) {
          controls.start({
            scale: [1, 1.08, 1],
            rotate: [0, -4, 0, 4, 0],
            transition: { duration: 2.4, ease: 'easeInOut', repeat: Infinity },
          });
        } else {
          controls.start({
            opacity: [0.8, 1, 0.8],
            transition: { duration: 3.0, ease: 'easeInOut', repeat: Infinity },
          });
        }
      })();
      return () => { alive = false; controls.stop(); };
    }, [controls, filled]);

    return (
      <motion.img
        variants={starBase}
        initial="hidden"
        animate={controls}
        src={src}
        alt=""
        style={style}
      />
    );
  }

}
