<?php
if (!defined('ISSABEL_CONTROL_PANEL_STANDALONE')) {
    http_response_code(403);
    exit;
}
$fa = $panelLanguage === 'fa';
$copy = $fa ? array(
    'pageTitle' => 'ورود به مانیتورینگ تماس | VoipIran',
    'product' => 'مانیتورینگ تماس',
    'brandTitle' => 'پنل مدیریت تماس',
    'brandDescription' => 'وضعیت داخلی‌ها، صف‌های تماس و وب‌فون در یک محیط.',
    'signIn' => 'ورود به پنل',
    'description' => 'با حساب کاربری ایزابل خود وارد شوید.',
    'username' => 'نام کاربری',
    'password' => 'رمز عبور',
    'show' => 'نمایش',
    'hide' => 'پنهان کردن',
    'submit' => 'ورود',
    'invalid' => 'نام کاربری یا رمز عبور صحیح نیست. دوباره تلاش کنید.',
    'deniedTitle' => 'دسترسی مجاز نیست',
    'deniedDescription' => 'حساب کاربری شما مجوز دسترسی به مانیتورینگ تماس را ندارد.',
    'signOut' => 'خروج و ورود با حساب دیگر',
    'website' => 'VoipIran.io',
    'language' => 'English',
    'languageCode' => 'en'
) : array(
    'pageTitle' => 'Sign in to Call Monitoring | VoipIran',
    'product' => 'Call Monitoring',
    'brandTitle' => 'Call Management Panel',
    'brandDescription' => 'Live extensions, call queues and Webphone in one workspace.',
    'signIn' => 'Sign in',
    'description' => 'Use your Issabel account to access the panel.',
    'username' => 'Username',
    'password' => 'Password',
    'show' => 'Show',
    'hide' => 'Hide',
    'submit' => 'Sign in',
    'invalid' => 'Incorrect username or password. Please try again.',
    'deniedTitle' => 'Access denied',
    'deniedDescription' => 'Your account does not have permission to access Call Monitoring.',
    'signOut' => 'Sign out and use another account',
    'website' => 'VoipIran.io',
    'language' => 'فارسی',
    'languageCode' => 'fa'
);
$h = function ($value) {
    return htmlspecialchars((string)$value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
};
?>
<!doctype html>
<html lang="<?= $h($panelLanguage) ?>" dir="<?= $fa ? 'rtl' : 'ltr' ?>">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title><?= $h($copy['pageTitle']) ?></title>
    <link rel="stylesheet" href="/modules/control_panel/themes/default/standalone-login.css?v=1">
    <script defer src="/modules/control_panel/themes/default/standalone-login.js?v=1"></script>
</head>
<body class="panel-login">
    <main class="panel-login-shell">
        <section class="panel-login-brand">
            <a class="panel-login-logo" href="https://voipiran.io" target="_blank" rel="noopener noreferrer">
                <img src="/modules/control_panel/images/voipiran.png" alt="VoipIran" width="174">
            </a>
            <div class="panel-login-brand-content">
                <span class="panel-login-product">
                    <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h3l3-6 4 12 3-6h5"/></svg>
                    <?= $h($copy['product']) ?>
                </span>
                <h1><?= $h($copy['brandTitle']) ?></h1>
                <p><?= $h($copy['brandDescription']) ?></p>
            </div>
            <div class="panel-login-brand-footer"><a href="https://voipiran.io" target="_blank" rel="noopener noreferrer">VoipIran.io</a></div>
        </section>
        <section class="panel-login-content">
            <div class="panel-login-language">
                <a href="/monitoring?panel_language=<?= $h($copy['languageCode']) ?>" lang="<?= $h($copy['languageCode']) ?>" dir="<?= $fa ? 'ltr' : 'rtl' ?>">
                    <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>
                    <?= $h($copy['language']) ?>
                </a>
            </div>
            <div class="panel-login-form-area">
                <?php if ($panelDenied): ?>
                    <div class="panel-login-symbol panel-login-denied" aria-hidden="true">
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3 4 6v6c0 4 3 7 8 9 5-2 8-5 8-9V6l-8-3Z"/><path d="M9 9l6 6m0-6-6 6"/></svg>
                    </div>
                    <h2><?= $h($copy['deniedTitle']) ?></h2>
                    <p class="panel-login-description"><?= $h($copy['deniedDescription']) ?></p>
                    <a class="panel-login-submit" href="/monitoring?logout=yes"><?= $h($copy['signOut']) ?></a>
                <?php else: ?>
                    <div class="panel-login-symbol" aria-hidden="true">
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 4v3"/></svg>
                    </div>
                    <h2><?= $h($copy['signIn']) ?></h2>
                    <p class="panel-login-description"><?= $h($copy['description']) ?></p>
                    <?php if ($panelFailed): ?>
                        <p class="panel-login-error" role="alert"><?= $h($copy['invalid']) ?></p>
                    <?php endif; ?>
                    <form method="post" action="/monitoring" class="panel-login-form">
                        <input type="hidden" name="submit_login" value="1">
                        <div class="panel-login-field">
                            <label for="panel-login-username"><?= $h($copy['username']) ?></label>
                            <input id="panel-login-username" name="input_user" type="text" autocomplete="username" maxlength="128" value="<?= $h($panelUsername) ?>" required>
                        </div>
                        <div class="panel-login-field">
                            <label for="panel-login-password"><?= $h($copy['password']) ?></label>
                            <div class="panel-login-password">
                                <input id="panel-login-password" name="input_pass" type="password" autocomplete="current-password" required>
                                <button type="button" id="panel-login-password-toggle" aria-controls="panel-login-password" aria-pressed="false" data-show="<?= $h($copy['show']) ?>" data-hide="<?= $h($copy['hide']) ?>"><?= $h($copy['show']) ?></button>
                            </div>
                        </div>
                        <button class="panel-login-submit" type="submit"><?= $h($copy['submit']) ?>
                            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
                        </button>
                    </form>
                <?php endif; ?>
            </div>
        </section>
    </main>
</body>
</html>

