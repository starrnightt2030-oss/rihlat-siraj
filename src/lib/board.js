// وضع الشاشة الكبيرة (الشاشات التفاعلية في الفصل والحلقة، ويندوز):
// - بيشتغل لوحده على أي شاشة عرضية كبيرة في المتصفح، أو لما برنامج التشغيل يفتح الرابط بـ ?board=1
// - كل حاجة بتتكبّر بنسبة ارتفاع الشاشة (عشان الأطفال يشوفوا من بعيد) والتطبيق بياخد عرض الشاشة كله
// - القوائم اللي عمودين بتبقى ٤، واللي ٣ بتبقى ٦ (في style.css تحت html.board)
import { Capacitor } from '@capacitor/core';

const KEY = 'siraj-board';
const native = Capacitor.isNativePlatform();

export function boardPref() { try { return localStorage.getItem(KEY); } catch (e) { return null; } } // '1' دايمًا، '0' أبدًا، null تلقائي
export function setBoardPref(v) { try { v == null ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, v); } catch (e) {} apply(); }

const auto = () => innerWidth >= 1200 && innerHeight >= 650 && innerWidth > innerHeight * 1.2;
export const isBoard = () => !native && (boardPref() === '1' || (boardPref() !== '0' && auto()));

function apply() {
  const h = document.documentElement;
  if (!isBoard()) { h.classList.remove('board'); h.style.removeProperty('zoom'); return; }
  h.classList.add('board');
  // المحتوى متصمم لارتفاع ~٨٠٠ بكسل: بنكبّره لحد ما يملا ارتفاع الشاشة (شاشة 4K بتتكبّر أكتر)
  h.style.zoom = String(Math.max(1, Math.min(3, innerHeight / 800)));
}

export function startBoard() {
  if (native) return;
  try { const q = new URLSearchParams(location.search).get('board'); if (q === '1' || q === '0') localStorage.setItem(KEY, q); } catch (e) {}
  apply();
  addEventListener('resize', apply);
  // لمس الشاشات الكبيرة: من غير قائمة الضغط المطوّل، ومن غير تكبير بالصباعين أو بعجلة الماوس مع Ctrl
  addEventListener('contextmenu', (e) => { if (isBoard()) e.preventDefault(); });
  addEventListener('wheel', (e) => { if (e.ctrlKey && isBoard()) e.preventDefault(); }, { passive: false });
  addEventListener('keydown', (e) => { if (e.ctrlKey && ['+', '-', '=', '0'].includes(e.key) && isBoard()) e.preventDefault(); });
  // تطبيق ويب قابل للتثبيت (Edge / Chrome) + يشتغل أسرع ويحفظ الصور والأصوات
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js').catch(() => {});
}

export const isFull = () => !!document.fullscreenElement;
export function toggleFull() {
  if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  else document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {});
}
