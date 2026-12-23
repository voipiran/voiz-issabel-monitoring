<?php

/*
  vim: set expandtab tabstop=4 softtabstop=4 shiftwidth=4:
  Codificación: UTF-8
  +----------------------------------------------------------------------+
  | Issabel version 1.6-3                                               |
  | http://www.issabel.org                                               |
  +----------------------------------------------------------------------+
  | Copyright (c) 2006 Palosanto Solutions S. A.                         |
  +----------------------------------------------------------------------+
  | The contents of this file are subject to the General Public License  |
  | (GPL) Version 2 (the "License"); you may not use this file except in |
  | compliance with the License. You may obtain a copy of the License at |
  | http://www.opensource.org/licenses/gpl-license.php                   |
  |                                                                      |
  | Software distributed under the License is distributed on an "AS IS"  |
  | basis, WITHOUT WARRANTY OF ANY KIND, either express or implied. See  |
  | the License for the specific language governing rights and           |
  | limitations under the License.                                       |
  +----------------------------------------------------------------------+
  | The Initial Developer of the Original Code is PaloSanto Solutions    |
  +----------------------------------------------------------------------+
  $Id: index.php,v 1.1 2007/01/09 23:49:36 alex Exp $
*/

require_once "libs/paloSantoJSON.class.php";

function _moduleContent(&$smarty, $module_name)
{
    require_once "modules/$module_name/configs/default.conf.php";
    require_once "modules/$module_name/libs/paloInterfaceSSE.class.php";
    require_once "modules/$module_name/libs/paloServerSentEvents.class.php";
    require_once "modules/$module_name/libs/paloControlPanelUtils.class.php";


    global $arrConf;
    global $arrConfModule;
    $arrConf = array_merge($arrConf,$arrConfModule);

    // Snapshot polling does not render a page or initialize its design schema.
    if (isset($_REQUEST['action']) && $_REQUEST['action'] === 'pbxSnapshot') {
        return handleJSON_pbxSnapshot($smarty, $module_name, NULL);
    }

    if (isset($_REQUEST['action']) && $_REQUEST['action'] === 'webphoneIdentity') {
        return handleJSON_webphoneIdentity($smarty, $module_name, NULL);
    }

    load_language_module($module_name);

    //folder path for custom templates
    $base_dir = dirname($_SERVER['SCRIPT_FILENAME']);
    $templates_dir = (isset($arrConf['templates_dir']))?$arrConf['templates_dir']:'themes';
    $local_templates_dir = "$base_dir/modules/$module_name/".$templates_dir.'/'.$arrConf['theme'];

    checkAreas();

    // Valores estáticos comunes a todas las operaciones
    $smarty->assign('module_name', $module_name);

    $h = 'handleHTML_mainReport';
    if (isset($_REQUEST['action'])) {
        $h = NULL;
        
        if (is_null($h) && function_exists('handleJSON_'.$_REQUEST['action']))
            $h = 'handleJSON_'.$_REQUEST['action'];
        if (is_null($h))
            $h = 'handleJSON_unimplemented';
    }        
    return call_user_func($h, $smarty, $module_name, $local_templates_dir);
}

function handleJSON_unimplemented($smarty, $module_name, $local_templates_dir)
{
    $json = new Services_JSON();
    Header('Content-Type: application/json');
    return $json->encode(array(
        'status'    =>  'error',
        'message'   =>  _tr('Unimplemented method'),
    ));
}




function controlPanelLanguage($requested, $saved)
{
    if ($requested === 'fa' || $requested === 'en') return $requested;
    return $saved === 'fa' ? 'fa' : 'en';
}

function controlPanelOperatorScope()
{
    global $pACL;
    $username = isset($_SESSION['issabel_user']) ? $_SESSION['issabel_user'] : NULL;
    $id = $username !== NULL && isset($pACL) ? $pACL->getIdUser($username) : FALSE;
    return $id === FALSE ? '' : hash('sha256', 'issabel-webphone:' . $id . ':' . $username);
}

