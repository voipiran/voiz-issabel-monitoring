(function () {
    'use strict';
    if (new URLSearchParams(window.location.search).get('lang') !== 'fa') return;
    document.documentElement.lang = 'fa';
    document.documentElement.dir = 'rtl';
    var labels = {
        'Offline':'آفلاین','Registered':'رجیستر شده','Registering':'در حال اتصال',
        'Failed':'خطا','Reconnecting':'اتصال مجدد','Network offline':'شبکه قطع است',
        'Active call':'تماس فعال','Back':'بازگشت','Dialpad':'شماره‌گیر','Ready':'آماده',
        'Enter number...':'شماره را وارد کنید','Redial':'تماس مجدد','Send message':'ارسال پیام',
        'Mic':'میکروفون','Audio':'صدا','Hold':'انتظار','Transfer':'انتقال','Keypad':'شماره‌گیر',
        'Mute':'قطع صدا','Record':'ضبط','Consult':'مشاوره','Conf':'کنفرانس','Transfer Call':'انتقال تماس',
        'Blind Transfer':'انتقال مستقیم','Consult Transfer':'انتقال با مشاوره','Cancel':'لغو',
        'Consult transfer':'انتقال با مشاوره','Destination ready':'مقصد آماده است',
        'Complete Transfer':'تکمیل انتقال','Cancel Transfer':'لغو انتقال',
        'Contacts':'مخاطبان','Add':'افزودن','Call Logs':'سوابق تماس','Grouped':'گروه‌بندی',
        'Settings':'تنظیمات','Audio devices':'تجهیزات صوتی','Microphone, speaker and ringtone':'میکروفون، بلندگو و زنگ',
        'Microphone':'میکروفون','Speaker':'بلندگو','Ringtone':'زنگ تماس',
        'Speaker selection not supported by this browser.':'این مرورگر از انتخاب بلندگو پشتیبانی نمی‌کند.',
        'Refresh devices':'به‌روزرسانی تجهیزات','Test speaker':'تست بلندگو','Test ringtone':'تست زنگ',
        'SIP account':'حساب SIP','Stored locally in this browser.':'ذخیره در همین مرورگر.',
        'Setup mode':'نوع تنظیمات','Quick setup':'تنظیم سریع','Advanced setup':'تنظیم پیشرفته',
        'SIP profile':'پروفایل SIP','Current settings':'تنظیمات فعلی','Profile name':'نام پروفایل',
        'Load Profile':'بارگذاری پروفایل','Save Profile':'ذخیره پروفایل','Delete Profile':'حذف پروفایل',
        'PBX Host':'آدرس مرکز تلفن','Extension':'شماره داخلی','Display Name':'نام نمایشی','Password':'رمز عبور',
        'Quick setup uses wss://PBX-HOST:8089/ws and builds the SIP URI automatically.':'در تنظیم سریع، آدرس وب‌سوکت با پورت ۸۰۸۹ و مسیر /ws به‌صورت خودکار ساخته می‌شود.',
        'Company Website':'وب‌سایت شرکت','SIP Domain':'دامنه SIP','WebSocket URL':'آدرس WebSocket','SIP URI':'نشانی SIP',
        'STUN URLs':'آدرس‌های STUN','One URL per line. Leave empty when STUN is not required.':'هر آدرس در یک خط. اگر STUN لازم نیست، خالی بگذارید.',
        'TURN URLs':'آدرس‌های TURN','TURN Username':'نام کاربری TURN','TURN Credential':'رمز TURN',
        'SIP session timers':'زمان‌بندی نشست SIP','Keep long-running calls synchronized with the SIP server.':'همگام‌سازی تماس‌های طولانی با سرور SIP.',
        'Remember password':'ذخیره رمز عبور','Turn off to keep the SIP password only for this browser session.':'با غیرفعال کردن، رمز فقط در نشست فعلی مرورگر نگهداری می‌شود.',
        'Save and connect':'ذخیره و اتصال','Automatic server':'سرور خودکار','Save Settings':'ذخیره تنظیمات','Configuration file':'فایل تنظیمات','Include password in export':'درج رمز در خروجی',
        'Disabled by default.':'به‌صورت پیش‌فرض غیرفعال است.','Import JSON':'ورود JSON','Export JSON':'خروجی JSON',
        'Call behavior':'رفتار تماس','Auto answer, line switching and theme':'پاسخ خودکار، تغییر خط و پوسته',
        'Auto answer':'پاسخ خودکار','Automatically answer incoming calls.':'پاسخ خودکار به تماس‌های ورودی.',
        'Auto record calls':'ضبط خودکار تماس','Record answered calls locally in this browser session.':'ضبط تماس‌های پاسخ داده شده در نشست مرورگر.',
        'Local recording is stored only in this browser session unless downloaded.':'ضبط محلی در نشست مرورگر ذخیره می‌شود، مگر اینکه دانلود شود.',
        'Auto hold on line switch':'انتظار خودکار هنگام تغییر خط','Hold the active call when switching lines.':'هنگام تغییر خط، تماس فعال در انتظار قرار می‌گیرد.',
        'Theme':'پوسته','Light':'روشن','Dark':'تیره','Telephony preferences':'تنظیمات تلفنی',
        'Defaults, routing and optional modules':'پیش‌فرض‌ها، مسیریابی و ماژول‌ها','Default transfer method':'روش پیش‌فرض انتقال',
        'Blind transfer':'انتقال مستقیم','Attended transfer':'انتقال با مشاوره','Call waiting':'انتظار تماس',
        'Accept a second incoming call while another call is active.':'پذیرش تماس ورودی دوم هنگام مکالمه.',
        'Profile ringtone':'زنگ پروفایل','Classic ringtone':'زنگ کلاسیک','Silent':'بی‌صدا','Dial-plan rules':'قواعد شماره‌گیری',
        'One pattern and replacement per line. Numbers remain unchanged by default.':'در هر خط یک الگو و جایگزین وارد کنید.',
        'WebHID headset controls':'کنترل هدست WebHID','Disabled by default and requires explicit device permission.':'پیش‌فرض غیرفعال و نیازمند مجوز دستگاه.',
        'Connect headset':'اتصال هدست','Not connected':'متصل نیست','SIP MESSAGE module':'ماژول پیام SIP',
        'Optional and disabled by default.':'اختیاری و پیش‌فرض غیرفعال.','BLF module':'ماژول BLF',
        'Optional and disabled by default; requires PBX support.':'اختیاری و نیازمند پشتیبانی مرکز تلفن.',
        'WebRTC Diagnostics':'عیب‌یابی WebRTC','Browser, audio and SIP connection status':'وضعیت مرورگر، صدا و اتصال SIP',
        'Browser':'مرورگر','Secure context':'محیط امن','Microphone permission':'مجوز میکروفون',
        'Selected microphone':'میکروفون انتخابی','Selected speaker':'بلندگوی انتخابی','Recording':'ضبط','Speaker selection':'انتخاب بلندگو',
        'SIP registration':'رجیستر SIP','WebSocket state':'وضعیت WebSocket','Active lines':'خطوط فعال','Active call ID':'شناسه تماس فعال',
        'ICE gathering':'جمع‌آوری ICE','ICE connection':'اتصال ICE','Local candidate':'کاندید محلی','Remote candidate':'کاندید راه دور',
        'TURN in use':'استفاده از TURN','Codec':'کدک','Jitter':'نوسان تأخیر','Packet loss':'اتلاف بسته','Round-trip time':'زمان رفت و برگشت',
        'Inbound bitrate':'نرخ بیت ورودی','Audio level':'سطح صدا','RTP audio tracks':'مسیرهای صوتی RTP',
        'WSS test result':'نتیجه تست WSS','Not tested':'تست نشده','Test microphone':'تست میکروفون',
        'Reconnect SIP':'اتصال مجدد SIP','Test WSS':'تست WSS','Export report':'خروجی گزارش','Keyboard Shortcuts':'میانبرهای صفحه‌کلید',
        'Faster desktop phone controls':'کنترل سریع تلفن','Enter':'ورود','Call / Answer':'تماس / پاسخ','Esc':'خروج',
        'Close panel / Reject incoming':'بستن پنل / رد تماس','Call Stack':'خطوط تماس','Switch line':'تغییر خط',
        'Local Data / Reset':'داده محلی / بازنشانی','Reset settings, logs and browser data':'بازنشانی تنظیمات، سوابق و داده مرورگر',
        'Reset Settings':'بازنشانی تنظیمات','Clear Call Logs':'پاک کردن سوابق','Clear Local Data':'پاک کردن داده محلی',
        'Incoming call':'تماس ورودی','Add Contact':'افزودن مخاطب','Name':'نام','Number':'شماره','Company':'شرکت',
        'Favorite':'علاقه‌مندی','Pin this contact above the rest.':'نمایش این مخاطب در ابتدای فهرست.',
        'Delete':'حذف','Save':'ذخیره','tap to switch':'برای تغییر انتخاب کنید','Available':'آماده',
        'Busy':'مشغول','Away':'غایب','Do Not Disturb':'مزاحم نشوید','Logs':'سوابق تماس',
        'Backspace':'حذف رقم','Clear':'پاک کردن','Call':'تماس','Number / Extension':'شماره / داخلی',
        'SIP message':'پیام SIP','Agent presence status':'وضعیت اپراتور'
    };
    function translate(root) {
        var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        var node;
        while ((node = walker.nextNode())) {
            if (node.parentElement.closest('script,style')) continue;
            var key = node.nodeValue.trim();
            if (Object.prototype.hasOwnProperty.call(labels, key)) {
                node.nodeValue = node.nodeValue.replace(key, labels[key]);
            }
        }
        root.querySelectorAll('[title],[placeholder],[aria-label]').forEach(function (element) {
            ['title','placeholder','aria-label'].forEach(function (attribute) {
                var value = element.getAttribute(attribute);
                if (Object.prototype.hasOwnProperty.call(labels, value)) element.setAttribute(attribute, labels[value]);
            });
        });
    }
    translate(document.body);
    // The SIP engine and settings continue using their original values.
    ['sipStatusText','numberDisplay','agentState','recordBtnLabel'].forEach(function (id) {
        var element = document.getElementById(id);
        if (!element) return;
        new MutationObserver(function () { translate(element); }).observe(element, {childList:true,characterData:true,subtree:true});
    });
}());


