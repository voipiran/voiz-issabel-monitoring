import { scopedKey, phoneAccount, hasLinkedExtension, hasManagedPassword } from './account-context.js';
import { defaultConfig } from './default-config.js';

const STORAGE_KEY = scopedKey('issabel_monitor_phone_settings');
const PASSWORD_KEY = STORAGE_KEY + '_password';
const ICE_KEY = STORAGE_KEY + '_ice';
const SESSION_PASSWORD_KEY = scopedKey('issabel_monitor_phone_session_password');
const CALL_LOGS_STORAGE_KEY = scopedKey('cloudsip_phone_call_logs');
const RECORDINGS_STORAGE_KEY = scopedKey('cloudsip_phone_recordings');

export const defaultSettings = Object.freeze({
  companyWebsite: defaultConfig.companyWebsite,
  extension: phoneAccount.extension || defaultConfig.sip.extension,
  sipDomain: defaultConfig.sip.sipDomain,
  websocketUrl: defaultConfig.sip.websocketUrl,
  sipUri: defaultConfig.sip.sipUri,
  displayName: defaultConfig.sip.displayName,
  password: defaultConfig.sip.password,
  iceServers: defaultConfig.sip.iceServers,
  sessionTimers: defaultConfig.sip.sessionTimers,
  rememberPassword: true,
  autoAnswer: defaultConfig.settings.autoAnswer,
  autoRecordCalls: defaultConfig.settings.autoRecordCalls,
  autoHoldOnSwitch: defaultConfig.settings.autoHoldOnSwitch,
  transferMode: 'blind',
  callWaiting: true,
  dialPlanRules: '',
  ringtoneStyle: 'classic',
  headsetControls: false,
  sipMessageEnabled: false,
  blfEnabled: false,
  theme: defaultConfig.settings.theme,
  audioDevices: {
    inputDeviceId: '',
    outputDeviceId: '',
    ringtoneDeviceId: ''
  }
});

function hasLocalStorage(){
  try {
    if (!globalThis.localStorage) return false;
    const testKey = `${STORAGE_KEY}_test`;
    globalThis.localStorage.setItem(testKey, testKey);
    globalThis.localStorage.removeItem(testKey);
    return true;
  } catch (error) {
    return false;
  }
}

function hasSessionStorage(){
  try {
    return Boolean(globalThis.sessionStorage);
  } catch (error) {
    return false;
  }
}

function normalizeSettings(settings = {}){
  const nextSettings = {
    ...defaultSettings,
    ...settings,
    audioDevices: {
      ...defaultSettings.audioDevices,
      ...(settings.audioDevices || {})
    }
  };

  nextSettings.companyWebsite = defaultSettings.companyWebsite;
  nextSettings.extension = String(nextSettings.extension || '').trim() || defaultSettings.extension;
  nextSettings.sipDomain = String(nextSettings.sipDomain || '').trim() || defaultSettings.sipDomain;
  nextSettings.websocketUrl = String(nextSettings.websocketUrl || '').trim() || defaultSettings.websocketUrl;
  nextSettings.sipUri = String(nextSettings.sipUri || '').trim() || `sip:${nextSettings.extension}@${nextSettings.sipDomain}`;
  nextSettings.displayName = String(nextSettings.displayName || '').trim() || nextSettings.extension;
  nextSettings.password = String(nextSettings.password || '');
  if (hasLinkedExtension) {
    if (hasManagedPassword) nextSettings.password = phoneAccount.sipPassword;
    else if (nextSettings.extension !== phoneAccount.extension) nextSettings.password = '';
    nextSettings.extension = phoneAccount.extension;
    nextSettings.sipDomain = defaultConfig.sip.sipDomain;
    nextSettings.websocketUrl = defaultConfig.sip.websocketUrl;
    nextSettings.sipUri = 'sip:' + phoneAccount.extension + '@' + nextSettings.sipDomain;
    nextSettings.displayName = phoneAccount.extension;
  }
  nextSettings.iceServers = Array.isArray(nextSettings.iceServers)
    ? nextSettings.iceServers.map((server) => ({
        urls: Array.isArray(server?.urls)
          ? server.urls.map((url) => String(url || '').trim()).filter(Boolean)
          : String(server?.urls || '').split(/[\n,]+/).map((url) => url.trim()).filter(Boolean),
        username: String(server?.username || ''),
        credential: String(server?.credential || '')
      })).filter((server) => server.urls.length)
    : [];
  nextSettings.sessionTimers = nextSettings.sessionTimers !== false;
  nextSettings.rememberPassword = nextSettings.rememberPassword !== false;
  nextSettings.autoAnswer = Boolean(nextSettings.autoAnswer);
  nextSettings.autoRecordCalls = Boolean(nextSettings.autoRecordCalls);
  nextSettings.autoHoldOnSwitch = Boolean(nextSettings.autoHoldOnSwitch);
  nextSettings.transferMode = nextSettings.transferMode === 'attended' ? 'attended' : 'blind';
  nextSettings.callWaiting = nextSettings.callWaiting !== false;
  nextSettings.dialPlanRules = String(nextSettings.dialPlanRules || '');
  nextSettings.ringtoneStyle = nextSettings.ringtoneStyle === 'silent' ? 'silent' : 'classic';
  nextSettings.headsetControls = Boolean(nextSettings.headsetControls);
  nextSettings.sipMessageEnabled = Boolean(nextSettings.sipMessageEnabled);
  nextSettings.blfEnabled = Boolean(nextSettings.blfEnabled);
  nextSettings.theme = nextSettings.theme === 'dark' ? 'dark' : 'light';

  return nextSettings;
}