function handleHTML_mainReport($smarty, $module_name, $local_templates_dir)
{
    $standalone = defined('ISSABEL_CONTROL_PANEL_STANDALONE') && ISSABEL_CONTROL_PANEL_STANDALONE;
    $cookieName = 'issabel_control_panel_language';
    $requested = isset($_GET['panel_language']) ? $_GET['panel_language'] : NULL;
    $saved = isset($_COOKIE[$cookieName]) ? $_COOKIE[$cookieName] : NULL;
    $language = controlPanelLanguage($requested, $saved);

    if ($requested === $language && !headers_sent()) {
        $cookiePath = rtrim(dirname($_SERVER['SCRIPT_NAME']), "/\\") . '/';
        $secure = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
        if (setcookie($cookieName, $language, time() + 31536000, $cookiePath, '', $secure, TRUE)) {
            Header('Location: ' . ($standalone ? '/monitoring' : '/index.php?menu=' . rawurlencode($module_name)), TRUE, 303);
            return '';
        }
    }

    $arrLangModule = array();
    if ($language === 'fa') require dirname(__FILE__) . '/lang/fa.lang';
    $translate = function ($label) use ($arrLangModule) {
        return isset($arrLangModule[$label]) ? $arrLangModule[$label] : $label;
    };

    paloServerSentEvents::generarEstadoHash($module_name, array());
    $pUtils = new paloControlPanelUtils();
    $areaProp = $pUtils->loadAreaProperties();
    foreach (array_keys($areaProp) as $key) {
        $areaProp[$key]['description'] = $translate($areaProp[$key]['description']);
        $smarty->assign('AREA_DESCR_' . strtoupper($key), $areaProp[$key]['description']);
    }

    modificarReferenciasLibreriasJS($smarty, $module_name);
    $json = new Services_JSON();
    if (empty($_SESSION[$module_name]['queueResetToken'])) {
        $_SESSION[$module_name]['queueResetToken'] = bin2hex(random_bytes(32));
    }
    $smarty->assign(array(
        'title'                 => $translate('Control Panel'),
        'PANEL_LANGUAGE_URL'    => ($standalone ? '/monitoring?' : '/index.php?menu=control_panel&') . 'panel_language=' . ($language === 'fa' ? 'en' : 'fa'),
        'LBL_EDIT_NAME'         => $translate('Edit Name'),
        'LBL_SAVE_NAME'         => $translate('Save'),
        'icon'                  => 'modules/' . $module_name . '/images/pbx_operator_panel.png',
        'LBL_NEW'               => $translate('New'),
        'LBL_OLD'               => $translate('Old'),
        'LBL_QUEUE_MEMBERS'     => $translate('Members'),
        'LBL_QUEUE_NO_MEMBERS'  => $translate('Not Attended'),
        'LBL_QUEUE_CALLERS'     => $translate('Callers'),
        'LBL_QUEUE_NO_CALLERS'  => $translate('No Callers'),
        'LBL_CONF_PARTICIPANTS' => $translate('Participant(s)'),
        'LBL_PARKED'            => $translate('Parked'),
        'ARRLANG_MAIN'          => $json->encode(array(
            'LBL_HIDE_ALL'      => $translate('Hide All'),
            'LBL_SHOW_ALL'      => $translate('Show All'),
        )),
        'VAR_INIT'              => $json->encode(array(
            'ESTADO_CLIENTE_HASH' => $_SESSION[$module_name]['estadoClienteHash'],
            'ESTADO_PANELES'      => $areaProp,
            'TIMESTAMP_START'    => time(),
            'PANEL_LANGUAGE'     => $language,
            'PANEL_STANDALONE'   => $standalone,
            'PANEL_OPERATOR_SCOPE' => controlPanelOperatorScope(),
            'QUEUE_RESET_TOKEN'  => $_SESSION[$module_name]['queueResetToken'],
        )),
    ));

    $template = $language === 'fa' ? 'panel.fa.tpl' : 'panel.tpl';
    if (!is_file($local_templates_dir . '/panel.tpl') || !is_file($local_templates_dir . '/panel.fa.tpl')) {
        $local_templates_dir = dirname(__FILE__) . '/themes/default';
    }
    $content = $smarty->fetch($local_templates_dir . '/' . $template);
    if ($standalone) {
        $smarty->assign(array(
            'PANEL_LANGUAGE'  => $language,
            'PANEL_DIRECTION' => $language === 'fa' ? 'rtl' : 'ltr',
            'PANEL_USER'      => $_SESSION['issabel_user'],
            'PANEL_CONTENT'   => $content,
        ));
        $GLOBALS['issabelControlPanelStandaloneHtml'] = $smarty->fetch(dirname(__FILE__) . '/themes/default/standalone.tpl');
    }
    return $content;
}

