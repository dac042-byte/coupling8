// Main app functionality
let currentUser = null;
let potentialMatches = [];
let currentCardIndex = 0;
let matches = [];
let currentMatchId = null;
let messagePollingInterval = null;

document.addEventListener('DOMContentLoaded', async () => {
  // Check if user is logged in
  await loadCurrentUser();

  if (!currentUser) {
    window.location.href = '/';
    return;
  }

  // Initialize app
  initializeNavigation();
  initializeSignOut();
  await loadPotentialMatches();
  setupSwipeButtons();
  setupMatchModal();
});

// Load current user
async function loadCurrentUser() {
  try {
    const response = await fetch('/api/user/current');
    if (response.ok) {
      currentUser = await response.json();
    }
  } catch (error) {
    console.error('Error loading user:', error);
  }
}

// Navigation
function initializeNavigation() {
  const navButtons = document.querySelectorAll('.nav-btn');
  navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const viewName = btn.dataset.view;
      switchView(viewName);

      // Update active nav button
      navButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });
}

function switchView(viewName) {
  const views = document.querySelectorAll('.view');
  views.forEach(view => view.classList.remove('active'));

  const targetView = document.getElementById(`${viewName}View`);
  if (targetView) {
    targetView.classList.add('active');
  }

  // Load data for the view
  if (viewName === 'matches') {
    loadMatches();
  } else if (viewName === 'discover') {
    if (potentialMatches.length === 0) {
      loadPotentialMatches();
    }
  }
}

// Sign out
function initializeSignOut() {
  const signoutBtn = document.getElementById('signoutBtn');
  signoutBtn.addEventListener('click', async () => {
    try {
      await fetch('/api/signout', { method: 'POST' });
      window.location.href = '/';
    } catch (error) {
      console.error('Error signing out:', error);
    }
  });
}

// Load potential matches
async function loadPotentialMatches() {
  try {
    const response = await fetch('/api/matches/potential');
    if (response.ok) {
      potentialMatches = await response.json();
      currentCardIndex = 0;
      displayCurrentCard();
    }
  } catch (error) {
    console.error('Error loading potential matches:', error);
  }
}

// Display current card
function displayCurrentCard() {
  const cardStack = document.getElementById('cardStack');
  cardStack.innerHTML = '';

  if (currentCardIndex >= potentialMatches.length) {
    cardStack.innerHTML = `
      <div class="no-more-cards">
        <div class="no-more-cards-icon">😊</div>
        <h3>That's everyone for now!</h3>
        <p>Check back later for more potential matches</p>
      </div>
    `;
    return;
  }

  const user = potentialMatches[currentCardIndex];
  const card = createProfileCard(user);
  cardStack.appendChild(card);
}

// Create profile card
function createProfileCard(user) {
  const card = document.createElement('div');
  card.className = 'profile-card';
  card.dataset.userId = user.id;

  const avatar = user.user_type === 'technical' ? '👨‍💻' : '💡';
  const typeClass = user.user_type === 'technical' ? 'technical' : 'non-technical';
  const typeName = user.user_type === 'technical' ? 'Technical' : 'Non-Technical';

  let profileDetails = '';
  if (user.user_type === 'technical') {
    profileDetails = `
      ${user.profile.skills ? `
        <div class="card-section">
          <h4>Skills & Technologies</h4>
          <p>${user.profile.skills}</p>
        </div>
      ` : ''}
      ${user.profile.previous_projects ? `
        <div class="card-section">
          <h4>Previous Projects</h4>
          <p>${user.profile.previous_projects}</p>
        </div>
      ` : ''}
      ${user.profile.rating > 0 ? `
        <div class="card-section">
          <h4>Rating</h4>
          <p>⭐ ${user.profile.rating.toFixed(1)} (${user.profile.num_ratings} reviews)</p>
        </div>
      ` : ''}
    `;
  } else {
    profileDetails = `
      ${user.profile.project_idea ? `
        <div class="card-section">
          <h4>Project Idea</h4>
          <p>${user.profile.project_idea}</p>
        </div>
      ` : ''}
      ${user.profile.project_timeline ? `
        <div class="card-section">
          <h4>Timeline</h4>
          <p>${user.profile.project_timeline}</p>
        </div>
      ` : ''}
      ${user.profile.equity_offered ? `
        <div class="card-section">
          <h4>Equity Offered</h4>
          <p>${user.profile.equity_offered}</p>
        </div>
      ` : ''}
      ${user.profile.payment_offered ? `
        <div class="card-section">
          <h4>Payment</h4>
          <p>${user.profile.payment_offered}</p>
        </div>
      ` : ''}
    `;
  }

  card.innerHTML = `
    <div class="card-image">${avatar}</div>
    <div class="card-content">
      <div class="card-header">
        <h3 class="card-name">${user.name}</h3>
        <p class="card-info">📍 ${user.university}, ${user.country}</p>
        <span class="user-type-badge ${typeClass}">${typeName}</span>
      </div>
      ${user.bio ? `
        <div class="card-section">
          <h4>About</h4>
          <p>${user.bio}</p>
        </div>
      ` : ''}
      ${profileDetails}
    </div>
  `;

  return card;
}

