// Global state
let currentUser = null;
let messages = [];
let messageIdCounter = 0;

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    loadUserData();
    checkAuth();
});

// Authentication functions
function checkAuth() {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showChatScreen();
    } else {
        showAuthScreen();
    }
}

function showAuthScreen() {
    document.getElementById('auth-screen').classList.add('active');
    document.getElementById('chat-screen').classList.remove('active');
    document.getElementById('profile-screen').classList.remove('active');
}

function showChatScreen() {
    document.getElementById('auth-screen').classList.remove('active');
    document.getElementById('chat-screen').classList.add('active');
    document.getElementById('profile-screen').classList.remove('active');
    
    if (currentUser) {
        document.getElementById('current-user').textContent = currentUser.username;
        loadMessages();
    }
}

function showProfile() {
    document.getElementById('auth-screen').classList.remove('active');
    document.getElementById('chat-screen').classList.remove('active');
    document.getElementById('profile-screen').classList.add('active');
    
    // Load profile data
    document.getElementById('profile-username').textContent = currentUser.username;
    document.getElementById('profile-game').value = currentUser.game || '';
    updateGameStatus();
}

function backToChat() {
    showChatScreen();
}

function showLogin() {
    document.getElementById('login-form').classList.remove('hidden');
    document.getElementById('register-form').classList.add('hidden');
}

function showRegister() {
    document.getElementById('login-form').classList.add('hidden');
    document.getElementById('register-form').classList.remove('hidden');
}

function register() {
    const username = document.getElementById('register-username').value.trim();
    const password = document.getElementById('register-password').value;
    
    if (!username || !password) {
        alert('Please enter both username and password');
        return;
    }
    
    // Get existing users
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Check if username already exists
    if (users.find(u => u.username === username)) {
        alert('Username already exists. Please choose another one.');
        return;
    }
    
    // Create new user
    const newUser = {
        username: username,
        password: password,
        game: '',
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    // Auto-login
    currentUser = newUser;
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    // Clear form
    document.getElementById('register-username').value = '';
    document.getElementById('register-password').value = '';
    
    showChatScreen();
}

function login() {
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;
    
    if (!username || !password) {
        alert('Please enter both username and password');
        return;
    }
    
    // Get existing users
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Find user
    const user = users.find(u => u.username === username && u.password === password);
    
    if (!user) {
        alert('Invalid username or password');
        return;
    }
    
    currentUser = user;
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    // Clear form
    document.getElementById('login-username').value = '';
    document.getElementById('login-password').value = '';
    
    showChatScreen();
}

function logout() {
    localStorage.removeItem('currentUser');
    currentUser = null;
    messages = [];
    document.getElementById('chat-area').innerHTML = '';
    showAuthScreen();
    showLogin();
}

// Profile functions
function saveProfile() {
    const game = document.getElementById('profile-game').value.trim();
    currentUser.game = game;
    
    // Update in users list
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const userIndex = users.findIndex(u => u.username === currentUser.username);
    if (userIndex !== -1) {
        users[userIndex].game = game;
        localStorage.setItem('users', JSON.stringify(users));
    }
    
    // Update current user
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    updateGameStatus();
    alert('Profile saved successfully!');
}

function updateGameStatus() {
    const gameStatus = document.getElementById('game-status');
    if (currentUser.game) {
        gameStatus.textContent = `Playing ${currentUser.game}`;
    } else {
        gameStatus.textContent = 'Not currently playing any game';
    }
}

// Chat functions
function loadUserData() {
    // Initialize users if not exists
    if (!localStorage.getItem('users')) {
        localStorage.setItem('users', JSON.stringify([]));
    }
}

function loadMessages() {
    messages = JSON.parse(localStorage.getItem('messages') || '[]');
    displayMessages();
}

function saveMessages() {
    localStorage.setItem('messages', JSON.stringify(messages));
}

function displayMessages() {
    const chatArea = document.getElementById('chat-area');
    chatArea.innerHTML = '';
    
    messages.forEach(msg => {
        const messageElement = createMessageElement(msg);
        chatArea.appendChild(messageElement);
    });
    
    // Scroll to bottom
    chatArea.scrollTop = chatArea.scrollHeight;
}

function createMessageElement(msg) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message';
    messageDiv.id = `message-${msg.id}`;
    
    const headerDiv = document.createElement('div');
    headerDiv.className = 'message-header';
    
    const userSpan = document.createElement('span');
    userSpan.className = 'message-user';
    userSpan.textContent = msg.username;
    
    const timerSpan = document.createElement('span');
    timerSpan.className = 'message-timer';
    timerSpan.id = `timer-${msg.id}`;
    
    if (msg.deleteAfter === 'infinite') {
        timerSpan.textContent = 'Permanent';
    } else {
        updateMessageTimer(msg.id);
    }
    
    headerDiv.appendChild(userSpan);
    headerDiv.appendChild(timerSpan);
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.textContent = msg.content;
    
    messageDiv.appendChild(headerDiv);
    messageDiv.appendChild(contentDiv);
    
    return messageDiv;
}

function updateMessageTimer(messageId) {
    const msg = messages.find(m => m.id === messageId);
    if (!msg || msg.deleteAfter === 'infinite') return;
    
    const timerSpan = document.getElementById(`timer-${messageId}`);
    if (!timerSpan) return;
    
    const now = Date.now();
    const elapsed = Math.floor((now - msg.timestamp) / 1000);
    const remaining = msg.deleteAfter - elapsed;
    
    if (remaining <= 0) {
        deleteMessage(messageId);
    } else {
        timerSpan.textContent = `Deletes in ${remaining}s`;
        setTimeout(() => updateMessageTimer(messageId), 1000);
    }
}

function deleteMessage(messageId) {
    messages = messages.filter(m => m.id !== messageId);
    saveMessages();
    
    const messageElement = document.getElementById(`message-${messageId}`);
    if (messageElement) {
        messageElement.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            messageElement.remove();
        }, 300);
    }
}

function postMessage() {
    const input = document.getElementById('message-input');
    const deleteTimer = document.getElementById('delete-timer');
    const content = input.value.trim();
    
    if (!content) {
        alert('Please enter a message');
        return;
    }
    
    const message = {
        id: messageIdCounter++,
        username: currentUser.username,
        content: content,
        timestamp: Date.now(),
        deleteAfter: deleteTimer.value === 'infinite' ? 'infinite' : parseInt(deleteTimer.value)
    };
    
    messages.push(message);
    saveMessages();
    
    // Add message to display
    const chatArea = document.getElementById('chat-area');
    const messageElement = createMessageElement(message);
    chatArea.appendChild(messageElement);
    chatArea.scrollTop = chatArea.scrollHeight;
    
    // Start timer if not infinite
    if (message.deleteAfter !== 'infinite') {
        setTimeout(() => updateMessageTimer(message.id), 1000);
    }
    
    // Clear input
    input.value = '';
}

// Allow sending message with Ctrl+Enter
document.addEventListener('DOMContentLoaded', function() {
    const messageInput = document.getElementById('message-input');
    if (messageInput) {
        messageInput.addEventListener('keydown', function(e) {
            if (e.ctrlKey && e.key === 'Enter') {
                postMessage();
            }
        });
    }
});