// A short request returning a fresh, complete snapshot. Authentication has
// already run in Issabel; release its session lock before querying the PBX.
function handleJSON_pbxSnapshot($smarty, $module_name, $local_templates_dir)
{
    $operatorScope = controlPanelOperatorScope();
    session_write_close();
    Header('Content-Type: application/json');
    Header('Cache-Control: no-store');
    $panel = NULL;
    $failure = NULL;
    try {
        require_once "modules/$module_name/libs/paloControlPanelStatus.class.php";
        $panel = new paloControlPanelStatus(TRUE);
        $response = $panel->snapshot();
    } catch (Exception $e) {
        $failure = $e;
    } catch (Error $e) {
        $failure = $e;
    }

    if ($panel !== NULL) {
        try {
            $panel->shutdown();
        } catch (Exception $e) {
            error_log('Call Monitoring snapshot cleanup: ' . $e);
        } catch (Error $e) {
            error_log('Call Monitoring snapshot cleanup: ' . $e);
        }
    }

    if ($failure !== NULL) {
        error_log('Call Monitoring snapshot: ' . $failure);
        $response = array('error' => 'Unable to load the current PBX state.', 'pbxchanges' => array());
    }
    $response['operatorScope'] = $operatorScope;
    $json = new Services_JSON();
    return $json->encode($response);
}

/**
 * Return only the authenticated operator's assigned SIP account. The native
 * Issabel dispatcher has already checked module access; keep an explicit
 * ACL check here because the response can contain the assigned SIP secret.
 */
function handleJSON_webphoneIdentity($smarty, $module_name, $local_templates_dir)
{
    global $pACL;
    Header('Content-Type: application/json; charset=utf-8');
    Header('Cache-Control: private, no-store');
    Header('X-Content-Type-Options: nosniff');
    Header('Cross-Origin-Resource-Policy: same-origin');
    $json = new Services_JSON();

    $username = isset($_SESSION['issabel_user']) ? $_SESSION['issabel_user'] : NULL;
    $id = $username !== NULL && isset($pACL) ? $pACL->getIdUser($username) : FALSE;
    if ($id === FALSE || !$pACL->isUserAuthorizedById($id, 'access', $module_name)) {
        http_response_code(403);
        return $json->encode(array('status' => 'error', 'message' => 'Access denied.'));
    }

    $extension = trim((string)$pACL->getUserExtension($username));
    if (!preg_match('/^[0-9]{1,20}$/D', $extension)) $extension = '';
    $identity = array(
        'status' => 'success',
        'scope' => controlPanelOperatorScope(),
        'username' => $username,
        'extension' => $extension,
    );

    // A lightweight session check must not return credentials.
    $checkOnly = isset($_GET['check']) && $_GET['check'] === '1';
    session_write_close();
    if (!$checkOnly) {
        $identity['sipPassword'] = '';
        if ($extension !== '') {
            $db = new paloDB(generarDSNSistema('asteriskuser', 'asterisk'));
            // Issabel stores SIP/PJSIP account secrets in sip. Only fetch the
            // device whose ID and assigned PBX user both match this operator.
            $row = $db->getFirstRowQuery(
                "SELECT s.data AS sip_secret FROM sip s INNER JOIN devices d ON d.id = s.id " .
                "WHERE d.id = ? AND d.user = ? AND d.tech IN ('sip', 'pjsip') AND s.keyword = 'secret'",
                TRUE, array($extension, $extension)
            );
            if (is_array($row) && isset($row['sip_secret'])) {
                $identity['sipPassword'] = (string)$row['sip_secret'];
            }
            $db->disconnect();
        }
    }
    return $json->encode($identity);
}
function handleJSON_pbxStatus($smarty, $module_name, $local_templates_dir)
{
    require_once "modules/$module_name/libs/paloControlPanelStatus.class.php";

    $paloSSE = new paloServerSentEvents($module_name, 'paloControlPanelStatus');
    $paloSSE->handle();
    return '';
}

