// =============================================
// STUDENT TO-DO LIST — script.js
// All app logic: auth, tasks, UI, dark mode
// =============================================


// =============================================
// PAGE NAVIGATION
// =============================================

/**
 * Show a specific page and hide all others.
 * @param {string} pageId - The id of the page div to show.
 */
function showPage(pageId) {
  // Get all page divs and hide them
  document.querySelectorAll('.page').forEach(page => {
    page.classList.remove('active');
  });
  // Show the requested page
  document.getElementById(pageId).classList.add('active');
}


// =============================================
// DARK MODE
// =============================================

/**
 * Apply dark mode on page load based on saved preference.
 */
function initDarkMode() {
  const darkMode = localStorage.getItem('sf_darkMode');
  if (darkMode === 'true') {
    document.body.classList.add('dark');
  }
}

/**
 * Toggle dark mode and save preference.
 */
function toggleDarkMode() {
  document.body.classList.toggle('dark');
  const isDark = document.body.classList.contains('dark');
  localStorage.setItem('sf_darkMode', isDark);
}


// =============================================
// SIGNUP
// =============================================

/**
 * Handle user signup.
 * Validates fields, checks for existing account,
 * stores user in localStorage, then goes to login.
 */
function signup() {
  const name     = document.getElementById('signupName').value.trim();
  const email    = document.getElementById('signupEmail').value.trim();
  const password = document.getElementById('signupPassword').value.trim();
  const errorBox = document.getElementById('signupError');

  // --- Validation ---
  if (!name || !email || !password) {
    showError(errorBox, 'Please fill in all fields.');
    return;
  }
  if (!isValidEmail(email)) {
    showError(errorBox, 'Please enter a valid email address.');
    return;
  }
  if (password.length < 6) {
    showError(errorBox, 'Password must be at least 6 characters.');
    return;
  }

  // Load existing users from localStorage (default to empty object)
  const users = JSON.parse(localStorage.getItem('sf_users') || '{}');

  // Check if email already registered
  if (users[email]) {
    showError(errorBox, 'This email is already registered. Please login.');
    return;
  }

  // Save new user
  users[email] = { name, email, password };
  localStorage.setItem('sf_users', JSON.stringify(users));

  // Success — go to login
  errorBox.classList.add('hidden');
  alert(`Account created! Welcome, ${name}. Please log in.`);
  showPage('loginPage');
}


// =============================================
// LOGIN
// =============================================

/**
 * Handle user login.
 * Validates credentials against localStorage,
 * then redirects to the dashboard.
 */
function login() {
  const email    = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value.trim();
  const errorBox = document.getElementById('loginError');

  // --- Validation ---
  if (!email || !password) {
    showError(errorBox, 'Please enter your email and password.');
    return;
  }

  const users = JSON.parse(localStorage.getItem('sf_users') || '{}');
  const user  = users[email];

  // Check credentials
  if (!user || user.password !== password) {
    showError(errorBox, 'Invalid email or password. Please try again.');
    return;
  }

  // Save logged-in user
  localStorage.setItem('sf_currentUser', JSON.stringify(user));

  // Go to dashboard
  errorBox.classList.add('hidden');
  loadDashboard(user);
  showPage('dashboardPage');
}


// =============================================
// LOGOUT
// =============================================

/**
 * Log out the current user and return to login page.
 */
function logout() {
  localStorage.removeItem('sf_currentUser');
  showPage('loginPage');
}


// =============================================
// DASHBOARD SETUP
// =============================================

/**
 * Load the dashboard for the logged-in user.
 * Sets welcome message and renders tasks.
 * @param {Object} user - The current user object.
 */
function loadDashboard(user) {
  document.getElementById('welcomeMsg').textContent =
    `Hey, ${user.name}! Here are your tasks 👋`;
  renderTasks();
}


// =============================================
// TASKS — DATA HELPERS
// =============================================

/**
 * Get the currently logged-in user from localStorage.
 * @returns {Object|null}
 */
function getCurrentUser() {
  return JSON.parse(localStorage.getItem('sf_currentUser') || 'null');
}

