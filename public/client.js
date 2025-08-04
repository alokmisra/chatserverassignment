const socket = io();
const form = document.getElementById('form');
const input = document.getElementById('input');
const usernameInput = document.getElementById('username');
const messages = document.getElementById('messages');

form.addEventListener('submit', function (e) {
  e.preventDefault();
  if (input.value && usernameInput.value) {
    socket.emit('chat message', {
      username: usernameInput.value,
      message: input.value
    });
    input.value = '';
  }
});

socket.on('chat message', function ({ username, message, timestamp }) {
  const item = document.createElement('li');
  item.textContent = `[${timestamp}] ${username}: ${message}`;
  messages.appendChild(item);
  window.scrollTo(0, document.body.scrollHeight);
});

socket.on('chat history', function (msgs) {
  msgs.forEach(({ username, message, timestamp }) => {
    const item = document.createElement('li');
    item.textContent = `[${timestamp}] ${username}: ${message}`;
    messages.appendChild(item);
  });
});
