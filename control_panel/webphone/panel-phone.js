(function () {
    'use strict';
    var root = document.getElementById('monitorPhone');
    var toggle = root.querySelector('.monitor-phone-toggle');
    var popup = document.getElementById('monitorPhonePopup');
    var frame = document.getElementById('monitorPhoneFrame');
    var status = document.getElementById('monitorPhoneStatus');
    var extension = document.getElementById('monitorPhoneExtension');
    var frameReady = false;
    var pendingNumber = null;
    var labels = {
        Registered: 'متصل',
        Registering: 'در حال اتصال',
        Offline: 'آفلاین',
        Failed: 'خطا در اتصال',
        Reconnecting: 'اتصال مجدد',
        'Network offline': 'شبکه قطع است'
    };
    function fitPopup() {
        if (popup.hidden) return;
        var viewport = document.documentElement;
        var button = toggle.getBoundingClientRect();
        var viewportHeight = viewport.clientHeight;
        var viewportWidth = viewport.clientWidth;
        var top = Math.max(12, button.bottom + 8);
        var availableHeight = viewportHeight - top - 12;
        if (availableHeight < Math.min(420, viewportHeight - 24)) {
            top = 12;
            availableHeight = viewportHeight - 24;
        }
        popup.style.top = top + 'px';
        popup.style.right = Math.max(12, viewportWidth - button.right) + 'px';
        popup.style.height = Math.max(0, Math.min(710, availableHeight)) + 'px';
    }
    function setOpen(open) {
        popup.hidden = !open;
        toggle.setAttribute('aria-expanded', String(open));
        if (open) fitPopup();
    }
    toggle.addEventListener('click', function () {
        setOpen(popup.hidden);
    });
    function deliverPendingCall() {
        if (!frameReady || pendingNumber === null) return;
        var number = pendingNumber;
        pendingNumber = null;
        frame.contentWindow.postMessage({ type: 'monitor-phone-dial', number: number }, location.origin);
    }
    window.addEventListener('monitor-phone:call', function (event) {
        var number = String(event.detail && event.detail.number || '').trim();
        if (!/^[+0-9*#]+$/.test(number)) return;
        setOpen(true);
        if (document.fullscreenElement && document.exitFullscreen) {
            document.exitFullscreen().then(fitPopup).catch(function () {});
        }
        pendingNumber = number;
        deliverPendingCall();
        if (!frameReady) frame.contentWindow.postMessage({ type: 'monitor-phone-ready-query' }, location.origin);
    });
    frame.addEventListener('load', function () {
        frame.contentWindow.postMessage({ type: 'monitor-phone-ready-query' }, location.origin);
    });
    window.addEventListener('resize', fitPopup);
    window.addEventListener('scroll', fitPopup, true);
    window.addEventListener('message', function (event) {
        if (event.origin !== location.origin || event.source !== frame.contentWindow || !event.data) return;
        if (event.data.type === 'monitor-phone-ready') {
            frameReady = true;
            deliverPendingCall();
            return;
        }
        if (event.data.type === 'monitor-phone-incoming') setOpen(true);
        if (event.data.type !== 'monitor-phone-status') return;
        var state = event.data.status;
        status.textContent = root.dir === 'rtl' ? labels[state] || state : state;
        status.parentElement.dataset.state = state;
        extension.textContent = event.data.extension || '';
        extension.hidden = !event.data.extension;
    });
}());



