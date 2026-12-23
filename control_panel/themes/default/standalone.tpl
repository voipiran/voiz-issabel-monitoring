<!doctype html>
<html lang="{$PANEL_LANGUAGE|escape:html}" dir="{$PANEL_DIRECTION|escape:html}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <base href="/">
    <title>Call Monitoring | VoipIran</title>
    <link rel="stylesheet" href="themes/{$THEMENAME}/css/bootstrap.css">
    <link rel="stylesheet" href="themes/{$THEMENAME}/css/neon-core.css">
    <link rel="stylesheet" href="themes/{$THEMENAME}/css/neon-theme.css">
    <link rel="stylesheet" href="themes/{$THEMENAME}/styles.css">
    <link rel="stylesheet" href="themes/{$THEMENAME}/widgets.css">
    <link rel="stylesheet" href="themes/{$THEMENAME}/content.css">
    {$HEADER_LIBS_JQUERY}
    <script src="libs/js/base.js"></script>
    {$HEADER}
    {$HEADER_MODULES}
</head>
<body class="monitoring-standalone">
    <header class="monitoring-standalone-header">
        <a class="monitoring-standalone-brand" href="/monitoring">
            <img src="/modules/control_panel/images/voipiran.png" alt="VoipIran" width="110">
            <span>{if $PANEL_LANGUAGE eq 'fa'}مانیتورینگ تماس{else}Call Monitoring{/if}</span>
        </a>
        <div class="monitoring-standalone-user">
            <i class="fa fa-user" aria-hidden="true"></i>
            <bdi>{$PANEL_USER|escape:html}</bdi>
            <a href="/monitoring?logout=yes">{if $PANEL_LANGUAGE eq 'fa'}خروج{else}Sign out{/if}<i class="fa fa-sign-out" aria-hidden="true"></i></a>
        </div>
    </header>
    <main class="monitoring-standalone-main">
        {$PANEL_CONTENT}
    </main>
</body>
</html>
