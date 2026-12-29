const hostField = document.getElementById('host');
const tokenField = document.getElementById('pair-token');
const textInput = document.getElementById('text-input');
const status = document.getElementById('status');
const pairMessage = document.getElementById('pair-message');
const message = document.getElementById('message');
let socket;
let host = '';
let port = '8787';
const params = new URLSearchParams(location.search);
const savedToken = params.get('token') || localStorage.getItem('chilko-pair-token') || '';
const fromLanPage = location.protocol === 'http:' && location.pathname.startsWith('/remote/') && location.hostname !== '127.0.0.1';
port = fromLanPage ? (location.port || '8787') : (localStorage.getItem('chilko-port') || '8787');
hostField.value = fromLanPage ? location.hostname : (localStorage.getItem('chilko-host') || '');
tokenField.value = savedToken;
document.getElementById('server-port').textContent = port;

function setStatus(connected, label) {
  status.classList.toggle('connected', connected);
  status.querySelector('span').textContent = label;
}
function showControlScreen() {
  document.getElementById('pair-screen').hidden = true;
  document.getElementById('control-screen').hidden = false;
}
function connect() {
  host = hostField.value.trim().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
  const parts = host.split('.').map(Number);
  if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) {
    pairMessage.textContent = 'Saisissez une adresse IPv4 valide.';
    return;
  }
  const pairingToken = tokenField.value.trim();
  if (!pairingToken) { pairMessage.textContent = 'Saisissez le jeton affiché sur Chilko TV.'; return; }
  localStorage.setItem('chilko-host', host);
  localStorage.setItem('chilko-port', port);
  localStorage.setItem('chilko-pair-token', pairingToken);
  if (location.protocol === 'https:') {
    location.assign(`http://${host}:8787/remote/index.html?token=${encodeURIComponent(pairingToken)}`);
    return;
  }
  if (socket) socket.close();
  setStatus(false, 'Connexion…');
  pairMessage.textContent = '';
  socket = new WebSocket(`ws://${host}:${port}/ws?token=${encodeURIComponent(pairingToken)}`);
  socket.addEventListener('open', () => {
    setStatus(true, 'Connecté');
    showControlScreen();
    loadGames();
  });
  socket.addEventListener('close', () => setStatus(false, 'Déconnecté'));
  socket.addEventListener('error', () => { setStatus(false, 'Déconnecté'); pairMessage.textContent = 'Connexion impossible. Vérifiez le Wi-Fi, l’adresse et le pare-feu.'; });
  socket.addEventListener('message', (event) => {
    const data = JSON.parse(event.data);
    if (data.type === 'error') message.textContent = data.message;
  });
}
function send(payload) {
  if (!socket || socket.readyState !== WebSocket.OPEN) { message.textContent = 'Connectez d’abord la télécommande au PC.'; return; }
  socket.send(JSON.stringify(payload));
}
async function loadGames() {
  try {
    const catalog = await fetch(`http://${host}:${port}/games/catalog.json`).then((response) => response.ok ? response.json() : { games: [] });
    const list = document.getElementById('game-list');
    list.replaceChildren();
    (catalog.games || []).forEach((game) => {
      const button = document.createElement('button');
      button.dataset.game = game.id;
      button.innerHTML = `<b>${game.name}</b><small>${game.category || 'Jeu'}</small>`;
      button.addEventListener('click', () => send({ type: 'game_launch', id: game.id }));
      list.append(button);
    });
  } catch {
    document.getElementById('game-list').textContent = 'Aucun jeu détecté.';
  }
}
document.getElementById('connect').addEventListener('click', connect);
hostField.addEventListener('keydown', (event) => { if (event.key === 'Enter') connect(); });
tokenField.addEventListener('keydown', (event) => { if (event.key === 'Enter') connect(); });
document.querySelectorAll('[data-key]').forEach((button) => button.addEventListener('click', () => send({ type: 'key', key: button.dataset.key })));
document.querySelectorAll('[data-media]').forEach((button) => button.addEventListener('click', () => send({ type: 'media', action: button.dataset.media })));
document.querySelectorAll('[data-launch]').forEach((button) => button.addEventListener('click', () => send({ type: 'launch', id: button.dataset.launch })));
document.getElementById('text-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const text = textInput.value;
  if (!text.trim()) return;
  send({ type: 'type_text', text });
  textInput.value = '';
  textInput.blur();
});
document.getElementById('tv-mode').addEventListener('click', () => {
  document.getElementById('tv-mode-view').hidden = false;
  document.getElementById('game-mode-view').hidden = true;
  document.getElementById('tv-mode').classList.add('active');
  document.getElementById('game-mode').classList.remove('active');
});
document.getElementById('game-mode').addEventListener('click', () => {
  document.getElementById('tv-mode-view').hidden = true;
  document.getElementById('game-mode-view').hidden = false;
  document.getElementById('tv-mode').classList.remove('active');
  document.getElementById('game-mode').classList.add('active');
});
if (hostField.value && savedToken) connect();
