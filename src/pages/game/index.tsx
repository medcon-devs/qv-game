// src/pages/game/index.tsx
import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { Box, Typography } from '@mui/material';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import OrientationGate from '@/components/OrientationGate';
import BackgroundImage from '@/components/BackgroundImage';
import { appColor } from '@/Constant/colors';
import { asset } from '@/lib/assets';

import ProductHome from '@/game/ProductHome';
import DropZone from '@/game/DropZone';
import { CASES, Dropped, ItemInstance, MIME, ProductID, SlotKey } from '@/game/constants';


type PatientKey = typeof CASES[number]['key'];
type PerPatientScore = Record<PatientKey, 0 | 1>;

type WrongPick = {
  patient: PatientKey;
  pid: ProductID;
  img: string;          // asset url you already carry on the item
};

type GameResult = {
  totalScore: number;                 // sum of perPatient
  perPatient: PerPatientScore;        // { sara: 0|1, fares: 0|1, amira: 0|1 }
  wrongSelections: WrongPick[];       // list of wrong picks
};

const STORAGE_KEY = 'qv_game_result';
const EMPTY_SCORES: PerPatientScore = { sara: 0, fares: 0, amira: 0 };
const EMPTY_RESULT: GameResult = { totalScore: 0, perPatient: { ...EMPTY_SCORES }, wrongSelections: [] };



const gridVariants: Variants = {
    hidden: {},
    show: {
        transition: {
            delayChildren: 0.08,
            staggerChildren: 0.12,
        },
    },
};

const itemVariants: Variants = {
    hidden: { opacity: 0, y: 18, scale: 0.9, rotate: -2 },
    show: {
        opacity: 1,
        y: 0,
        scale: 1,
        rotate: 0,
        transition: { type: 'spring', stiffness: 520, damping: 26, mass: 0.6 },
    },
    exit: { opacity: 0, y: -10, scale: 0.95, rotate: 2, transition: { duration: 0.18 } },
};
type QVUser = { name: string; email: string; savedAt: number };
type SlotMark = 'correct' | 'wrong' | null;
type GradeResult = {
    perSlot: { slot1: SlotMark; slot2: SlotMark };
    status: 'incomplete' | 'graded';
    isCorrect: boolean; // overall
};
const GREEN = (appColor as any).success || (appColor as any).green || '#28C76F';
const RED = (appColor as any).error || (appColor as any).red || '#EA5455';
const WHITE = appColor.white;
function initialPool(): (ItemInstance | null)[] {
    return [
        { id: 'flare_up_wash_0', pid: 'flare_up_wash_prod', img: asset('flare_up_wash_prod'), home: 0 },
        { id: 'dermcare_wash_1', pid: 'dermcare_wash_prod', img: asset('dermcare_wash_prod'), home: 1 },
        { id: 'flare_up_cream_2', pid: 'flare_up_cream_prod', img: asset('flare_up_cream_prod'), home: 2 },
        { id: 'dermcare_cream_3', pid: 'dermcare_cream_prod', img: asset('dermcare_cream_prod'), home: 3 },
        { id: 'dermacre_4', pid: 'dermacre_sting_prod', img: asset('dermacre_sting_prod'), home: 4 },
    ];
}