// Setup swipe buttons
function setupSwipeButtons() {
  const passBtn = document.getElementById('passBtn');
  const likeBtn = document.getElementById('likeBtn');

  passBtn.addEventListener('click', () => swipe('left'));
  likeBtn.addEventListener('click', () => swipe('right'));
}

// Swipe action
async function swipe(direction) {
  if (currentCardIndex >= potentialMatches.length) return;

  const card = document.querySelector('.profile-card');
  const user = potentialMatches[currentCardIndex];

  // Animate card
  if (direction === 'left') {
    card.classList.add('swiping-left');
  } else {
    card.classList.add('swiping-right');
  }

  // Send swipe to server
  try {
    const response = await fetch('/api/swipe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        swipedId: user.id,
        direction: direction
      })
    });

    const data = await response.json();

    if (data.match) {
      // Show match modal
      setTimeout(() => {
        showMatchModal(user, data.matchId);
      }, 300);
    }
  } catch (error) {
    console.error('Error recording swipe:', error);
  }

  // Move to next card
  setTimeout(() => {
    currentCardIndex++;
    displayCurrentCard();
  }, 300);
}

// Match modal
function setupMatchModal() {
  const modal = document.getElementById('matchModal');
  const closeBtn = document.getElementById('closeMatchModal');

  closeBtn.addEventListener('click', () => {
    modal.classList.remove('show');
    // Switch to matches view
    switchView('matches');
    document.querySelector('[data-view="matches"]').classList.add('active');
    document.querySelector('[data-view="discover"]').classList.remove('active');
  });
}

function showMatchModal(user, matchId) {
  const modal = document.getElementById('matchModal');
  const matchedUserName = document.getElementById('matchedUserName');

  matchedUserName.textContent = user.name;
  modal.classList.add('show');
}

// Load matches
async function loadMatches() {
  try {
    const response = await fetch('/api/matches');
    if (response.ok) {
      matches = await response.json();
      displayMatches();
    }
  } catch (error) {
    console.error('Error loading matches:', error);
  }
}

function displayMatches() {
  const matchesList = document.getElementById('matchesList');

  if (matches.length === 0) {
    matchesList.innerHTML = '<div class="loading">No matches yet. Keep swiping!</div>';
    return;
  }

  matchesList.innerHTML = matches.map(match => {
    const avatar = match.user_type === 'technical' ? '👨‍💻' : '💡';
    const typeLabel = match.user_type === 'technical' ? 'Technical' : 'Non-Technical';

    return `
      <div class="match-item" data-match-id="${match.match_id}" data-user-id="${match.id}">
        <div class="match-avatar">${avatar}</div>
        <div class="match-info">
          <h4>${match.name}</h4>
          <p>${typeLabel}</p>
        </div>
      </div>
    `;
  }).join('');

  // Update match count badge
  const matchCount = document.getElementById('matchCount');
  if (matches.length > 0) {
    matchCount.textContent = matches.length;
    matchCount.classList.add('show');
  }

  // Add click handlers
  document.querySelectorAll('.match-item').forEach(item => {
    item.addEventListener('click', () => {
      const matchId = item.dataset.matchId;
      const userId = item.dataset.userId;
      const matchData = matches.find(m => m.match_id == matchId);
      openChat(matchId, matchData);

      // Update active state
      document.querySelectorAll('.match-item').forEach(i => i.classList.remove('active'));
      item.classList.add('active');
    });
  });
}

