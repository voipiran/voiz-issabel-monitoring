![GitHub stars](https://img.shields.io/github/stars/voipiran/AsteriskGrafana?style=for-the-badge)
![GitHub last commit](https://img.shields.io/github/last-commit/voipiran/AsteriskGrafana?style=for-the-badge)
![License](https://img.shields.io/github/license/voipiran/AsteriskGrafana?style=for-the-badge)

![Issabel Call Monitoring - VoipIran](https://raw.githubusercontent.com/voipiran/IssabelCallMonitoring/main/image.jpg)
![Issabel Call Monitoring - VoipIran](https://raw.githubusercontent.com/voipiran/IssabelCallMonitoring/main/image-en.png)
## IssabelCallMonitoring
Issabel5 Free Call Monitoring Panel

### جایگزینی قدرتمند و کاملاً فارسی برای Operator Panel ایزابل

اگر با Issabel 4 کار کرده باشید، حتماً با ماژول محبوب **Operator Panel** آشنا هستید؛ ابزاری که امکان مشاهده و مدیریت زندهٔ تماس‌های داخلی، شهری، صف‌ها و ترانک‌ها را فراهم می‌کرد.  
متأسفانه در **Issabel 5** این ماژول به‌طور کامل حذف شده و کاربران زیادی به‌دنبال جایگزینی مطمئن، پایدار و قابل توسعه بوده‌اند.

تیم **VOIPIRAN** دقیقاً برای پر کردن این خلأ، پروژهٔ **Issabel Call Monitoring** را توسعه داده است؛ یک ماژول **کاملاً رایگان، کدباز و بومی‌سازی‌شده** که:

- تمام قابلیت‌های Operator Panel قدیمی را با دقت بازسازی کرده  
- کاملاً با **Issabel 5** سازگار است  
- دارای **ظاهر مدرن، کارت‌مانند و کاملاً فارسی** است  
- یک نصب مشترک با نمای پیش‌فرض انگلیسی (LTR) و دکمهٔ «فارسی» برای تغییر به نمای راست‌به‌چپ (RTL) دارد.

این پروژه توسط **حامد کوه‌فلاح** — مدرس و توسعه‌دهنده تخصصی Asterisk و Issabel — طراحی و توسعه داده شده و به‌صورت **کاملاً رایگان** در اختیار تمام مدیران شبکه و سیستم‌های تلفنی و علاقه‌مندان قرار گرفته است.

---
## Issabel Call Monitoring
Free, open-source replacement for the removed Operator Panel in Issabel 5.

Fully recreates classic features
100% compatible with Issabel 5
Modern card-based UI (full Persian RTL + full English LTR)
Non-interactive installation. The dashboard opens in English and the **فارسی / English** switch remembers the choice in the browser.
Developed by Hamed Koohfallah (VOIPIRAN) – completely free for everyone.


> با ❤️ توسعه‌یافته توسط [VoipIran.io](https://voipiran.io)
---
## Installation
Run on the Issabel server with installation privileges:
```
curl -fL -o voiz-issabel-monitoring.zip \
https://github.com/voipiran/voiz-issabel-monitoring/archive/main.zip \
&& unzip -o -q voiz-issabel-monitoring.zip \
&& cd voiz-issabel-monitoring-main \
&& chmod 755 install2.sh \
&& ./install2.sh
```

Open **PBX → Call Monitoring** and use **فارسی / English** in the dashboard header. The switch reloads the monitoring page and applies only to this module.

The installer uses the unified `control_panel` directory. The old
`control_panel_en` directory is retained for reference.

## Give a Star! ⭐ یک ستاره با ما بدهید
If you like this project or plan to use it in the future, please give it a star. Thanks 🙏

## One-second snapshot polling

The dashboard now requests a fresh, complete PBX snapshot using ordinary HTTP
JSON requests (`action=pbxSnapshot`). It does not open an EventSource connection
or depend on live AMI change notifications. AMI login disables unsolicited events;
responses to explicit status queries still provide the requested snapshot data.

Each successful snapshot updates extensions, active calls, caller identity,
waiting queue callers, queue members, queue statistics, and configured auxiliary
panels. Missing objects and calls are removed. Unchanged cards are retained to
avoid rebuilding the page on every poll. Call and wait timers run locally.

The browser targets one request per second, with only one request in flight.
If collecting a snapshot takes longer than a second, the next request waits for
completion. A failed request preserves the previous display, marks the connection
as disconnected, and retries after three seconds. The browser timeout is seven
seconds. AMI connection, commands and enumeration share a five-second startup
budget, preventing an absent completion event from leaving a request waiting
indefinitely. Database and web-server delays are outside that AMI budget.

Initial queue callers and caller-ID handling from the earlier fixes are retained.
Mailbox requests use batches of up to 32; optional status queries are restricted
to configured technologies/panels. Queue statistics are included in every snapshot,
so there is no separate five-minute polling timer. The old streaming endpoint is
retained for compatibility with older clients, but the updated browser does not
use it.

Full snapshots necessarily use more bytes as the number of extensions and calls
grows. The old accidental PHP state dumps remain removed. The earlier 279-byte
single-call delta benchmark describes the legacy stream and is not a bandwidth
estimate for this polling mode. Measure actual traffic on your PBX.

### Updating an existing installation

Back up `/var/www/html/modules/control_panel/`, then run `install2.sh` from the new
release. Both language layouts are installed together. The installer preserves
the existing `libs/config.php`. Reopen the dashboard after updating. No Asterisk
restart or database migration is needed.

### Verification

Run the following checks from the repository root:

```sh
php -l control_panel/index.php
node --check control_panel/themes/default/js/javascript.js
bash -n install.sh && bash -n install2.sh
```

On Issabel, open the dashboard in a fresh browser session and confirm that it
opens in English. Switch to Persian, reload, and confirm the preference persists.
Check live counters, extension groups, queues, and the switch back to English.
