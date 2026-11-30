// رحلة سراج — برنامج ويندوز للشاشات التفاعلية.
// بيفتح التطبيق ملء الشاشة في Chrome (أو Edge) من غير شريط عنوان، بملف إعدادات خاص بيه (عشان إذن المايك يتحفظ).
// أول مرة: بينسخ نفسه لـ %LOCALAPPDATA%\RihlatSiraj ويعمل اختصار على سطح المكتب وفي قائمة ابدأ.
// بيتبني على GitHub Actions (windows-exe.yml) بـ csc اللي في ويندوز، من غير أي مكتبات خارجية.
using System;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Reflection;
using System.Windows.Forms;

[assembly: AssemblyTitle("رحلة سراج")]
[assembly: AssemblyProduct("رحلة سراج")]
[assembly: AssemblyVersion("1.0.0.0")]

static class Program
{
    const string Site = "https://starrnightt2030-oss.github.io/rihlat-siraj/";
    const string Name = "رحلة سراج";

    [STAThread]
    static int Main(string[] args)
    {
        bool check = args.Length > 0 && args[0] == "--check"; // اختبار GitHub Actions: من غير رسايل ولا فتح المتصفح
        string dir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "RihlatSiraj");
        Directory.CreateDirectory(dir);

        string exe = FindBrowser();
        if (exe == null)
        {
            if (!check) MessageBox.Show("لازم يكون Google Chrome أو Microsoft Edge متثبّت على الجهاز.\nثبّت Chrome من google.com/chrome وبعدين افتح البرنامج تاني.", Name, MessageBoxButtons.OK, MessageBoxIcon.Warning, MessageBoxDefaultButton.Button1, MessageBoxOptions.RtlReading | MessageBoxOptions.RightAlign);
            Console.WriteLine("NO BROWSER");
            return 1;
        }

        bool first = Install(dir);
        string profile = Path.Combine(dir, "profile");
        string flags = "--app=" + Site + "?board=1 --start-fullscreen --user-data-dir=\"" + profile + "\" --autoplay-policy=no-user-gesture-required --no-first-run --no-default-browser-check --disable-pinch --overscroll-history-navigation=0 --disable-features=TranslateUI --lang=ar";

        if (check) { Console.WriteLine("OK " + exe + " | first=" + first); return 0; }
        if (first)
            MessageBox.Show("أهلًا بك في رحلة سراج!\n\nاتعمل اختصار «" + Name + "» على سطح المكتب وفي قائمة ابدأ.\nأول مرة هيطلب الإذن باستخدام المايك: اضغط «سماح» عشان التسميع بالصوت يشتغل.\n\nللخروج: Alt + F4", Name, MessageBoxButtons.OK, MessageBoxIcon.Information, MessageBoxDefaultButton.Button1, MessageBoxOptions.RtlReading | MessageBoxOptions.RightAlign);
        Process.Start(new ProcessStartInfo(exe, flags) { UseShellExecute = false, WorkingDirectory = dir });
        return 0;
    }

    // Chrome الأول (التعرّف على الكلام العربي فيه أدق)، وبعده Edge
    static string FindBrowser()
    {
        string pf = Environment.GetEnvironmentVariable("ProgramFiles") ?? "";
        string pf86 = Environment.GetEnvironmentVariable("ProgramFiles(x86)") ?? "";
        string la = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
        string[] c = {
            Path.Combine(pf, @"Google\Chrome\Application\chrome.exe"),
            Path.Combine(pf86, @"Google\Chrome\Application\chrome.exe"),
            Path.Combine(la, @"Google\Chrome\Application\chrome.exe"),
            Path.Combine(pf86, @"Microsoft\Edge\Application\msedge.exe"),
            Path.Combine(pf, @"Microsoft\Edge\Application\msedge.exe"),
        };
        foreach (var p in c) if (p.Length > 0 && File.Exists(p)) return p;
        return null;
    }

    // بينسخ البرنامج لمكانه الدائم ويعمل الاختصارات (لو مش موجودة أو البرنامج اتحدّث)
    static bool Install(string dir)
    {
        string self = Assembly.GetExecutingAssembly().Location;
        string target = Path.Combine(dir, "RihlatSiraj.exe");
        bool first = false;
        try
        {
            if (!string.Equals(Path.GetFullPath(self), Path.GetFullPath(target), StringComparison.OrdinalIgnoreCase))
            {
                if (!File.Exists(target)) first = true;
                File.Copy(self, target, true);
            }
        }
        catch { target = self; }
        string ico = Path.Combine(dir, "siraj.ico");
        if (!File.Exists(ico))
        {
            try { ServicePointManager.SecurityProtocol = (SecurityProtocolType)3072; new WebClient().DownloadFile(Site + "siraj.ico", ico); } catch { }
        }
        string[] places = {
            Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), @"Microsoft\Windows\Start Menu\Programs"),
        };
        foreach (var p in places)
        {
            try
            {
                string final = Path.Combine(p, Name + ".lnk");
                if (File.Exists(final) && !first) continue;
                first = first || !File.Exists(final);
                // WScript.Shell مابيحفظش اختصار باسم عربي، فبنحفظه باسم إنجليزي وبعدين نغيّر الاسم
                string tmp = Path.Combine(p, "RihlatSiraj-tmp.lnk");
                Type t = Type.GetTypeFromProgID("WScript.Shell");
                object sh = Activator.CreateInstance(t);
                object lnk = t.InvokeMember("CreateShortcut", BindingFlags.InvokeMethod, null, sh, new object[] { tmp });
                Type lt = lnk.GetType();
                lt.InvokeMember("TargetPath", BindingFlags.SetProperty, null, lnk, new object[] { target });
                lt.InvokeMember("WorkingDirectory", BindingFlags.SetProperty, null, lnk, new object[] { dir });
                lt.InvokeMember("Description", BindingFlags.SetProperty, null, lnk, new object[] { "Rihlat Siraj" });
                lt.InvokeMember("IconLocation", BindingFlags.SetProperty, null, lnk, new object[] { (File.Exists(ico) ? ico : target) + ",0" });
                lt.InvokeMember("Save", BindingFlags.InvokeMethod, null, lnk, null);
                if (File.Exists(final)) File.Delete(final);
                File.Move(tmp, final);
            }
            catch (Exception e) { Console.WriteLine("shortcut: " + e.Message); }
        }
        return first;
    }
}
