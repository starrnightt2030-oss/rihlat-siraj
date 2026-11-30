// بيحوّل windows/setup.ps1 لملف .cmd واحد بيتشغّل بدبل كليك (الأمر جوّاه متشفّر Base64 عشان العربي مايبوظش في cmd)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const ps = readFileSync(new URL('../windows/setup.ps1', import.meta.url), 'utf8');
const enc = Buffer.from(ps, 'utf16le').toString('base64');
const cmd = '@echo off\r\nrem Rihlat Siraj - Windows / interactive screen setup: creates a full-screen shortcut (Chrome or Edge) on the Desktop and Start menu.\r\n' +
  'powershell -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -EncodedCommand ' + enc + '\r\n';
if (cmd.length > 8000) throw new Error('cmd too long: ' + cmd.length);
mkdirSync(new URL('../public/windows/', import.meta.url), { recursive: true });
writeFileSync(new URL('../public/windows/Rihlat-Siraj-Setup.cmd', import.meta.url), cmd);
console.log('windows setup:', cmd.length, 'chars');