export default function Game() {

    const firstMountRef = React.useRef(true);
    React.useEffect(() => { firstMountRef.current = false; }, []);
    const router = useRouter();
    const [user, setUser] = useState<QVUser | null>(null);

    // Patients
    const [pIndex, setPIndex] = useState(0);
    const patient = CASES[pIndex];

    // Left product “pool”
    const [pool, setPool] = useState<(ItemInstance | null)[]>(initialPool);

    // Right target slots
    const [slots, setSlots] = useState<{ slot1: Dropped; slot2: Dropped }>({ slot1: null, slot2: null });

    // Submit lock & judges
    const [locked, setLocked] = useState(false);
    const [slotJudge, setSlotJudge] = useState<{ slot1: 'correct' | 'wrong' | null; slot2: 'correct' | 'wrong' | null }>({
        slot1: null,
        slot2: null,
    });

    // preload & set custom drag image to fix "no image while dragging back"
    const allImgs = useMemo(() => initialPool().map((x) => x!.img), []);
    const [result, setResult] = useState<GameResult>(() => {
        if (typeof window === 'undefined') return EMPTY_RESULT;
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          return raw ? (JSON.parse(raw) as GameResult) : EMPTY_RESULT;
        } catch {
          return EMPTY_RESULT;
        }
      });
      
      // helper to persist
      const saveResult = (next: GameResult) => {
        setResult(next);
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
      };
      useEffect(() => { saveResult(EMPTY_RESULT); }, []);

    const isAllCorrect =
        locked && slotJudge.slot1 === 'correct' && slotJudge.slot2 === 'correct';
    const isAnyWrong =
        locked && (slotJudge.slot1 === 'wrong' || slotJudge.slot2 === 'wrong');

    // Before submit (locked === false) OR not both selected → keep white
    const shadowColor = isAllCorrect ? GREEN : isAnyWrong ? RED : WHITE;
    // Init user
    useEffect(() => {
        try {
            const raw = localStorage.getItem('qv_user');
            if (!raw) { router.replace('/login'); return; }
            setUser(JSON.parse(raw));
        } catch {
            router.replace('/login');
        }
    }, [router]);

    if (!user) return null;

    // --- DnD helpers
    const onDragOver = (e: React.DragEvent) => {
        if (locked) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    };

    const onDragStartCommon = (e: React.DragEvent, item: ItemInstance) => {
        // Required for Safari to show any ghost:
        e.dataTransfer.setData('text/plain', item.id);
        e.dataTransfer.setData(MIME, JSON.stringify(item));
        e.dataTransfer.effectAllowed = 'move';

        // Use the actual element being dragged as the ghost at its current size
        const el = e.currentTarget as HTMLElement;
        const w = el.clientWidth || 1;
        const h = el.clientHeight || 1;
        try {
            e.dataTransfer.setDragImage(el, Math.round(w / 2), Math.round(h / 2));
        } catch {
            /* no-op: browsers that ignore this will still show default ghost */
        }
    };
    // Into a right slot
    const dropIntoSlot = (slot: SlotKey) => (e: React.DragEvent) => {
        if (locked) return;
        e.preventDefault();
        const raw = e.dataTransfer.getData(MIME);
        if (!raw) return;
        const payload: ItemInstance = JSON.parse(raw);

        setSlots((prev) => {
            const other: SlotKey = slot === 'slot1' ? 'slot2' : 'slot1';
            const next = { ...prev };
            if (next[other]?.id === payload.id) next[other] = null;
            next[slot] = payload;
            return next;
        });

        // remove from its pool home
        setPool((prev) => {
            const next = [...prev];
            if (next[payload.home]?.id === payload.id) next[payload.home] = null;
            return next;
        });
    };

    // Back to its left home
    const dropBackToHome = (homeIndex: number) => (e: React.DragEvent) => {
        if (locked) return;
        e.preventDefault();
        const raw = e.dataTransfer.getData(MIME);
        if (!raw) return;
        const payload: ItemInstance = JSON.parse(raw);
        if (payload.home !== homeIndex) return;

        setSlots((prev) => {
            const next = { ...prev };
            if (next.slot1?.id === payload.id) next.slot1 = null;
            if (next.slot2?.id === payload.id) next.slot2 = null;
            return next;
        });

        setPool((prev) => {
            const next = [...prev];
            if (!next[homeIndex]) next[homeIndex] = payload;
            return next;
        });
    };

    const clearSlot = (slot: SlotKey) => {
        if (locked) return;
        const item = slots[slot];
        if (!item) return;
        setPool((prev) => {
            const next = [...prev];
            if (!next[item.home]) next[item.home] = item;
            return next;
        });
        setSlots((s) => ({ ...s, [slot]: null }));
    };

    // --- Submit/Next
    const handleSubmit = () => {
        if (locked) return;
        if (!slots.slot1 || !slots.slot2) {
          console.log('Select two items before submitting.');
          return;
        }
      
        const correctSet = new Set<ProductID>(patient.correct);
        const s1ok = !!slots.slot1 && correctSet.has(slots.slot1.pid);
        const s2ok = !!slots.slot2 && correctSet.has(slots.slot2.pid);
      
        // mark slots for UI
        setSlotJudge({
          slot1: slots.slot1 ? (s1ok ? 'correct' : 'wrong') : null,
          slot2: slots.slot2 ? (s2ok ? 'correct' : 'wrong') : null,
        });
      
        // overall score for this patient
        const isAllCorrect = s1ok && s2ok;
        const patientKey = patient.key; // 'sara' | 'fares' | 'amira'
      
        // collect wrong selections for storage
        const wrongs: WrongPick[] = [];
        if (!s1ok && slots.slot1) wrongs.push({ patient: patientKey, pid: slots.slot1.pid, img: slots.slot1.img });
        if (!s2ok && slots.slot2) wrongs.push({ patient: patientKey, pid: slots.slot2.pid, img: slots.slot2.img });
      
        // build next result
        const nextPerPatient: PerPatientScore = { ...result.perPatient, [patientKey]: isAllCorrect ? 1 : 0 };
        const nextTotal = (nextPerPatient.sara + nextPerPatient.fares + nextPerPatient.amira) as number;
        const nextWrongSelections = [...result.wrongSelections, ...wrongs];
      
        saveResult({ totalScore: nextTotal, perPatient: nextPerPatient, wrongSelections: nextWrongSelections });
      
        // lock dragging
        setLocked(true);
      };
      

      const handleNext = () => {
        // if we're on the last patient, go to outro
        if (pIndex === CASES.length - 1) {
          router.push('/game_autro');
          return;
        }
      
        // otherwise move to next patient and reset the board
        const nextIndex = pIndex + 1;
        setPIndex(nextIndex);
        setSlots({ slot1: null, slot2: null });
        setPool(initialPool());
        setSlotJudge({ slot1: null, slot2: null });
        setLocked(false);
      };
      

    // Case text (append correct after submit)
    const main_body = locked
        ? isAllCorrect ? patient.result_correct : patient.result_wrong : patient.case;

    const btnImg = locked ? asset('next_big_btn') : asset('submit_btn');
    const onBtnClick = locked ? handleNext : handleSubmit;
    function gradeSelection(
        slots: { slot1: Dropped; slot2: Dropped },
        correctPair: [ProductID, ProductID]
    ): GradeResult {
        // must select both
        if (!slots.slot1 || !slots.slot2) {
            return { perSlot: { slot1: null, slot2: null }, status: 'incomplete', isCorrect: false };
        }

        const [c1, c2] = correctPair;
        const correctSet = new Set<ProductID>([c1, c2]);

        const s1ok = correctSet.has(slots.slot1.pid);
        const s2ok = correctSet.has(slots.slot2.pid);

        // If ANY wrong → overall wrong
        const isCorrect = s1ok && s2ok;

        return {
            perSlot: {
                slot1: s1ok ? 'correct' : 'wrong',
                slot2: s2ok ? 'correct' : 'wrong',
            },
            status: 'graded',
            isCorrect,
        };
    }
    return (
        <OrientationGate>
            <BackgroundImage image="game_bk" shadowColor={shadowColor}>
                <Box sx={{ position: 'relative', width: '100vw', height: {md:"100vh" ,xs:"100dvh"}, justifyItems: 'center', textAlign: 'center', }}>
                    {/* Patient banner with crossfade */}
                    <AnimatePresence mode="wait">
                        <motion.img
                            key={patient.key}
                            src={asset(`${patient.key}_name`)}
                            alt={`${patient.name} name`}
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.35 }}
            
                            style={{ width: '30vw', height: '23vh',margin:"auto" }}
                        />
                    </AnimatePresence>

                    <Box display={'flex'} sx={{}} height={'77vh'} width={1}>
                        {/* LEFT GRID (unchanged layout) */}
                        <Box flex={1}>
                            <Box
                                sx={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(2, 1fr)',
                                    gap: '2vw',
                                    placeItems: 'center',
                                    p: '4vh 2vw',
                                    position: 'absolute',
                                    zIndex: 100,
                                }}
                            >
                                <AnimatePresence mode="wait">
                                    <motion.div
                                        key={`homes-${patient.key}`}                 // ✅ only changes on Next (patient change)
                                        variants={gridVariants}
                                        initial={firstMountRef.current ? false : 'hidden'} // ✅ no animation on first mount
                                        animate="show"
                                        exit="hidden"
                                        style={{ display: 'contents' }}              // preserves your grid layout
                                    >
                                        <motion.div variants={itemVariants}>
                                            <ProductHome
                                                bgUrl={asset('box_blank')}
                                                item={pool[0]}
                                                homeIndex={0}
                                                locked={locked}
                                                onDragStart={onDragStartCommon}
                                                onDragOver={onDragOver}
                                                onDropBackToHome={dropBackToHome}
                                            />
                                        </motion.div>

                                        <motion.div variants={itemVariants}>
                                            <ProductHome
                                                bgUrl={asset('box_blank')}
                                                item={pool[1]}
                                                homeIndex={1}
                                                locked={locked}
                                                onDragStart={onDragStartCommon}
                                                onDragOver={onDragOver}
                                                onDropBackToHome={dropBackToHome}
                                            />
                                        </motion.div>

                                        <motion.div variants={itemVariants}>
                                            <ProductHome
                                                bgUrl={asset('box_blank')}
                                                item={pool[2]}
                                                homeIndex={2}
                                                locked={locked}
                                                onDragStart={onDragStartCommon}
                                                onDragOver={onDragOver}
                                                onDropBackToHome={dropBackToHome}
                                            />
                                        </motion.div>

                                        <motion.div variants={itemVariants}>
                                            <ProductHome
                                                bgUrl={asset('box_blank')}
                                                item={pool[3]}
                                                homeIndex={3}
                                                locked={locked}
                                                onDragStart={onDragStartCommon}
                                                onDragOver={onDragOver}
                                                onDropBackToHome={dropBackToHome}
                                            />
                                        </motion.div>

                                        <motion.div variants={itemVariants}>
                                            <ProductHome
                                                bgUrl={asset('box_blank')}
                                                item={pool[4]}
                                                homeIndex={4}
                                                locked={locked}
                                                onDragStart={onDragStartCommon}
                                                onDragOver={onDragOver}
                                                onDropBackToHome={dropBackToHome}
                                            />
                                        </motion.div>

                                        <motion.img
                                            variants={itemVariants}
                                            src={btnImg}
                                            alt={locked ? 'Next' : 'Submit'}
                                            onClick={onBtnClick}
                                            whileHover={locked ? { scale: 1.05 } : { scale: 1.05, rotate: [0, -6, 6, 0] }}
                                            whileTap={{ scale: 0.96 }}
                                            transition={{
                                                scale: { type: 'spring', stiffness: 280, damping: 20 },
                                                rotate: { type: 'tween', duration: 0.35, ease: 'easeInOut' },
                                            }}
                                            style={{ width: '12vw', height: '20vh', objectFit: 'contain', cursor: 'pointer' }}
                                        />
                                    </motion.div>
                                </AnimatePresence>


                            </Box>
                        </Box>

                        {/* RIGHT PANEL */}
                        <Box flex={2} display={'flex'} bgcolor={appColor.seconderyColor} sx={{ borderTopLeftRadius: '10vw' }}>
                            <Box flex={1} sx={{ borderTopLeftRadius: '10vw', m: 1 }}>
                                <Box height={1} color={appColor.white}>
                                    <AnimatePresence mode="wait">
                                        <motion.div
                                            key={patient.key + (locked ? '-locked' : '-open')}
                                            initial={{ opacity: 0, x: 10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: -10 }}
                                        >
                                            {/* <Typography sx={{ whiteSpace: 'pre-line', }} pl={'5vw'} pt={'5vh'} fontSize={{ md: '3vh', xs: '2vw' }}>
                        {caseText}
                      </Typography> */}
                                            <img
                                                src={asset(main_body)}
                                                alt="case-body"
                                                style={{ width: '100%', height: 'auto', display: 'block', paddingLeft: "5vw", paddingTop: '5vh' }}
                                            />
                                        </motion.div>
                                    </AnimatePresence>

                                    <Box display={'flex'} height={1} width={1}>
                                        <Box display={'flex'} sx={{ position: 'absolute', bottom: '5vh', zIndex: 100, }}>
                                            <Box width={"5vw"}></Box>
                                            <DropZone
                                                boxUrl={asset('box_blank')}
                                                data={slots.slot1}
                                                status={slotJudge.slot1}
                                                locked={locked}
                                                onDragOver={onDragOver}
                                                onDrop={dropIntoSlot('slot1')}
                                                onClear={() => clearSlot('slot1')}
                                                onDragStartFromSlot={onDragStartCommon}
                                            />
                                            <Box width={'2vw'} />
                                            <DropZone
                                                boxUrl={asset('box_blank')}
                                                data={slots.slot2}
                                                status={slotJudge.slot2}
                                                locked={locked}
                                                onDragOver={onDragOver}
                                                onDrop={dropIntoSlot('slot2')}
                                                onClear={() => clearSlot('slot2')}
                                                onDragStartFromSlot={onDragStartCommon}
                                            />
                                            {isAnyWrong ? (
                                                <img
                                                    src={asset('wrong')}
                                                    alt="Wrong"
                                                    style={{ width: '5vw', height: '5vw', marginLeft: '1vw', alignSelf: 'center' }}
                                                />
                                            ) : isAllCorrect ? (
                                                <img
                                                    src={asset('correct')}
                                                    alt="Correct"
                                                    style={{ width: '5vw', height: '5vw', marginLeft: '2vw', alignSelf: 'center' }}
                                                />
                                            ) : (
                                                <Box width="5vw" />
                                            )}

                                        </Box>
                                    </Box>
                                </Box>
                            </Box>

                            <Box flex={1}>
                                <Box position={'absolute'} top={'10vh'} zIndex={100}>
                                    <AnimatePresence mode="wait">
                                        <motion.img
                                            key={`pic-${patient.key}${isAllCorrect ? "_correct_photo" : isAnyWrong ? "_wrong_photo" : ""}`}
                                            src={asset(`${patient.key}${isAllCorrect ? "_correct_photo" : isAnyWrong ? "_wrong_photo" : ""}`)}
                                            alt={patient.name}
                                            initial={{ opacity: 0, scale: 0.98, y: 10 }}
                                            animate={{ opacity: 1, scale: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.98, y: -10 }}
                                            transition={{ duration: 0.35 }}
                                            
                                            style={{ height: '100vh', width: '100vw' }}
                                        />
                                    </AnimatePresence>

                                </Box>
                                {(isAllCorrect || isAnyWrong) && (
                                    <Box position="absolute" zIndex={140} top="40vh" right="20vw">
                                        <motion.img
                                            src={asset('main_logo')}
                                            alt="Result"
                                            style={{
                                                width: '18vw',
                                                pointerEvents: 'none',
                                                // green when all correct, red when any wrong
                                                filter: isAllCorrect
                                                    ? 'drop-shadow(0 0 12px rgba(0,255,0,0.8)) drop-shadow(0 0 24px rgba(0,255,0,0.45))'
                                                    : 'drop-shadow(0 0 12px rgba(255,0,0,0.8)) drop-shadow(0 0 24px rgba(255,0,0,0.45))',
                                            }}
                                            initial={{ opacity: 0, scale: 0.9, y: 12, rotate: -4 }}
                                            animate={{ opacity: 1, scale: 1.04, y: -8, rotate: 4 }}
                                            transition={{
                                                // fade-in once
                                                opacity: { duration: 0.35, ease: 'easeOut' },
                                                // endless “super” motion (no spring to avoid keyframe limits)
                                                scale: { type: 'tween', duration: 1.6, ease: 'easeInOut', repeat: Infinity, repeatType: 'reverse' },
                                                y: { type: 'tween', duration: 2.0, ease: 'easeInOut', repeat: Infinity, repeatType: 'reverse' },
                                                rotate: { type: 'tween', duration: 2.2, ease: 'easeInOut', repeat: Infinity, repeatType: 'reverse' },
                                            }}
                                        />
                                    </Box>
                                )}


                            </Box>
                        </Box>
                    </Box>
                </Box>
            </BackgroundImage>
        </OrientationGate>
    );
}