function handleJSON_pbxStatusShutdown($smarty, $module_name, $local_templates_dir)
{
    $respuesta = array(
        'status'    =>  'success',
        'message'   =>  '(no message)',
    );
    
	$_SESSION[$module_name]['finalizarEscucha'] = TRUE;
    
    $json = new Services_JSON();
    Header('Content-Type: application/json');
    return $json->encode($respuesta);
}



function handleJSON_resetQueueStats($smarty, $module_name, $local_templates_dir)
{
    Header('Content-Type: application/json');
    Header('Cache-Control: no-store');
    $json = new Services_JSON();
    $error = array('status' => 'error', 'message' => _tr('Invalid or missing parameters'));
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        Header('Allow: POST');
        return $json->encode($error);
    }
    $expectedToken = isset($_SESSION[$module_name]['queueResetToken']) ? $_SESSION[$module_name]['queueResetToken'] : '';
    $token = isset($_POST['token']) && is_string($_POST['token']) ? $_POST['token'] : '';
    if ($expectedToken === '' || !hash_equals($expectedToken, $token)) {
        http_response_code(403);
        return $json->encode(array('status' => 'error', 'message' => 'Invalid request token.'));
    }
    $queue = isset($_POST['queue']) && is_string($_POST['queue']) ? $_POST['queue'] : '';
    if (!preg_match('/^[0-9]{1,20}$/D', $queue)) {
        http_response_code(400);
        return $json->encode($error);
    }
    session_write_close();
    $pUtils = new paloControlPanelUtils();
    if (!$pUtils->resetQueueStats($queue)) {
        return $json->encode(array('status' => 'error', 'message' => $pUtils->errMsg));
    }
    return $json->encode(array('status' => 'success'));
}
function handleJSON_updateExtensionPanel($smarty, $module_name, $local_templates_dir)
{
    $respuesta = array(
        'status'    =>  'success',
        'message'   =>  '(no message)',
    );
    
    if (!isset($_REQUEST['panel']) || !isset($_REQUEST['extension'])) {
    	$respuesta['status'] = 'error';
        $respuesta['message'] = _tr('Invalid or missing parameters');
    } else {
        $pUtils = new paloControlPanelUtils();
        if (!$pUtils->updateExtensionPanel($_REQUEST['panel'], $_REQUEST['extension'])) {
            $respuesta['status'] = 'error';
            $respuesta['message'] = $pUtils->errMsg;
        }
    }
    
    $json = new Services_JSON();
    Header('Content-Type: application/json');
    return $json->encode($respuesta);
}

function handleJSON_updatePanelDesc($smarty, $module_name, $local_templates_dir)
{
    $respuesta = array(
        'status'    =>  'success',
        'message'   =>  '(no message)',
    );

    if (!isset($_REQUEST['panel']) || !isset($_REQUEST['description'])) {
        $respuesta['status'] = 'error';
        $respuesta['message'] = _tr('Invalid or missing parameters');
    } else {
        $pUtils = new paloControlPanelUtils();
        if (!$pUtils->updatePanelDesc($_REQUEST['panel'], $_REQUEST['description'])) {
            $respuesta['status'] = 'error';
            $respuesta['message'] = $pUtils->errMsg;
        }
    }
    
    $json = new Services_JSON();
    Header('Content-Type: application/json');
    return $json->encode($respuesta);
}

