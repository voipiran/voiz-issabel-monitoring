// The authenticated bootstrap installs this context before importing the phone.
const account = globalThis.__issabelPhoneAccount;
if (!account || !/^[a-f0-9]{64}$/.test(account.scope)) {
  throw new Error('Webphone requires an authenticated Issabel account.');
}

export const phoneAccount = Object.freeze({
  scope: account.scope,
  username: String(account.username || ''),
  extension: String(account.extension || ''),
  sipPassword: String(account.sipPassword || '')
});
export const hasLinkedExtension = Boolean(phoneAccount.extension);
export const hasManagedPassword = Boolean(hasLinkedExtension && phoneAccount.sipPassword);
const prefix = 'issabel_webphone_' + phoneAccount.scope + '_';

export function scopedKey(name){
  return prefix + name;
}

export function clearScopedStorage(){
  for (const storage of [globalThis.localStorage, globalThis.sessionStorage]) {
    if (!storage) continue;
    const keys = [];
    for (let index = 0; index < storage.length; index++) {
      const key = storage.key(index);
      if (key?.startsWith(prefix)) keys.push(key);
    }
    keys.forEach((key) => storage.removeItem(key));
  }
}