/**
 * Get tasks for the current user.
 * Tasks are stored per user, keyed by email: sf_todos_{email}
 * @returns {Array}
 */
function getTasks() {
  const user = getCurrentUser();
  if (!user) return [];
  return JSON.parse(localStorage.getItem(`sf_todos_${user.email}`) || '[]');
}

/**
 * Save tasks for the current user.
 * @param {Array} tasks
 */
function saveTasks(tasks) {
  const user = getCurrentUser();
  if (!user) return;
  localStorage.setItem(`sf_todos_${user.email}`, JSON.stringify(tasks));
}


// =============================================
// ADD TASK
// =============================================

/**
 * Read form inputs, validate, and add a new task.
 */
function addTask() {
  const text     = document.getElementById('taskInput').value.trim();
  const subject  = document.getElementById('subjectSelect').value;
  const priority = document.getElementById('prioritySelect').value;
  const dueDate  = document.getElementById('dueDateInput').value;

  if (!text) {
    alert('Please enter a task description.');
    return;
  }

  const tasks = getTasks();

  // Build the new task object
  const newTask = {
    id:        Date.now(),          // unique ID using timestamp
    text,
    subject:   subject  || 'Other',
    priority:  priority || 'Medium',
    dueDate:   dueDate  || '',
    completed: false
  };

  tasks.push(newTask);
  saveTasks(tasks);

  // Clear inputs
  document.getElementById('taskInput').value      = '';
  document.getElementById('subjectSelect').value  = '';
  document.getElementById('prioritySelect').value = '';
  document.getElementById('dueDateInput').value   = '';

  renderTasks();
}


// =============================================
// DELETE TASK
// =============================================

/**
 * Remove a task by its ID.
 * @param {number} id
 */
function deleteTask(id) {
  let tasks = getTasks();
  tasks = tasks.filter(t => t.id !== id);
  saveTasks(tasks);
  renderTasks();
}


// =============================================
// TOGGLE COMPLETE
// =============================================

/**
 * Toggle the completed state of a task.
 * @param {number} id
 */
function toggleComplete(id) {
  const tasks = getTasks();
  const task  = tasks.find(t => t.id === id);
  if (task) task.completed = !task.completed;
  saveTasks(tasks);
  renderTasks();
}


// =============================================
// INLINE EDIT TASK
// =============================================

/**
 * Replace the task text with an input field for editing.
 * @param {number} id
 */
function editTask(id) {
  const tasks = getTasks();
  const task  = tasks.find(t => t.id === id);
  if (!task) return;

  // Find the rendered task text element and replace with input
  const taskEl  = document.querySelector(`[data-id="${id}"]`);
  const textEl  = taskEl.querySelector('.task-text');
  const editBtn = taskEl.querySelector('.btn-edit');

  // Swap text for input
  const input = document.createElement('input');
  input.type      = 'text';
  input.value     = task.text;
  input.className = 'edit-input';
  textEl.replaceWith(input);
  input.focus();

  // Change Edit button to Save
  editBtn.textContent = '💾 Save';
  editBtn.onclick     = () => saveEdit(id, input.value);

  // Also save on Enter key
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') saveEdit(id, input.value);
  });
}

/**
 * Save the edited task text.
 * @param {number} id
 * @param {string} newText
 */
function saveEdit(id, newText) {
  const text = newText.trim();
  if (!text) { alert('Task cannot be empty.'); return; }

  const tasks = getTasks();
  const task  = tasks.find(t => t.id === id);
  if (task) task.text = text;
  saveTasks(tasks);
  renderTasks();
}


// =============================================
// FILTER TASKS
// =============================================

// Track the current filter ('all' | 'completed' | 'pending')
let currentFilter = 'all';

/**
 * Set the active filter and re-render.
 * @param {string} filter
 * @param {HTMLElement} btn - The clicked filter button.
 */
function filterTasks(filter, btn) {
  currentFilter = filter;

  // Update active class on filter buttons
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  renderTasks();
}


// =============================================
// RENDER TASKS
// =============================================

/**
 * Render all tasks to the DOM based on the current filter.
 * Also updates the task stats counter.
 */
