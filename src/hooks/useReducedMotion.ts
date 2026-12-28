import { useEffect, useState } from 'react';
import { useProgressStore } from '../store/useProgressStore';
import type { ReduceMotionPref } from '../types';

export function useEffectsTier(): ReduceMotionPref {
  const reduceMotionPref = useProgressStore((s) => s.appSettings.reduceMotion);
  const [systemReduced, setSystemReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (event: MediaQueryListEvent) => setSystemReduced(event.matches);
    setSystemReduced(mq.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  if (systemReduced || reduceMotionPref === 'none') return 'none';
  if (reduceMotionPref === 'minimal') return 'minimal';
  return 'full';
}

export function useReducedMotion(): boolean {
  return useEffectsTier() !== 'full';
}
