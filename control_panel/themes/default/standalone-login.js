(function () {
    'use strict';
    var button = document.getElementById('panel-login-password-toggle');
    var password = document.getElementById('panel-login-password');
    if (!button || !password) return;
    button.addEventListener('click', function () {
        var visible = password.type === 'password';
        password.type = visible ? 'text' : 'password';
        button.setAttribute('aria-pressed', String(visible));
        button.textContent = visible ? button.dataset.hide : button.dataset.show;
    });
}());