function readStoredSettings(){

  try {
    const entry = document.cookie.split('; ').find((item) => item.startsWith(STORAGE_KEY + '='));
    const parsed = JSON.parse(entry ? decodeURIComponent(entry.slice(STORAGE_KEY.length + 1)) : '{}');
    const settings = parsed && typeof parsed === 'object' ? parsed : {};
    if (settings.rememberPassword !== false && hasLocalStorage()) {
      const stored = JSON.parse(globalThis.localStorage.getItem(PASSWORD_KEY) || '{}');
      settings.password = stored.extension === settings.extension ? String(stored.password || '') : '';
    } else if (settings.rememberPassword === false && hasSessionStorage()) {
      const stored = JSON.parse(globalThis.sessionStorage.getItem(SESSION_PASSWORD_KEY) || '{}');
      settings.password = stored.extension === settings.extension ? String(stored.password || '') : '';
    }
    if (hasLocalStorage()) settings.iceServers = JSON.parse(globalThis.localStorage.getItem(ICE_KEY) || 'null') || settings.iceServers;
    return settings;
  } catch (error) {
    console.warn('Unable to parse stored phone settings', error);
    return {};
  }
}

function dispatchSettingsChanged(settings){
  if (typeof globalThis.dispatchEvent !== 'function') return;
  const event = typeof CustomEvent === 'function'
    ? new CustomEvent('settings:changed', { detail: { settings } })
    : new Event('settings:changed');
  globalThis.dispatchEvent(event);
}

export function getSettings(){
  return normalizeSettings({
    ...defaultSettings,
    ...readStoredSettings()
  });
}

export function saveSettings(settings){
  const nextSettings = normalizeSettings(settings);

  const persistentSettings = { ...nextSettings, password: '', iceServers: nextSettings.iceServers.map(({ urls }) => ({ urls })) };
  document.cookie = STORAGE_KEY + '=' + encodeURIComponent(JSON.stringify(persistentSettings)) + '; Max-Age=31536000; Path=' + location.pathname.replace(/[^/]*$/, '') + '; SameSite=Strict' + (location.protocol === 'https:' ? '; Secure' : '');
  if (hasLocalStorage()) {
    globalThis.localStorage.setItem(ICE_KEY, JSON.stringify(nextSettings.iceServers));
    if (!hasManagedPassword && nextSettings.rememberPassword) globalThis.localStorage.setItem(PASSWORD_KEY, JSON.stringify({ extension: nextSettings.extension, password: nextSettings.password }));
    else globalThis.localStorage.removeItem(PASSWORD_KEY);
  }
  if (hasSessionStorage()) {
    if (!hasManagedPassword && nextSettings.rememberPassword === false && nextSettings.password) {
      globalThis.sessionStorage.setItem(SESSION_PASSWORD_KEY, JSON.stringify({ extension: nextSettings.extension, password: nextSettings.password }));
    } else {
      globalThis.sessionStorage.removeItem(SESSION_PASSWORD_KEY);
    }
  }

  dispatchSettingsChanged(nextSettings);
  return nextSettings;
}

export function updateSetting(key, value){
  return saveSettings({
    ...getSettings(),
    [key]: value
  });
}

export function resetSettings(){
  return saveSettings({ ...defaultSettings });
}

export function clearStoredSettings(){
  document.cookie = STORAGE_KEY + '=; Max-Age=0; Path=' + location.pathname.replace(/[^/]*$/, '') + '; SameSite=Strict' + (location.protocol === 'https:' ? '; Secure' : '');
  dispatchSettingsChanged(getSettings());
}

export function clearLocalData(){
  if (hasLocalStorage()) {
    globalThis.localStorage.removeItem(CALL_LOGS_STORAGE_KEY);
    globalThis.localStorage.removeItem(RECORDINGS_STORAGE_KEY);
  }

  if (typeof globalThis.dispatchEvent === 'function') {
    const event = typeof CustomEvent === 'function'
      ? new CustomEvent('calllogs:changed')
      : new Event('calllogs:changed');
    globalThis.dispatchEvent(event);
  }
}



