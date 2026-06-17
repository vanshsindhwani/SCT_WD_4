// ─── State ───────────────────────────────────────────────────────────────────

let tasks = [];
let filter = 'all';
let editingId = null;

// ─── DOM refs ────────────────────────────────────────────────────────────────

const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const taskDate = document.getElementById('taskDate');
const taskList = document.getElementById('taskList');
const totalTasks = document.getElementById('totalTasks');
const pendingTasks = document.getElementById('pendingTasks');
const completedTasks = document.getElementById('completedTasks');
const filterBtns = document.querySelectorAll('.filter-btn');

// ─── Load from localStorage ──────────────────────────────────────────────────

function loadTasks() {
    const saved = localStorage.getItem('tasks');
    if (saved) tasks = JSON.parse(saved);
}

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// ─── Render ──────────────────────────────────────────────────────────────────

function render() {
    // Filter
    let filtered = tasks;
    if (filter === 'pending') {
        filtered = tasks.filter(t => !t.completed);
    } else if (filter === 'completed') {
        filtered = tasks.filter(t => t.completed);
    }

    // Sort: newest first
    filtered.sort((a, b) => b.id - a.id);

    if (filtered.length === 0) {
        taskList.innerHTML = `<li class="empty-message">${
            tasks.length === 0 ? 'No tasks yet. Add one above!' : 'No tasks in this filter.'
        }</li>`;
    } else {
        taskList.innerHTML = filtered.map(task => {
            const isEditing = editingId === task.id;
            const dateStr = task.date ? ` 📅 ${task.date}` : '';

            return `
                <li class="task-item ${task.completed ? 'completed' : ''} ${isEditing ? 'editing' : ''}" data-id="${task.id}">
                    ${isEditing ? `
                        <input class="edit-input" type="text" id="editInput" value="${escapeHtml(task.text)}" />
                        <div class="task-actions">
                            <button class="btn btn-sm btn-complete" onclick="saveEdit(${task.id})">Save</button>
                            <button class="btn btn-sm btn-delete" onclick="cancelEdit()">Cancel</button>
                        </div>
                    ` : `
                        <span class="task-text">${escapeHtml(task.text)}</span>
                        ${task.date ? `<span class="task-date">📅 ${task.date}</span>` : ''}
                        <div class="task-actions">
                            <button class="btn btn-sm btn-complete" onclick="toggleTask(${task.id})">
                                ${task.completed ? '↩ Undo' : '✓ Done'}
                            </button>
                            <button class="btn btn-sm btn-edit" onclick="startEdit(${task.id})">✎ Edit</button>
                            <button class="btn btn-sm btn-delete" onclick="deleteTask(${task.id})">✕ Delete</button>
                        </div>
                    `}
                </li>
            `;
        }).join('');
    }

    updateStats();
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ─── Add task ────────────────────────────────────────────────────────────────

function addTask(text, date) {
    const task = {
        id: Date.now(),
        text: text.trim(),
        date: date || null,
        completed: false
    };
    tasks.unshift(task);
    saveTasks();
    render();
}

// ─── Delete task (FIXED) ────────────────────────────────────────────────────

function deleteTask(id) {
    const taskId = Number(id); // Ensure ID is a number

    // Check if task exists before deleting
    const taskExists = tasks.some(t => t.id === taskId);

    if (!taskExists) {
        alert('Task not found. Please refresh the page.');
        return;
    }

    if (confirm('Delete this task?')) {
        tasks = tasks.filter(t => t.id !== taskId);
        saveTasks();
        render();
    }
}

// ─── Toggle complete ─────────────────────────────────────────────────────────

function toggleTask(id) {
    const taskId = Number(id);
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        render();
    }
}

// ─── Edit task ───────────────────────────────────────────────────────────────

function startEdit(id) {
    editingId = Number(id);
    render();
    setTimeout(() => {
        const input = document.getElementById('editInput');
        if (input) { input.focus(); input.select(); }
    }, 50);
}

function saveEdit(id) {
    const input = document.getElementById('editInput');
    if (!input) return;
    const newText = input.value.trim();
    if (!newText) return;

    const taskId = Number(id);
    const task = tasks.find(t => t.id === taskId);
    if (task) { task.text = newText; saveTasks(); }

    editingId = null;
    render();
}

function cancelEdit() {
    editingId = null;
    render();
}

// ─── Form submit ─────────────────────────────────────────────────────────────

taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = taskInput.value.trim();
    const date = taskDate.value || null;
    if (!text) return;
    addTask(text, date);
    taskInput.value = '';
    taskDate.value = '';
    taskInput.focus();
});

// ─── Filters ──────────────────────────────────────────────────────────────────

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        filter = btn.dataset.filter;
        render();
    });
});

// ─── Stats ───────────────────────────────────────────────────────────────────

function updateStats() {
    const total = tasks.length;
    const done = tasks.filter(t => t.completed).length;
    totalTasks.textContent = total;
    pendingTasks.textContent = total - done;
    completedTasks.textContent = done;
}

// ─── Keyboard shortcuts ─────────────────────────────────────────────────────

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && editingId !== null) cancelEdit();
});

// ─── Init ─────────────────────────────────────────────────────────────────────

loadTasks();
render();

// Set default date to today
const today = new Date().toISOString().slice(0, 10);
taskDate.value = today;