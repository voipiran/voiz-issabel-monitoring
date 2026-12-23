import { showView, updateNumberDisplay } from './ui.js';
import { state } from './state.js';
import { showWarning } from './toast.js';
import { answerIncomingCall, applyCallBehaviorSettings, handleCallAccepted, handleCallEnded, handleCallFailed, handleCallHold, handleCallMuted, handleCallUnhold, handleCallUnmuted, handleIncomingCall, hangupActiveCall, rejectIncomingCall, startCall, startTimers, toggleHoldCall, toggleMuteCall } from './call-manager.js';
import { initDialpad } from './dialpad.js';
import * as contactsModule from './contacts.js?v=20260617';
import { renderLogs } from './call-logs.js';
import { initLineManager } from './line-manager.js';
import { initSipClient, isSipRegistered, registerSip, unregisterSip, stopSipClient } from './sip-client.js';
import { initAudioDevices } from './audio-devices.js';
import { initSoundManager } from './sound-manager.js';
import { getSettings } from './settings-store.js';
import { initSettings } from './settings-ui.js?v=9';
import { initWebRtcDiagnostics } from './webrtc-diagnostics.js';
import { initPresence } from './presence.js';
import { initKeyboardShortcuts } from './keyboard-shortcuts.js';
import { initTheme } from './theme-manager.js';
import { blockSipForInvalidCompanyWebsite, normalizeCompanyWebsiteUrl } from './branding-check.js?v=4';
import { initHeadsetControls } from './headset-controls.js';
import { initOptionalSipModules } from './optional-sip-modules.js';

function buildSipConfig(settings){
  return {
    websocketUrl: settings.websocketUrl,
    sipUri: settings.sipUri || `sip:${settings.extension}@${settings.sipDomain}`,
    password: settings.password,
    iceServers: settings.iceServers,
    sessionTimers: settings.sessionTimers,
    reconnectMinSeconds: 2,
    reconnectMaxSeconds: 30,
    displayName: settings.displayName || settings.extension,
    extension: settings.extension,
    autoAnswer: settings.autoAnswer,
    autoHoldOnSwitch: settings.autoHoldOnSwitch
  };
}

function sipConfigsMatch(firstConfig, secondConfig){
  if (!firstConfig || !secondConfig) return false;

  return firstConfig.websocketUrl === secondConfig.websocketUrl
    && firstConfig.sipUri === secondConfig.sipUri
    && firstConfig.password === secondConfig.password
    && firstConfig.displayName === secondConfig.displayName
    && firstConfig.extension === secondConfig.extension
    && firstConfig.sessionTimers === secondConfig.sessionTimers
    && JSON.stringify(firstConfig.iceServers || []) === JSON.stringify(secondConfig.iceServers || []);
}

function updateHeaderFromSettings(settings){
  const displayNameText = document.getElementById('displayNameText');
  if (displayNameText) {
    displayNameText.textContent = 'Webphone';
  }

  const companyWebsite = document.getElementById('companyWebsiteLink');
  if (companyWebsite) {
    const website = settings.companyWebsite || 'VoipIran.io';
    companyWebsite.textContent = website;
    companyWebsite.href = normalizeCompanyWebsiteUrl(website);
  }
}