function renderTasks() {
  let tasks = getTasks();

  // Update stats
  const total     = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  document.getElementById('taskStats').textContent =
    `${completed} / ${total} tasks completed`;

  // Apply filter
  if (currentFilter === 'completed') {
    tasks = tasks.filter(t => t.completed);
  } else if (currentFilter === 'pending') {
    tasks = tasks.filter(t => !t.completed);
  }

  const list = document.getElementById('taskList');
  list.innerHTML = ''; // Clear existing tasks

  if (tasks.length === 0) {
    list.innerHTML = `<p style="color:var(--text-muted);text-align:center;padding:30px 0;">
      No tasks here yet! Add one above ✨</p>`;
    return;
  }

  // Render each task
  tasks.forEach(task => {
    const li = document.createElement('li');
    li.className  = `task-item${task.completed ? ' completed' : ''}`;
    li.dataset.id = task.id;

    // Priority badge class
    const badgeClass = {
      High:   'badge-high',
      Medium: 'badge-medium',
      Low:    'badge-low'
    }[task.priority] || 'badge-medium';

    // Format due date nicely
    const dueDateText = task.dueDate
      ? `📅 ${formatDate(task.dueDate)}`
      : '';

    li.innerHTML = `
      <!-- Checkbox to mark complete -->
      <input
        type="checkbox"
        class="task-checkbox"
        ${task.completed ? 'checked' : ''}
        onchange="toggleComplete(${task.id})"
      />

      <!-- Task content -->
      <div class="task-content">
        <div class="task-text">${escapeHtml(task.text)}</div>
        <div class="task-meta">
          <span class="badge ${badgeClass}">${task.priority}</span>
          <span>📖 ${task.subject}</span>
          ${dueDateText ? `<span>${dueDateText}</span>` : ''}
        </div>
      </div>

      <!-- Edit / Delete buttons -->
      <div class="task-actions">
        <button class="btn-edit" onclick="editTask(${task.id})">✏️ Edit</button>
        <button class="btn-delete" onclick="deleteTask(${task.id})">🗑️ Delete</button>
      </div>
    `;

    list.appendChild(li);
  });
}


// =============================================
// MOTIVATION BUTTON
// =============================================

// Collection of motivational messages
const motivations = [
  "You're doing amazing — keep going! 🚀",
  "One task at a time. You've got this! 💪",
  "Progress, not perfection. Every step counts! 🌟",
  "Believe in yourself — great things take time. ✨",
  "Stay focused. Your future self will thank you! 🎯",
  "Small steps every day lead to big results. 🏆",
  "You are capable of achieving anything you set your mind to! 🌈",
  "Keep pushing — success is just around the corner! 🔥",
];

/**
 * Show a random motivational message.
 */
function showMotivation() {
  const msg = motivations[Math.floor(Math.random() * motivations.length)];
  alert(`💡 Daily Motivation\n\n${msg}`);
}


// =============================================
// UTILITY FUNCTIONS
// =============================================

/**
 * Show an error message in the given element.
 * @param {HTMLElement} el
 * @param {string} msg
 */
function showError(el, msg) {
  el.textContent = msg;
  el.classList.remove('hidden');
}

/**
 * Basic email format validation.
 * @param {string} email
 * @returns {boolean}
 */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Format a date string (YYYY-MM-DD) to a readable format.
 * @param {string} dateStr
 * @returns {string}
 */
function formatDate(dateStr) {
  const [year, month, day] = dateStr.split('-');
  const months = ['Jan','Feb','Mar','Apr','May','Jun',
                  'Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${day} ${months[parseInt(month, 10) - 1]} ${year}`;
}

/**
 * Escape HTML special characters to prevent XSS.
 * @param {string} str
 * @returns {string}
 */
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}


// =============================================
// INIT — Run on page load
// =============================================

(function init() {
  // Apply dark mode preference
  initDarkMode();

  // Check if a user is already logged in (e.g. page refresh)
  const currentUser = getCurrentUser();
  if (currentUser) {
    loadDashboard(currentUser);
    showPage('dashboardPage');
  } else {
    showPage('loginPage');
  }
})();