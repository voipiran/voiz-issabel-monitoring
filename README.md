# ☎️ Issabel Call Monitoring

[![Version 1.4](https://img.shields.io/badge/Version-1.4-285447)](https://github.com/voipiran/voiz-issabel-monitoring/releases/tag/1.4)
![Issabel 5](https://img.shields.io/badge/Issabel-5-285447)
[![VoipIran.io](https://img.shields.io/badge/Website-VoipIran.io-285447)](https://voipiran.io)
[![GitHub stars](https://img.shields.io/github/stars/voipiran/voiz-issabel-monitoring?logo=github&color=e0a52b)](https://github.com/voipiran/voiz-issabel-monitoring)

⭐ اگر این پنل برایتان مفید است، [به پروژه در گیت‌هاب ستاره بدهید](https://github.com/voipiran/voiz-issabel-monitoring).

⭐ If this dashboard helps you, [give the project a star on GitHub](https://github.com/voipiran/voiz-issabel-monitoring).

![English dashboard in LTR](ISSABEL-MONITORING4.png)
![داشبورد فارسی راست‌به‌چپ](ISSABEL-MONITORING3.png)

## فارسی

ماژول آزاد و رایگان برای مانیتورینگ زندهٔ تماس‌ها در **ایزابل ۵**.

- وضعیت داخلی‌ها و ترانک‌ها، شمارهٔ طرف تماس، تایمر و زمان آخرین به‌روزرسانی موفق
- جست‌وجو و فیلتر داخلی‌ها، گروه‌بندی با دکمهٔ افزودن گروه و تماس با کشیدن آیکون تلفن روی داخلی مقصد
- آمار صف شامل پاسخ‌داده‌شده، رهاشده، نرخ پاسخ و زمان انتظار، همراه با نمایش کنفرانس و پارکینگ جمع‌شونده
- نمای فشرده و تمام‌صفحه، با دکمهٔ تغییر بین فارسی راست‌به‌چپ و انگلیسی چپ‌به‌راست

- وب‌فون WebRTC داخلی برای تماس ورودی و خروجی، شماره‌گیر، تماس مستقیم با کلیک روی داخلی و تنظیمات مستقل هر اپراتور
- پنل مستقل با آدرس `/monitoring` و ورود و سطح دسترسی ایزابل

## English

Free, open-source live call monitoring for **Issabel 5**.

- Extension and trunk status, caller ID, call timers, and the time of the last successful update
- Extension search, status filters, on-demand groups, and drag-to-call between extensions
- Queue statistics, including answered and abandoned calls, answer rate, and wait times, plus conference monitoring and collapsible call parking
- Compact and fullscreen views, with a switch between English LTR and Persian RTL

- Integrated WebRTC Webphone for incoming and outgoing calls, keypad, click-to-call from extensions, and per-operator settings
- Standalone `/monitoring` panel with Issabel authentication and access control

## نصب / Installation

روی سرور ایزابل اجرا کنید. / Run on the Issabel server with installation privileges.

~~~sh
curl -fL -o voiz-issabel-monitoring.zip \
  https://github.com/voipiran/voiz-issabel-monitoring/archive/main.zip \
  && unzip -o -q voiz-issabel-monitoring.zip \
  && cd voiz-issabel-monitoring-main \
  && bash install2.sh
~~~

در **PBX → Call Monitoring**، پنل بار اول به انگلیسی باز می‌شود. از دکمهٔ **فارسی / English** در سربرگ استفاده کنید. انتخاب در مرورگر ذخیره می‌شود.

Open **PBX → Call Monitoring**. The first visit opens in English. Use **فارسی / English** in the header to switch languages. The browser remembers your choice.

همچنین پنل مستقل در آدرس `https://ISSABEL-IP/monitoring` در دسترس است. ورود، خروج، احراز هویت دومرحله‌ای در صورت فعال بودن و مجوز Call Monitoring از همان ایزابل استفاده می‌کنند.

The installer also enables the standalone panel at `https://ISSABEL-IP/monitoring`. It uses Issabel's existing login, logout, optional two-factor authentication and Call Monitoring access permission.

برای رجیستر خودکار Webphone، داخلی SIP/PJSIP هر اپراتور را به حساب کاربری او در ایزابل اختصاص دهید. اگر داخلی اختصاص نیافته باشد، اپراتور می‌تواند از تنظیم سریع وب‌فون استفاده کند. تنظیمات و سوابق هر حساب در مرورگر مستقل هستند.

For automatic Webphone registration, assign the operator's SIP/PJSIP extension to their Issabel user account. Users without an assigned extension can configure their SIP account in Webphone. Browser settings and call history are isolated per Issabel user.

برای به‌روزرسانی، از ماژول فعلی نسخهٔ پشتیبان بگیرید و نصب‌کنندهٔ جدید را اجرا کنید. فایل `libs/config.php` حفظ می‌شود.

To upgrade, back up the existing module and run the new installer. It preserves `libs/config.php`.

## Changelog

### v1.4

- Integrated bilingual WebRTC Webphone with inbound and outbound calls, dial pad, and click-to-call from monitored extensions.
- Automatic registration for assigned operator extensions, manual setup for unassigned accounts, and per-user browser settings.
- Standalone `/monitoring` panel with bilingual VoipIran login and Issabel access control.
- Improved Webphone layout, registration status and recovery behavior.

### v1.2

- Unified English LTR and Persian RTL installation with a language switch in the dashboard.
- Added extension search and status filters, on-demand groups, and drag-to-call.
- Added queue wait times and answer rates, compact and fullscreen views, and collapsible call parking.
- Improved scrolling and alignment for large extension and queue lists.
- Reduced background-tab polling and skipped setup work on snapshot requests.

توسعه‌دهنده / Developer: Hamed Koohfallah · [VoipIran.io](https://voipiran.io)
