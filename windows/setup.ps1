# سكربت تثبيت «رحلة سراج» على ويندوز (الشاشات التفاعلية): بيعمل اختصار بيفتح التطبيق ملء الشاشة في Chrome أو Edge
# بيتحوّل لملف public/windows/Rihlat-Siraj-Setup.cmd بـ: node scripts/build-windows.mjs
$ErrorActionPreference = 'SilentlyContinue'
$site = 'https://starrnightt2030-oss.github.io/rihlat-siraj/'
$url = $site + '?board=1'
$name = 'رحلة سراج'
$dir = Join-Path $env:LOCALAPPDATA 'RihlatSiraj'
New-Item -ItemType Directory -Force -Path $dir | Out-Null
$ico = Join-Path $dir 'siraj.ico'
try { [Net.ServicePointManager]::SecurityProtocol = 'Tls12'; Invoke-WebRequest ($site + 'siraj.ico') -OutFile $ico -UseBasicParsing } catch {}
# كروم الأول (التعرّف على الكلام العربي فيه أدق)، وبعده إيدج
$cands = @(
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
  "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe"
)
$exe = $cands | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $exe) {
  Add-Type -AssemblyName PresentationFramework
  [System.Windows.MessageBox]::Show('لازم يكون Google Chrome أو Microsoft Edge متثبّت على الجهاز. ثبّت Chrome من google.com/chrome وبعدين شغّل الملف ده تاني.', $name) | Out-Null
  exit 1
}
$prof = Join-Path $dir 'profile'
$flags = "--app=$url --start-fullscreen --user-data-dir=`"$prof`" --autoplay-policy=no-user-gesture-required --no-first-run --no-default-browser-check --disable-pinch --overscroll-history-navigation=0 --disable-features=TranslateUI --lang=ar"
$ws = New-Object -ComObject WScript.Shell
$places = @([Environment]::GetFolderPath('Desktop'), (Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs'))
foreach ($p in $places) {
  # WScript.Shell مابيحفظش اختصار باسم عربي، فبنحفظه باسم إنجليزي وبعدين نغيّر الاسم
  $tmp = Join-Path $p 'RihlatSiraj-tmp.lnk'
  $s = $ws.CreateShortcut($tmp)
  $s.TargetPath = $exe; $s.Arguments = $flags; $s.WorkingDirectory = $dir; $s.Description = 'Rihlat Siraj'
  if (Test-Path $ico) { $s.IconLocation = $ico }
  $s.Save()
  $final = Join-Path $p "$name.lnk"
  if (Test-Path -LiteralPath $final) { Remove-Item -LiteralPath $final -Force }
  if (Test-Path $tmp) { Move-Item -LiteralPath $tmp -Destination $final -Force }
}
if ($env:CI) { Write-Output "OK $exe"; exit 0 } # اختبار GitHub Actions: من غير رسايل ولا فتح البرنامج
Add-Type -AssemblyName PresentationFramework
[System.Windows.MessageBox]::Show("تم! اتعمل اختصار «$name» على سطح المكتب وفي قائمة ابدأ.`n`nأول مرة هيطلب الإذن باستخدام المايك: اضغط «سماح» عشان التسميع بالصوت يشتغل.`n`nللخروج: Alt + F4", $name) | Out-Null
Start-Process -FilePath $exe -ArgumentList $flags
