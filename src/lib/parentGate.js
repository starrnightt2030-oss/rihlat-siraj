// بوابة الوالدين: قبل أي حاجة بتطلع برّه التطبيق (مشاركة شهادة أو تقرير) بنسأل سؤال حساب للكبار
// (مطلوب لتطبيقات الأطفال في جوجل بلاي — سياسة العائلات)
const AR = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
export function parentGate() {
  const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4);
  const v = window.prompt(`للكبار بس 👨‍👩‍👧\nاكتب ناتج ${AR(a)} × ${AR(b)} عشان تكمّل:`);
  if (v == null) return false;
  const n = +String(v).trim().replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  if (n === a * b) return true;
  window.alert('الإجابة مش صح — اطلب من بابا أو ماما');
  return false;
}
