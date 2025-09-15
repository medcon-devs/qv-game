// pages/game_autro.tsx
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Box } from '@mui/material';
import OrientationGate from '@/components/OrientationGate';
import BackgroundImage from '@/components/BackgroundImage';
import ImageButton from '@/components/ImageButton';
import { useRouter } from 'next/router'; // <- use pages router here

type PatientKey = 'sara' | 'fares' | 'amira';
type PerPatientScore = Record<PatientKey, 0 | 1>;
type WrongPick = { patient: PatientKey; pid: string; img: string };

type GameResult = {
  totalScore: number;
  perPatient: PerPatientScore;
  wrongSelections: WrongPick[];
};

type QVUser = { name: string; email: string; savedAt: number };

const API_BASE = 'https://qv.medcon.ae/backend/public/api';

export default function GameAutro() {
  const router = useRouter();
  const [user, setUser] = useState<QVUser | null>(null);
  const [result, setResult] = useState<GameResult | null>(null);
  const submittedRef = useRef(false); // guard to avoid double-submit

  // Load from localStorage (client only)
  useEffect(() => {
    try {
      const u = localStorage.getItem('qv_user');
      if (u) setUser(JSON.parse(u) as QVUser);
    } catch {}
    try {
      const r = localStorage.getItem('qv_game_result');
      if (r) setResult(JSON.parse(r) as GameResult);
    } catch {}
  }, []);

  // Silent submit on mount when we have user+result
  useEffect(() => {
    if (!user || !result) return;
    if (submittedRef.current) return;
    submittedRef.current = true;

    // Build payload to match Laravel /submit-game
    const payload = {
      user, // { name, email, savedAt }
      total: result.totalScore,
      perPatient: result.perPatient, // { sara, fares, amira }
      wrong_picks: result.wrongSelections.map(w => ({
        patient: w.patient,
        pid: w.pid,
        img: w.img,
      })),
      // started_at/endat/ip are optional; backend will infer ip & started_at if needed
    };

    (async () => {
      try {
        const res = await fetch(`${API_BASE}/submit-game`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          // keep it fire-and-forget style; no UI changes
        });
        const json = await res.json().catch(() => null);
        console.log('submit-game ->', res.status, json);
      } catch (err) {
        console.log('submit-game error:', err);
      }
    })();
  }, [user, result]);

  // Auto-redirect after 6s
  const navigateToResult = useCallback(() => {
    router.push('/result');
  }, [router]);

  useEffect(() => {
    const t = setTimeout(navigateToResult, 6000);
    return () => clearTimeout(t);
  }, [navigateToResult]);

  return (
    <OrientationGate>
      <BackgroundImage image="product_bk" with_info={false}>
        <Box sx={{ position: 'relative', width: '100vw', height: {md:'100vh',xs:"100dvh"} }}>
          <ImageButton
            position="absolute"
            right={-10}
            top={'8vh'}
            imageKey="next_btn"
            width="22vw"
            height="8vh"
            onClick={() => router.push('/result')}
          />
        </Box>
      </BackgroundImage>
    </OrientationGate>
  );
}
