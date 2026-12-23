<?php
// This route delegates authentication, 2FA, session and module authorization
// to Issabel's original front controller.
$requestPath = parse_url(isset($_SERVER['REQUEST_URI']) ? $_SERVER['REQUEST_URI'] : '', PHP_URL_PATH);
if ($requestPath !== '/monitoring') {
    header('Location: /monitoring', TRUE, 302);
    exit;
}

define('ISSABEL_CONTROL_PANEL_STANDALONE', TRUE);
$issabelRoot = dirname(dirname(__DIR__));
$issabelIndex = $issabelRoot . '/index.php';

// Only the native login/2FA form and panel language/logout controls are routed
// through this entry point. All PBX API calls use the original index.php.
$panelGet = array('menu' => 'control_panel');
if (isset($_GET['panel_language']) && in_array($_GET['panel_language'], array('fa', 'en'), TRUE)) {
    $panelGet['panel_language'] = $_GET['panel_language'];
}
if (isset($_GET['logout']) && $_GET['logout'] === 'yes') {
    $panelGet['logout'] = 'yes';
}
$panelPost = array();
foreach (array('submit_login', 'input_user', 'input_pass', 'input_code') as $field) {
    if (isset($_POST[$field]) && is_string($_POST[$field])) $panelPost[$field] = $_POST[$field];
}
$_GET = $panelGet;
$_POST = $panelPost;
$_REQUEST = array_merge($_GET, $_POST);
$_SERVER['SCRIPT_FILENAME'] = $issabelIndex;
$_SERVER['SCRIPT_NAME'] = '/index.php';
chdir($issabelRoot);
function controlPanelStandaloneLanguage()
{
    return isset($_COOKIE['issabel_control_panel_language']) && $_COOKIE['issabel_control_panel_language'] === 'fa' ? 'fa' : 'en';
}

function controlPanelStandaloneLogin($panelDenied = FALSE, $panelFailed = FALSE)
{
    if ($panelDenied) http_response_code(403);
    header('Content-Type: text/html; charset=utf-8');
    header('Cache-Control: no-store');
    $panelLanguage = controlPanelStandaloneLanguage();
    $panelUsername = isset($_POST['input_user']) ? substr($_POST['input_user'], 0, 128) : '';
    require __DIR__ . '/themes/default/standalone-login.php';
}

function controlPanelStandaloneDenied()
{
    controlPanelStandaloneLogin(TRUE);
}

// The language control must also work before an Issabel session is present.
if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['panel_language']) && !isset($_GET['logout'])) {
    $secure = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
    setcookie('issabel_control_panel_language', $_GET['panel_language'], time() + 31536000, '/', '', $secure, TRUE);
    header('Cache-Control: no-store');
    header('Location: /monitoring', TRUE, 303);
    exit;
}
// A user with no authorized menu can cause the original navigation controller
// to finish before rendering a module. Check the same native ACL on existing
// authenticated sessions before dispatching, so the standalone route yields 403.
if (isset($_COOKIE['issabelSession']) && empty($_POST) && !isset($_GET['logout'])) {
    ini_set('include_path', $issabelRoot . '/libs:' . ini_get('include_path'));
    require_once 'libs/misc.lib.php';
    require_once 'configs/default.conf.php';
    require_once 'libs/paloSantoDB.class.php';
    require_once 'libs/paloSantoACL.class.php';
    session_name('issabelSession');
    session_start();
    $panelDenied = FALSE;
    if (isset($_SESSION['issabel_user'], $_SESSION['issabel_pass'])) {
        $panelAclDb = new paloDB($arrConf['issabel_dsn']['acl']);
        $panelAcl = new paloACL($panelAclDb);
        if ($panelAcl->authenticateUser($_SESSION['issabel_user'], $_SESSION['issabel_pass'])) {
            $panelUserId = $panelAcl->getIdUser($_SESSION['issabel_user']);
            $panelDenied = !$panelAcl->isUserAuthorizedById($panelUserId, 'access', 'control_panel');
        }
        unset($panelAcl, $panelAclDb);
    }
    session_write_close();
    if ($panelDenied) {
        controlPanelStandaloneDenied();
        exit;
    }
}

// Issabel normally redirects successful logins, 2FA and logout to index.php.
// Keep only that exact default redirect on this route; honor custom destinations.
header_register_callback(function () {
    foreach (headers_list() as $header) {
        if (strcasecmp(trim($header), 'Location: index.php') === 0) {
            header('Location: /monitoring', TRUE, 302);
            break;
        }
    }
});

ob_start();
require $issabelIndex;
ob_end_clean();

// In the authenticated path Issabel sets the selected module and authorization.
// The module's standalone document is generated only after the ACL check.
if (isset($GLOBALS['issabelControlPanelStandaloneHtml']) &&
    isset($selectedMenu, $bModuleAuthorized) &&
    $selectedMenu === 'control_panel' && $bModuleAuthorized) {
    header('Cache-Control: no-store');
    echo $GLOBALS['issabelControlPanelStandaloneHtml'];
} elseif (http_response_code() >= 300 && http_response_code() < 400) {
    // Language changes use a redirect to the canonical route.
    exit;
} elseif (isset($idUser)) {
    controlPanelStandaloneDenied();
} else {
    // The native front controller has processed the submitted credentials.
    // Issabel emits its own 2FA challenge and redirects before reaching here.
    controlPanelStandaloneLogin(FALSE, isset($_POST['submit_login']));
}
