export const defaultConfig = {
  companyWebsite: 'VoipIran.io',
  sip: {
    extension: '',
    sipDomain: window.location.hostname,
    websocketUrl: 'wss://' + window.location.hostname + ':8089/ws',
    sipUri: '',
    displayName: '',
    password: '',
    iceServers: [],
    sessionTimers: true,
    reconnectMinSeconds: 2,
    reconnectMaxSeconds: 30
  },
  settings: {
    autoAnswer: false,
    autoHoldOnSwitch: true,
    autoRecordCalls: false,
    theme: 'dark'
  }
};



