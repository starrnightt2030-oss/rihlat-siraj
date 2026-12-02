import { syncReminders } from '../lib/remind';
import { ReciterSheet } from '../components/Reciter';
import { reciterById } from '../data/reciters';
import { useMemo, useState } from 'react';
import Sky from '../components/Sky';
import { Btn, IconBtn, I } from '../components/ui';
import { useStore } from '../store';
import { ALL_CARDS } from '../data/units';
import { A, ar } from '../lib/asset';
import { VERSION } from '../lib/update';
import { parentGate } from '../lib/parentGate';

function ReciterRow() {
  const [o, setO] = useState(false);
  const st = useStore((s) => s.settings);
  return (<><button type="button" onClick={() => setO(true)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '12px 4px', border: 0, background: 'transparent', fontFamily: 'inherit', fontSize: 17, fontWeight: 800, color: '#26336B', cursor: 'pointer' }}><span>القارئ ووضع المعلّم</span><span style={{ color: '#2A6FBB' }}>{reciterById(st.reciter).name}{st.teach ? ' · المعلّم' : ''} ‹</span></button><ReciterSheet open={o} onClose={() => setO(false)} /></>);
}

// تقرير الأسبوع: ملخص كل اللي الطفل اتعلمه، مع زرار مشاركة (واتساب مثلًا)
function WeekReport({ s }) {
  const t = new Date();
  const week = Array.from({ length: 7 }, (_, k) => { const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() - k); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; });
  const active = week.filter((d) => (s.days || []).includes(d)).length;
  let streak = 0; for (const d of week) { if ((s.days || []).includes(d)) streak++; else if (streak || d !== week[0]) break; }
  const rows = [
    ['📅', 'أيام دخل فيها الأسبوع ده', `${ar(active)} من ٧`],
    ['🔥', 'أيام ورا بعض', ar(streak)],
    ['🔤', 'دروس القاعدة النورانية', `${ar((s.qaida || []).length)} من ١٢`],
    ['📖', 'سور حفظها (حفّظني)', ar((s.hifz || []).length)],
    ['📜', 'أبواب تحفة الأطفال', `${ar((s.tuhfa || []).length)} من ١٠`],
    ['💬', 'أحاديث حفظها', `${ar((s.hdone || []).length)} من ٤٠`],
    ['✨', 'أسماء الله اللي عرفها', `${ar((s.asmaSeen || []).length)} من ٩٩`],
    ['⭐', 'النجوم', ar(s.stars || 0)],
  ];
  const share = async () => {
    const txt = `تقرير ${s.profile?.name || 'الطفل'} في رحلة سراج 🌟\n` + rows.map((r) => `${r[0]} ${r[1]}: ${r[2]}`).join('\n');
    if (!parentGate()) return;
    try { if (navigator.share) await navigator.share({ text: txt }); else { await navigator.clipboard.writeText(txt); alert('اتنسخ التقرير'); } } catch (e) {}
  };
  return (
    <div className="card" style={{ position: 'relative', padding: 16, display: 'flex', flexDirection: 'column', gap: 6 }}>
      <h2 style={{ fontSize: 20, fontWeight: 800 }}>تقرير الأسبوع</h2>
      {rows.map((r) => <div key={r[1]} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, padding: '6px 0', borderBottom: '2px solid #F6F7FB', fontWeight: 700 }}><span>{r[0]} {r[1]}</span><span style={{ color: '#2D9C4A' }}>{r[2]}</span></div>)}
      <button type="button" onClick={share} style={{ marginTop: 6, borderRadius: 16, padding: 12, border: 0, background: '#2FB383', color: '#fff', fontFamily: 'inherit', fontSize: 16, fontWeight: 800, cursor: 'pointer' }}>مشاركة التقرير</button>
    </div>
  );
}

