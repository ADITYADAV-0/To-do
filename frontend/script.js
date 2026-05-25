const API_URL = "https://to-do-lo0x.onrender.com/api/tasks";
let tasksCache = [];
let currentFilter = 'all';

const statusMessageEl = document.getElementById('statusMessage');
const totalCountEl = document.getElementById('totalCount');
const completedCountEl = document.getElementById('completedCount');
const taskListEl = document.getElementById('taskList');

async function loadTasks() {
    try {
        setStatus('Refreshing tasks...');
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Unable to load tasks');

        tasksCache = await response.json();
        renderTasks();
        setStatus('Ready');
    } catch (error) {
        setStatus('Offline or API unavailable');
        taskListEl.innerHTML = `<div class="no-tasks">Unable to connect to the server. Check your backend or network.</div>`;
        console.error(error);
    }
}

function renderTasks() {
    const filtered = tasksCache.filter(task => {
        if (currentFilter === 'completed') return task.completed;
        if (currentFilter === 'pending') return !task.completed;
        return true;
    });

    taskListEl.innerHTML = '';

    if (!filtered.length) {
        taskListEl.innerHTML = `
            <div class="no-tasks">
                No tasks found for "${currentFilter}". Create one and watch it glow.
            </div>
        `;
    }

    filtered.forEach(task => {
        const card = document.createElement('article');
        card.className = `task-card ${task.completed ? 'completed' : ''}`;
        card.innerHTML = `
            <h3>${escapeHtml(task.name)}</h3>
            <p>${escapeHtml(task.description || 'No description provided.')}</p>
            <div class="action-row">
                <button class="complete-btn" onclick="toggleTask('${task._id}')">
                    ${task.completed ? 'Undo' : 'Complete'}
                </button>
                <button class="delete-btn" onclick="deleteTask('${task._id}')">
                    Delete
                </button>
            </div>
        `;
        taskListEl.appendChild(card);
    });

    updateStats();
}

function updateStats() {
    const total = tasksCache.length;
    const completed = tasksCache.filter(task => task.completed).length;

    totalCountEl.textContent = total;
    completedCountEl.textContent = completed;
}

function setStatus(message) {
    statusMessageEl.textContent = message;
}

async function addTask() {
    const nameInput = document.getElementById('taskName');
    const descInput = document.getElementById('taskDesc');
    const name = nameInput.value.trim();
    const description = descInput.value.trim();

    if (!name) {
        setStatus('Add a task name first');
        nameInput.focus();
        return;
    }

    try {
        setStatus('Saving task...');
        await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, description })
        });

        nameInput.value = '';
        descInput.value = '';
        await loadTasks();
    } catch (error) {
        setStatus('Failed to save task');
        console.error(error);
    }
}

async function deleteTask(id) {
    try {
        setStatus('Deleting task...');
        await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        await loadTasks();
    } catch (error) {
        setStatus('Delete failed');
        console.error(error);
    }
}

async function toggleTask(id) {
    try {
        setStatus('Updating status...');
        await fetch(`${API_URL}/${id}`, { method: 'PUT' });
        await loadTasks();
    } catch (error) {
        setStatus('Update failed');
        console.error(error);
    }
}

function setFilter(filter, button) {
    currentFilter = filter;
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    if (button) button.classList.add('active');
    renderTasks();
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

loadTasks();