function handleJSON_updatePanelSize($smarty, $module_name, $local_templates_dir)
{
    $respuesta = array(
        'status'    =>  'success',
        'message'   =>  '(no message)',
    );

    if (!isset($_REQUEST['panelgroup']) || !isset($_REQUEST['width'])) {
        $respuesta['status'] = 'error';
        $respuesta['message'] = _tr('Invalid or missing parameters');
    } else {
        $pUtils = new paloControlPanelUtils();
        if (!$pUtils->updatePanelSize($_REQUEST['panelgroup'], $_REQUEST['width'])) {
            $respuesta['status'] = 'error';
            $respuesta['message'] = $pUtils->errMsg;
        }
    }
    
    $json = new Services_JSON();
    Header('Content-Type: application/json');
    return $json->encode($respuesta);
}

function handleJSON_callExtension($smarty, $module_name, $local_templates_dir)
{
    $respuesta = array(
        'status'    =>  'success',
        'message'   =>  '(no message)',
    );

    if (!isset($_REQUEST['source']) || !isset($_REQUEST['target'])) {
        $respuesta['status'] = 'error';
        $respuesta['message'] = _tr('Invalid or missing parameters');
    } else {
        $pUtils = new paloControlPanelUtils();
        if (!$pUtils->callExtension($_REQUEST['source'], $_REQUEST['target'])) {
            $respuesta['status'] = 'error';
            $respuesta['message'] = $pUtils->errMsg;
        }
    }
    
    $json = new Services_JSON();
    Header('Content-Type: application/json');
    return $json->encode($respuesta);
}

function handleJSON_hangupExtension($smarty, $module_name, $local_templates_dir)
{
    $respuesta = array(
        'status'    =>  'success',
        'message'   =>  '(no message)',
    );

    if (!isset($_REQUEST['target'])) {
        $respuesta['status'] = 'error';
        $respuesta['message'] = _tr('Invalid or missing parameters');
    } else {
        $pUtils = new paloControlPanelUtils();
        if (!$pUtils->hangupExtension($_REQUEST['target'])) {
            $respuesta['status'] = 'error';
            $respuesta['message'] = $pUtils->errMsg;
        }
    }
    
    $json = new Services_JSON();
    Header('Content-Type: application/json');
    return $json->encode($respuesta);
}

function handleJSON_voicemailExtension($smarty, $module_name, $local_templates_dir)
{
    $respuesta = array(
        'status'    =>  'success',
        'message'   =>  '(no message)',
    );

    if (!isset($_REQUEST['source'])) {
        $respuesta['status'] = 'error';
        $respuesta['message'] = _tr('Invalid or missing parameters');
    } else {
        $pUtils = new paloControlPanelUtils();
        if (!$pUtils->callExtensionVoicemail($_REQUEST['source'])) {
            $respuesta['status'] = 'error';
            $respuesta['message'] = $pUtils->errMsg;
        }
    }
    
    $json = new Services_JSON();
    Header('Content-Type: application/json');
    return $json->encode($respuesta);
}

