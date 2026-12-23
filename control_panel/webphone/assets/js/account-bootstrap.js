const endpoint = '/index.php?menu=control_panel&rawmode=yes&action=webphoneIdentity';
const localMessage = document.documentElement.lang === 'fa'
  ? 'برای استفاده از وب‌فون، ابتدا با حساب مجاز ایزابل وارد پنل شوید.'
  : 'Sign in to Issabel with a permitted account to use Webphone.';

async function fetchIdentity(checkOnly = false){
  const response = await fetch(endpoint + (checkOnly ? '&check=1' : ''), {
    credentials: 'same-origin',
    cache: 'no-store',
    headers: { Accept: 'application/json' }
  });
  if (!response.ok) throw new Error('Webphone access denied');
  const identity = await response.json();
  if (identity.status !== 'success' || !/^[a-f0-9]{64}$/.test(identity.scope)) {
    throw new Error('Webphone access denied');
  }
  return identity;
}

function showAccessDenied(){
  document.querySelector('.frame')?.setAttribute('hidden', '');
  let message = document.getElementById('webphone-access-denied');
  if (!message) {
    message = document.createElement('p');
    message.id = 'webphone-access-denied';
    message.className = 'webphone-access-message';
    message.setAttribute('role', 'alert');
    document.body.appendChild(message);
  }
  message.textContent = localMessage;
  window.parent.postMessage({type:'monitor-phone-status',status:'Offline',extension:''}, location.origin);
}
async function boot(){
  let identity;
  try {
    identity = await fetchIdentity();
  } catch (error) {
    showAccessDenied();
    return;
  }
  globalThis.__issabelPhoneAccount = Object.freeze(identity);
  await import('./app.js?v=9');
  const { stopSipClient } = await import('./sip-client.js');

  // A second tab may sign out or change the Issabel session. Disconnect the
  // old operator before loading the new account; do not reuse its settings.
  let checking = false;
  let locked = false;
  async function recheck(){
    if (checking) return;
    checking = true;
    try {
      const current = await fetchIdentity(true);
      if (locked || current.scope !== identity.scope || current.extension !== identity.extension) {
        stopSipClient();
        location.reload();
      }
    } catch (error) {
      locked = true;
      stopSipClient();
      showAccessDenied();
    } finally {
      checking = false;
    }
  }
  window.setInterval(recheck, 15000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) recheck(); });
  window.addEventListener('pagehide', stopSipClient);
  window.addEventListener('pageshow', (event) => { if (event.persisted) location.reload(); });
}

boot().catch(() => showAccessDenied());

