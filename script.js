/* script.js - lógica mínima para interactividad */
const chats = [
  {
    id: 'a',
    name: 'Ana Gómez',
    last: '¿Te va bien a las 6?',
    time: '09:12',
    avatar: 'AG',
    messages: [
      {from: 'them', text: 'Hola, ¿cómo estás?', time: '08:45'},
      {from: 'me', text: 'Bien, ¿y tú?', time: '08:46'},
      {from: 'them', text: 'Perfecto! ¿Te va bien a las 6?', time: '09:12'}
    ]
  },
  {
    id: 'b',
    name: 'Trabajo - Proyecto X',
    last: 'Enviar reporte final',
    time: '08:30',
    avatar: 'PX',
    messages: [
      {from: 'them', text: 'Subo la versión 2 mañana.', time: '07:01'},
      {from: 'me', text: 'Perfecto, lo reviso.', time: '07:12'}
    ]
  },
  {
    id: 'c',
    name: 'Grupo Familia',
    last: 'Foto del almuerzo',
    time: 'Ayer',
    avatar: 'F',
    messages: [
      {from:'them', text: '¿Quién trae postre?', time: 'Ayer 13:22'}
    ]
  }
];

const chatListEl = document.getElementById('chatList');
const messagesEl = document.getElementById('messages');
const headerNameEl = document.getElementById('headerName');
const headerAvatarEl = document.getElementById('headerAvatar');
const headerStatusEl = document.getElementById('headerStatus');
const composeForm = document.getElementById('composeForm');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const sidebarEl = document.getElementById('sidebar');
const menuToggle = document.getElementById('menuToggle');
const emptyState = document.getElementById('emptyState');
const searchInput = document.getElementById('searchInput');

let activeChatId = null;

/* Render lista de chats */
function renderChatList(filter = '') {
  chatListEl.innerHTML = '';
  const normalizedFilter = filter.trim().toLowerCase();
  chats.forEach(chat => {
    if(normalizedFilter && !(chat.name.toLowerCase().includes(normalizedFilter) || chat.last.toLowerCase().includes(normalizedFilter))) return;
    const li = document.createElement('li');
    li.className = 'chat-item';
    li.dataset.id = chat.id;
    li.setAttribute('role','listitem');
    li.innerHTML = `
      <div class="avatar" aria-hidden="true">${chat.avatar}</div>
      <div class="chat-meta">
        <div class="top">
          <div class="name">${chat.name}</div>
          <div class="time small">${chat.time}</div>
        </div>
        <div class="preview">${chat.last}</div>
      </div>
    `;
    li.addEventListener('click', () => openChat(chat.id));
    chatListEl.appendChild(li);
  });
}

/* Abrir chat */
function openChat(id) {
  activeChatId = id;
  // marcar activo en la lista
  document.querySelectorAll('.chat-item').forEach(el => el.classList.toggle('active', el.dataset.id === id));
  const chat = chats.find(c => c.id === id);
  headerNameEl.textContent = chat.name;
  headerAvatarEl.textContent = chat.avatar;
  headerStatusEl.textContent = 'En línea';

  // render mensajes
  renderMessages(chat.messages);

  // cerrar sidebar en móvil
  if(window.innerWidth <= 880) {
    sidebarEl.classList.remove('open');
  }
}

/* Render mensajes */
function renderMessages(messages) {
  messagesEl.innerHTML = '';
  if(!messages || messages.length === 0){
    messagesEl.appendChild(emptyState);
    return;
  }
  messages.forEach(m => {
    const row = document.createElement('div');
    row.className = 'msg-row';
    const bubble = document.createElement('div');
    bubble.className = 'msg ' + (m.from === 'me' ? 'outgoing' : 'incoming');
    bubble.innerHTML = `<div class="text">${escapeHtml(m.text)}</div><div class="time">${m.time}</div>`;
    if(m.from === 'me'){
      row.style.justifyContent = 'flex-end';
    } else {
      row.style.justifyContent = 'flex-start';
    }
    row.appendChild(bubble);
    messagesEl.appendChild(row);
  });

  // auto-scroll al final
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

/* Enviar mensaje (simulado local) */
composeForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = messageInput.value.trim();
  if(!text || !activeChatId) return;
  const now = new Date();
  const time = now.getHours().toString().padStart(2,'0') + ':' + now.getMinutes().toString().padStart(2,'0');
  const chat = chats.find(c => c.id === activeChatId);
  const msg = {from: 'me', text, time};
  chat.messages.push(msg);
  chat.last = text;
  chat.time = time;
  // re-render
  renderMessages(chat.messages);
  renderChatList(searchInput.value);
  messageInput.value = '';
  messageInput.focus();

  // simulación: respuesta automática después de 700ms
  setTimeout(()=> {
    const replyTime = new Date();
    const replyTimeStr = replyTime.getHours().toString().padStart(2,'0') + ':' + replyTime.getMinutes().toString().padStart(2,'0');
    chat.messages.push({from:'them', text:'Gracias — respuesta automática', time: replyTimeStr});
    renderMessages(chat.messages);
    renderChatList(searchInput.value);
  }, 700);
});

/* Toggle sidebar (móvil) */
menuToggle.addEventListener('click', () => {
  sidebarEl.classList.toggle('open');
});

/* Close sidebar when clicking outside on mobile */
document.addEventListener('click', (e) => {
  if(window.innerWidth > 880) return;
  if(!sidebarEl.classList.contains('open')) return;
  const target = e.target;
  if(!sidebarEl.contains(target) && !menuToggle.contains(target)){
    sidebarEl.classList.remove('open');
  }
});

/* Simple search */
searchInput.addEventListener('input', (e) => {
  renderChatList(e.target.value);
});

/* Escape HTML to prevent injection in this demo */
function escapeHtml(unsafe) {
  return unsafe
    .replaceAll('&','&amp;')
    .replaceAll('<','&lt;')
    .replaceAll('>','&gt;')
    .replaceAll('"','&quot;')
    .replaceAll("'", '&#039;');
}

/* Inicialización */
function init(){
  renderChatList();
  // show empty state
  messagesEl.innerHTML = '';
  messagesEl.appendChild(emptyState);
  // make first chat selected on wide screens
  if(window.innerWidth > 880 && chats.length > 0){
    openChat(chats[0].id);
  }
}
init();

/* Accessibility: focus first input on load */
window.addEventListener('load', () => {
  searchInput.focus();
});