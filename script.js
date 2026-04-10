// ─── State ────────────────────────────────────────────────────────────────────
let tasks = JSON.parse(localStorage.getItem('todo_tasks') || '[]');
let currentFilter = 'all';

// ─── DOM refs ─────────────────────────────────────────────────────────────────
const taskInput     = document.getElementById('taskInput');
const prioritySelect= document.getElementById('prioritySelect');
const addBtn        = document.getElementById('addBtn');
const taskList      = document.getElementById('taskList');
const emptyState    = document.getElementById('emptyState');
const bottomBar     = document.getElementById('bottomBar');
const clearMsg      = document.getElementById('clearMsg');
const clearDoneBtn  = document.getElementById('clearDoneBtn');
const totalCount    = document.getElementById('totalCount');
const activeCount   = document.getElementById('activeCount');
const doneCount     = document.getElementById('doneCount');
const currentDate   = document.getElementById('currentDate');
const filterBtns    = document.querySelectorAll('.filter-btn');

// ─── Date display ─────────────────────────────────────────────────────────────
function setDate() {
  const d = new Date();
  const opts = { weekday: 'long', month: 'long', day: 'numeric' };
  currentDate.textContent = d.toLocaleDateString(undefined, opts);
}

// ─── Persist ──────────────────────────────────────────────────────────────────
function save() {
  localStorage.setItem('todo_tasks', JSON.stringify(tasks));
}

// ─── Add Task ─────────────────────────────────────────────────────────────────
function addTask() {
  const text = taskInput.value.trim();
  if (!text) {
    taskInput.focus();
    taskInput.style.outline = '2px solid #D85A30';
    setTimeout(() => taskInput.style.outline = '', 700);
    return;
  }

  const task = {
    id: Date.now(),
    text,
    priority: prioritySelect.value,
    completed: false,
    createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };

  tasks.unshift(task);
  save();
  render();

  taskInput.value = '';
  taskInput.focus();
}

// ─── Toggle Complete ──────────────────────────────────────────────────────────
function toggleTask(id) {
  tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
  save();
  render();
}

// ─── Delete Task ──────────────────────────────────────────────────────────────
function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  save();
  render();
}

// ─── Clear Completed ──────────────────────────────────────────────────────────
function clearCompleted() {
  tasks = tasks.filter(t => !t.completed);
  save();
  render();
}

// ─── Filter ───────────────────────────────────────────────────────────────────
function setFilter(filter) {
  currentFilter = filter;
  filterBtns.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === filter);
  });
  render();
}

function getFiltered() {
  if (currentFilter === 'active')    return tasks.filter(t => !t.completed);
  if (currentFilter === 'completed') return tasks.filter(t => t.completed);
  return tasks;
}

// ─── Render ───────────────────────────────────────────────────────────────────
function render() {
  const filtered = getFiltered();
  const completedCount = tasks.filter(t => t.completed).length;
  const activeTaskCount = tasks.length - completedCount;

  // Stats
  totalCount.textContent  = tasks.length;
  activeCount.textContent = activeTaskCount;
  doneCount.textContent   = completedCount;

  // Bottom bar
  if (completedCount > 0) {
    bottomBar.style.display = 'flex';
    clearMsg.textContent = `${completedCount} task${completedCount > 1 ? 's' : ''} completed`;
  } else {
    bottomBar.style.display = 'none';
  }

  // Clear list (keep emptyState in DOM)
  Array.from(taskList.children).forEach(child => {
    if (child.id !== 'emptyState') child.remove();
  });

  if (filtered.length === 0) {
    emptyState.style.display = '';
    return;
  }

  emptyState.style.display = 'none';

  filtered.forEach(task => {
    const li = document.createElement('li');
    li.className = 'task-item' + (task.completed ? ' completed' : '');
    li.dataset.id = task.id;

    li.innerHTML = `
      <div class="task-check ${task.completed ? 'checked' : ''}" data-id="${task.id}" title="Mark complete"></div>
      <div class="task-content">
        <div class="task-text">${escapeHTML(task.text)}</div>
        <div class="task-meta">
          <span class="priority-badge ${task.priority}">${task.priority}</span>
          <span class="task-time">Added ${task.createdAt}</span>
        </div>
      </div>
      <button class="delete-btn" data-id="${task.id}" title="Delete task">&#10005;</button>
    `;

    taskList.appendChild(li);
  });
}

// ─── Safety ───────────────────────────────────────────────────────────────────
function escapeHTML(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ─── Events ───────────────────────────────────────────────────────────────────
addBtn.addEventListener('click', addTask);

taskInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') addTask();
});

// Delegated clicks on task list
taskList.addEventListener('click', e => {
  const checkEl  = e.target.closest('.task-check');
  const deleteEl = e.target.closest('.delete-btn');

  if (checkEl)  toggleTask(Number(checkEl.dataset.id));
  if (deleteEl) deleteTask(Number(deleteEl.dataset.id));
});

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => setFilter(btn.dataset.filter));
});

clearDoneBtn.addEventListener('click', clearCompleted);

// ─── Init ─────────────────────────────────────────────────────────────────────
setDate();
render();