function modificarReferenciasLibreriasJS($smarty, $module_name)
{
    $listaLibsJS_framework = explode("\n", $smarty->get_template_vars('HEADER_LIBS_JQUERY'));
    $listaLibsJS_modulo = explode("\n", $smarty->get_template_vars('HEADER_MODULES'));

    /* Se busca la referencia a jQuery (se asume que sólo hay una biblioteca que
     * empieza con "jquery-") y se la quita. Las referencias a Ember.js y 
     * Handlebars se reordenan para que Handlebars aparezca antes que Ember.js 
     */ 
    $sEmberRef = $sHandleBarsRef = $sjQueryRef = NULL;
    foreach (array_keys($listaLibsJS_modulo) as $k) {
        if (strpos($listaLibsJS_modulo[$k], 'themes/default/js/jquery-') !== FALSE) {
            $sjQueryRef = $listaLibsJS_modulo[$k];
            unset($listaLibsJS_modulo[$k]);
        } elseif (strpos($listaLibsJS_modulo[$k], 'themes/default/js/handlebars-') !== FALSE) {
            $sHandleBarsRef = $listaLibsJS_modulo[$k];
            unset($listaLibsJS_modulo[$k]);
        } elseif (strpos($listaLibsJS_modulo[$k], 'themes/default/js/ember-') !== FALSE) {
            $sEmberRef = $listaLibsJS_modulo[$k];
            unset($listaLibsJS_modulo[$k]);
        }
    }
    // Keep the installed templates, JavaScript and stylesheet in sync with browser caches.
    foreach (array('themes/default/js/javascript.js', 'themes/default/css/style.css') as $asset) {
        $assetPath = dirname(__FILE__) . '/' . $asset;
        if (!is_file($assetPath)) continue;
        $version = sha1_file($assetPath);
        if ($version === FALSE) continue;
        $pattern = '~' . preg_quote($asset, '~') . '(?:\?[^"\x27\s<>]*)?(?=["\x27])~';
        foreach ($listaLibsJS_modulo as $key => $header) {
            $listaLibsJS_modulo[$key] = preg_replace($pattern, $asset . '?v=' . $version, $header);
        }
    }

    array_unshift($listaLibsJS_modulo, $sEmberRef);
    array_unshift($listaLibsJS_modulo, $sHandleBarsRef);

    $smarty->assign('HEADER_MODULES', implode("\n", $listaLibsJS_modulo));

    /* Se busca la referencia original al jQuery del framework, y se reemplaza
     * si es más vieja que el jQuery del módulo */
    $sRegexp = '/jquery-(\d.+?)(\.min)?\.js/'; $regs = NULL;
    preg_match($sRegexp, $sjQueryRef, $regs);
    $sVersionModulo = $regs[1];
    $sVersionFramework = NULL;
    foreach (array_keys($listaLibsJS_framework) as $k) {
        if (preg_match($sRegexp, $listaLibsJS_framework[$k], $regs)) {
            $sVersionFramework = $regs[1];
            
            // Se asume que la versión sólo consiste de números y puntos
            $verFramework = explode('.', $sVersionFramework);
            $verModulo = explode('.', $sVersionModulo);
            while (count($verFramework) < count($verModulo)) $verFramework[] = "0";
            while (count($verFramework) > count($verModulo)) $verModulo[] = "0";
            if ($verModulo > $verFramework) $listaLibsJS_framework[$k] = $sjQueryRef;
        }
    }
    $smarty->assign('HEADER_LIBS_JQUERY', implode("\n", $listaLibsJS_framework));


    
}

function checkAreas() {
    $db = new SQLite3('/var/www/db/control_panel_design.db');

    // Contar cuántas áreas existen
    $countQuery = "SELECT COUNT(*) as count FROM area WHERE name LIKE '%Area%'";
    $result = $db->querySingle($countQuery);

    if ($result !== FALSE) {
        $existingAreasCount = $result;
        $response['existingAreasCount'] = $existingAreasCount;
    } else {
        $response['error'] = 'Error al contar áreas: ' . $db->lastErrorMsg();
    }

    // Insertar áreas adicionales hasta el Área 9 si es necesario
    if ($existingAreasCount < 9) {
        for ($i = $existingAreasCount + 1; $i <= 9; $i++) {
            $areaName = 'Area' . $i;
            $insertQuery = "INSERT INTO area (name, height, width, description, no_column, color)
                VALUES ('$areaName', 100, 1070, 'Area $i', 5, '#E0FFEF');";

            if ($db->query($insertQuery) === FALSE) {
                $response['error'] = 'Error al insertar áreas adicionales: ' . $db->lastErrorMsg();
                break;
            }
        }
    }

    $db->close();

    // Agregar mensaje de éxito si no hay errores
    if (!isset($response['error'])) {
        $response['areasInserted'] = true;
    }

    // Devolver la respuesta en formato JSON
    //echo json_encode($response);
}



?>