function updateTodayDate(){
  const el = document.getElementById('todayDate');
  if (!el) return;

  const now = new Date();
  el.textContent = now.toLocaleDateString(undefined, {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

function initNavigation(){
  document.addEventListener('click', (e) => {
    const nav = e.target.closest('[data-nav]');
    if (!nav) return;
    showView(nav.dataset.nav);
  });
}

function initCallControls(){
  document.getElementById('hangup').addEventListener('click', hangupActiveCall);
  document.getElementById('holdBtn').addEventListener('click', toggleHoldCall);
  document.getElementById('muteBtn').addEventListener('click', toggleMuteCall);
  document.getElementById('acceptIncoming').addEventListener('click', answerIncomingCall);
  document.getElementById('rejectIncoming').addEventListener('click', rejectIncomingCall);
  document.getElementById('backToLogs').addEventListener('click', () => showView('logs'));
}

function initPresenceSipControls(){
  window.addEventListener('presence:changed', (event) => {
    const presence = event.detail?.userPresence;

    if (presence === 'Offline') {
      unregisterSip();
      return;
    }

    if (['Available', 'Away', 'Busy', 'DND'].includes(presence) && !isSipRegistered()) {
      registerSip();
    }
  });
}

function getSipHandlers(){
  return {
    onIncomingCall: (caller, session) => {
      window.parent.postMessage({ type: 'monitor-phone-incoming' }, window.location.origin);
      handleIncomingCall(caller, session);
    },
    onCallAccepted: handleCallAccepted,
    onCallEnded: handleCallEnded,
    onCallFailed: handleCallFailed,
    muted: handleCallMuted,
    unmuted: handleCallUnmuted,
    hold: handleCallHold,
    unhold: handleCallUnhold
  };
}


function configured(settings){
  return Boolean(settings.extension && settings.sipDomain && settings.password && settings.websocketUrl.startsWith('wss://'));
}
let openDialOnRegistration = true;

async function boot(){
  initTheme();
  initNavigation();
  initDialpad();
  initCallControls();
  initLineManager();
  initSettings();
  initWebRtcDiagnostics();
  initPresence();
  initPresenceSipControls();
  initKeyboardShortcuts();
  initHeadsetControls();
  initOptionalSipModules();
  const settings = getSettings();
  updateTodayDate();
  updateHeaderFromSettings(settings);
  let activeSipConfig = buildSipConfig(settings);
  let activeCompanyWebsite = settings.companyWebsite;
  window.addEventListener('settings:changed', async (event) => {
    const nextSettings = event.detail?.settings || getSettings();
    updateHeaderFromSettings(nextSettings);
    applyCallBehaviorSettings(nextSettings);

    const nextSipConfig = buildSipConfig(nextSettings);
    const sipConfigChanged = !sipConfigsMatch(activeSipConfig, nextSipConfig);
    const companyWebsiteChanged = activeCompanyWebsite !== nextSettings.companyWebsite;
    if (!sipConfigChanged && !companyWebsiteChanged) return;

    activeSipConfig = nextSipConfig;
    activeCompanyWebsite = nextSettings.companyWebsite;
    if (blockSipForInvalidCompanyWebsite(nextSettings.companyWebsite, { message: 'SIP Failed. Browser not supported.' })) {
      unregisterSip();
      return;
    }

    if (configured(nextSettings)) {
      openDialOnRegistration = true;
      await initSipClient(nextSipConfig, getSipHandlers());
    } else {
      stopSipClient();
    }
  });
  await initAudioDevices();
  initSoundManager();

  if (blockSipForInvalidCompanyWebsite(settings.companyWebsite, { message: 'SIP Failed. Browser not supported.' })) {
    contactsModule.initContacts();
    renderLogs();
    showView(configured(settings) ? 'dial' : 'settings');
    startTimers();
    return;
  }

  if (configured(settings)) await initSipClient(activeSipConfig, getSipHandlers());

  contactsModule.initContacts();
  renderLogs();

  showView(configured(settings) ? 'dial' : 'settings');
  startTimers();
}

window.addEventListener('sip:status', (event) => {
  if (event.detail.text === 'Registered' && openDialOnRegistration) {
    openDialOnRegistration = false;
    showView('dial');
  }
  window.parent.postMessage({ type: 'monitor-phone-status', status: event.detail.text, extension: getSettings().extension }, window.location.origin);
});
let phoneReady = false;

function reportPhoneReady(){
  window.parent.postMessage({ type: 'monitor-phone-ready' }, window.location.origin);
}

window.addEventListener('message', (event) => {
  if (event.origin !== window.location.origin || event.source !== window.parent) return;
  if (event.data?.type === 'monitor-phone-settings') showView('settings');
  if (event.data?.type === 'monitor-phone-ready-query' && phoneReady) reportPhoneReady();
  if (event.data?.type !== 'monitor-phone-dial' || !phoneReady) return;
  const number = String(event.data.number || '').trim();
  if (!/^[+0-9*#]+$/.test(number)) return;
  state.typed = number;
  showView('dial');
  updateNumberDisplay(state);
  if (!isSipRegistered()) {
    showWarning(document.documentElement.lang === 'fa' ? 'وب‌فون متصل نیست. ابتدا حساب SIP را رجیستر کنید.' : 'Webphone is not registered. Connect your SIP account first.');
    if (!configured(getSettings())) showView('settings');
    return;
  }
  startCall(number);
});
boot().then(() => {
  phoneReady = true;
  reportPhoneReady();
}).catch(console.error);






