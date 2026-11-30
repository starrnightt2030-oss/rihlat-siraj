// زرار ملء الشاشة في وضع الشاشة الكبيرة (فوق على الشمال، باهت عشان مايلفتش نظر الأطفال)
import { useEffect, useState } from 'react';
import { isBoard, isFull, toggleFull } from '../lib/board';

export default function BoardButton() {
  const [, set] = useState(0);
  useEffect(() => { const f = () => set((x) => x + 1); document.addEventListener('fullscreenchange', f); addEventListener('resize', f); return () => { document.removeEventListener('fullscreenchange', f); removeEventListener('resize', f); }; }, []);
  if (!isBoard() || !document.fullscreenEnabled) return null;
  const full = isFull();
  return (
    <button className="board-fs" onClick={toggleFull} aria-label={full ? 'الخروج من ملء الشاشة' : 'ملء الشاشة'} title={full ? 'الخروج من ملء الشاشة' : 'ملء الشاشة'}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        {full ? <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" /> : <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />}
      </svg>
    </button>
  );
}