export default function Parent({ go, back }) {
  const s = useStore();
  const [a, b] = useMemo(() => [3 + Math.floor(Math.random() * 6), 2 + Math.floor(Math.random() * 7)], []);
  const [ans, setAns] = useState('');
  const [open, setOpen] = useState(false);
  const [sure, setSure] = useState(false);
  const all = Object.fromEntries(ALL_CARDS.map((c) => [c.id, c]));
  const Toggle = ({ k, t }) => (
    <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '12px 4px', borderBottom: '2px solid #F1F4FA', fontSize: 18, fontWeight: 700 }}>
      {t}
      <input type="checkbox" checked={k === 'remind' ? s.settings.remind !== false : !!s.settings[k]} onChange={(e) => { s.setSetting(k, e.target.checked); if (k === 'remind') setTimeout(syncReminders, 50); }} style={{ width: 28, height: 28, accentColor: '#1EC8BE' }} />
    </label>
  );
  return (
    <div className="screen" style={{ gap: 14 }}>
      <Sky tone="mint" />
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 10 }}>
        <IconBtn icon={I.back} label="رجوع" onClick={back} />
        <h1 style={{ fontSize: 28, fontWeight: 800 }}>ركن ولي الأمر</h1>
      </div>
      {!open ? (
        <div className="card" style={{ position: 'relative', padding: 18, display: 'flex', flexDirection: 'column', gap: 12, textAlign: 'center' }}>
          <p style={{ fontSize: 18, fontWeight: 700 }}>المكان ده للكبار. حل المسألة دي:</p>
          <p style={{ fontSize: 40, fontWeight: 800 }}>{ar(a)} × {ar(b)} = ؟</p>
          <input inputMode="numeric" value={ans} onChange={(e) => setAns(e.target.value.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)))} aria-label="الإجابة"
            style={{ height: 60, borderRadius: 18, border: '3px solid #FFE08A', fontSize: 28, fontWeight: 800, textAlign: 'center', color: '#22306A' }} />
          <Btn className="block" tone="teal" disabled={Number(ans) !== a * b} onClick={() => setOpen(true)}>دخول</Btn>
        </div>
      ) : (
        <>
          <div className="card" style={{ position: 'relative', padding: 16, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <h2 style={{ fontSize: 21, fontWeight: 800 }}>تقدّم {s.profile?.name || 'الطفل'}</h2>
            <p style={{ fontWeight: 700, color: '#5D6CA0' }}>السن: {s.profile?.age ? ar(s.profile.age.replace('-', ' – ')) : '—'} · النجوم: {ar(s.stars)} · النور: {ar(s.light)}</p>
            {Object.entries(all).map(([id, l]) => (
              <div key={id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '2px solid #F6F7FB', fontWeight: 700 }}>
                <span>{l.title}</span><span style={{ color: id in s.done ? '#2D9C4A' : '#9AA5C6' }}>{id in s.done ? '★'.repeat(s.done[id]) : 'لسه'}</span>
              </div>
            ))}
          </div>
          <div className="card" style={{ position: 'relative', padding: 16 }}>
            <h2 style={{ fontSize: 19, fontWeight: 800, marginBottom: 8 }}>آخر ٧ أيام</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 6, textAlign: 'center' }}>
              {Array.from({ length: 7 }).map((_, k) => {
                const t = new Date(); const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() - 6 + k);
                const on = (s.days || []).includes(`${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`);
                return <div key={k} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                  <span style={{ width: 34, height: 34, borderRadius: 17, background: on ? '#2FB383' : '#EEF1F7', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>{on ? '✓' : ''}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#6D7896' }}>{['أحد', 'اتنين', 'تلات', 'أربع', 'خميس', 'جمعة', 'سبت'][d.getDay()]}</span></div>;
              })}
            </div>
          </div>
          <WeekReport s={s} />
          <div className="card" style={{ position: 'relative', padding: '4px 16px' }}>
            <Toggle k="sound" t="أصوات التطبيق" />
            <Toggle k="voice" t="صوت سراج (قراءة الكلام)" />
            <Toggle k="quran" t="تلاوة الشيخ للآيات" />
            <Toggle k="remind" t="تذكير الأذكار (الصبح والمسا والنوم)" />
            <ReciterRow />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, padding: '10px 4px' }}>
              <span style={{ fontSize: 17, fontWeight: 800 }}>سرعة كلام سراج</span>
              <div style={{ display: 'flex', gap: 4 }}>{[[0.75, 'بطيء'], [0.85, 'هادي'], [1, 'عادي']].map(([v, t]) => <button key={v} type="button" onClick={() => s.setSetting('vrate', v)} style={{ border: 0, borderRadius: 12, padding: '4px 10px', fontFamily: 'inherit', fontWeight: 800, cursor: 'pointer', color: (s.settings.vrate || 0.85) === v ? '#fff' : '#2A6FBB', background: (s.settings.vrate || 0.85) === v ? '#3A8FE0' : '#EAF2FD' }}>{t}</button>)}</div>
            </div>
            <Toggle k="motion" t="الحركة والمؤثرات" />
          </div>
          <div className="card" style={{ position: 'relative', padding: 14, fontSize: 15, lineHeight: 1.7, color: '#5D6CA0', fontWeight: 600 }}>
            المحتوى الشرعي مكتوب بلغة مبسّطة للأطفال، والآيات منقولة بنصّها مع ذكر السورة ورقم الآية. الأحاديث مكتوب معاها مصدرها، والتلاوة بصوت ٥ قرّاء يختار منهم الطفل (العفاسي، الحصري، السديس، الشاطري، الدوسري). رقم النسخة: <bdi dir="ltr">{VERSION}</bdi>. التطبيق لا يجسّد الأنبياء ولا الصحابة ولا الملائكة، ولا يعاقب الطفل على الغياب.
          </div>
          <div className="card" style={{ position: 'relative', padding: '18px 14px', textAlign: 'center', background: 'linear-gradient(160deg, #FFF8E6, #FFFFFF 55%, #EAF6FF)', border: '3px solid #FFE08A', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
            <img src={A('characters/siraj/face_happy')} alt="" style={{ width: 64, height: 64, objectFit: 'contain' }} />
            <div style={{ fontSize: 22, fontWeight: 800, color: '#E39400' }}>رحلة سراج</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#5D6CA0' }}>تم تصميم وتطوير التطبيق بواسطة</div>
            <div dir="ltr" style={{ fontSize: 22, fontWeight: 800, color: '#22306A', letterSpacing: 0.5 }}>Mohamed Eldawly</div>
            <div style={{ width: 60, height: 3, borderRadius: 2, background: '#FFC233', margin: '6px 0' }} />
            <div style={{ fontSize: 13, fontWeight: 700, color: '#6D7896' }}>الإصدار <bdi dir="ltr">{VERSION}</bdi> · صدقة جارية — ادعولنا 🤍</div>
          </div>
          <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Btn className="block" tone="white" onClick={() => { s.setProfile(null); go('onboard'); }}>تغيير بيانات الطفل</Btn>
            {!sure ? <Btn className="block" tone="coral" onClick={() => setSure(true)}>مسح كل التقدّم</Btn>
              : <Btn className="block" tone="coral" onClick={() => { s.reset(); go('splash'); }}>متأكد؟ اضغط تاني للمسح</Btn>}
          </div>
        </>
      )}
    </div>
  );
}