// Chat functionality
async function openChat(matchId, matchData) {
  currentMatchId = matchId;

  const chatPlaceholder = document.getElementById('chatPlaceholder');
  const chatWindow = document.getElementById('chatWindow');
  const chatUserName = document.getElementById('chatUserName');
  const chatUserType = document.getElementById('chatUserType');

  chatPlaceholder.style.display = 'none';
  chatWindow.style.display = 'flex';

  chatUserName.textContent = matchData.name;
  chatUserType.textContent = matchData.user_type === 'technical' ? 'Technical Person' : 'Non-Technical Person';

  await loadMessages(matchId);
  setupMessageInput();

  // Start polling for new messages
  if (messagePollingInterval) {
    clearInterval(messagePollingInterval);
  }
  messagePollingInterval = setInterval(() => loadMessages(matchId), 3000);
}

async function loadMessages(matchId) {
  try {
    const response = await fetch(`/api/messages/${matchId}`);
    if (response.ok) {
      const messages = await response.json();
      displayMessages(messages);
    }
  } catch (error) {
    console.error('Error loading messages:', error);
  }
}

function displayMessages(messages) {
  const messagesList = document.getElementById('messagesList');

  if (messages.length === 0) {
    messagesList.innerHTML = '<div class="loading">No messages yet. Say hi!</div>';
    return;
  }

  messagesList.innerHTML = messages.map(msg => {
    const isSent = msg.sender_id === currentUser.id;
    const time = new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    return `
      <div class="message ${isSent ? 'sent' : 'received'}">
        <div class="message-text">${msg.message}</div>
        <div class="message-time">${time}</div>
      </div>
    `;
  }).join('');

  // Scroll to bottom
  messagesList.scrollTop = messagesList.scrollHeight;
}

function setupMessageInput() {
  const messageInput = document.getElementById('messageInput');
  const sendBtn = document.getElementById('sendMessageBtn');
  const closeChatBtn = document.getElementById('closeChatBtn');

  // Remove old listeners by cloning
  const newSendBtn = sendBtn.cloneNode(true);
  sendBtn.parentNode.replaceChild(newSendBtn, sendBtn);

  const newCloseChatBtn = closeChatBtn.cloneNode(true);
  closeChatBtn.parentNode.replaceChild(newCloseChatBtn, closeChatBtn);

  newSendBtn.addEventListener('click', sendMessage);
  messageInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });

  newCloseChatBtn.addEventListener('click', () => {
    document.getElementById('chatPlaceholder').style.display = 'flex';
    document.getElementById('chatWindow').style.display = 'none';
    document.querySelectorAll('.match-item').forEach(i => i.classList.remove('active'));

    if (messagePollingInterval) {
      clearInterval(messagePollingInterval);
      messagePollingInterval = null;
    }
  });
}

async function sendMessage() {
  const messageInput = document.getElementById('messageInput');
  const message = messageInput.value.trim();

  if (!message || !currentMatchId) return;

  try {
    const response = await fetch('/api/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        matchId: currentMatchId,
        message: message
      })
    });

    if (response.ok) {
      messageInput.value = '';
      messageInput.style.height = 'auto';
      await loadMessages(currentMatchId);
    }
  } catch (error) {
    console.error('Error sending message:', error);
  }
}

// Auto-resize textarea
document.addEventListener('DOMContentLoaded', () => {
  const messageInput = document.getElementById('messageInput');
  if (messageInput) {
    messageInput.addEventListener('input', function() {
      this.style.height = 'auto';
      this.style.height = Math.min(this.scrollHeight, 120) + 'px';
    });
  }
});
