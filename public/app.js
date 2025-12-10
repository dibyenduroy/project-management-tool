// State management
let currentProjectId = null;
let currentFilter = 'all';
let projects = [];
let tasks = [];
let projectSearchTerm = '';
let taskSearchTerm = '';

// DOM Elements
const projectsList = document.getElementById('projectsList');
const emptyState = document.getElementById('emptyState');
const projectView = document.getElementById('projectView');
const projectName = document.getElementById('projectName');
const projectDescription = document.getElementById('projectDescription');
const tasksList = document.getElementById('tasksList');
const timelineChart = document.getElementById('timelineChart');

// Modals
const projectModal = document.getElementById('projectModal');
const taskModal = document.getElementById('taskModal');
const projectForm = document.getElementById('projectForm');
const taskForm = document.getElementById('taskForm');

// Buttons
document.getElementById('newProjectBtn').addEventListener('click', () => openProjectModal());
document.getElementById('newTaskBtn').addEventListener('click', () => openTaskModal());
document.getElementById('editProjectBtn').addEventListener('click', () => editCurrentProject());
document.getElementById('deleteProjectBtn').addEventListener('click', () => deleteCurrentProject());
document.getElementById('cancelProjectBtn').addEventListener('click', () => closeProjectModal());
document.getElementById('cancelTaskBtn').addEventListener('click', () => closeTaskModal());

// Search inputs
document.getElementById('projectSearchInput').addEventListener('input', (e) => {
    projectSearchTerm = e.target.value.toLowerCase();
    renderProjects();
});

document.getElementById('taskSearchInput').addEventListener('input', (e) => {
    taskSearchTerm = e.target.value.toLowerCase();
    renderTasks();
});

// Filter buttons
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.status;
        renderTasks();
    });
});

// Close modals
document.querySelectorAll('.close').forEach(closeBtn => {
    closeBtn.addEventListener('click', (e) => {
        if (e.target.closest('#projectModal')) closeProjectModal();
        if (e.target.closest('#taskModal')) closeTaskModal();
    });
});

window.addEventListener('click', (e) => {
    if (e.target === projectModal) closeProjectModal();
    if (e.target === taskModal) closeTaskModal();
});

// Form submissions
projectForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = {
        name: document.getElementById('projectNameInput').value,
        description: document.getElementById('projectDescInput').value
    };
    const projectId = document.getElementById('projectId').value;

    try {
        if (projectId) {
            await fetch(`/api/projects/${projectId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
        } else {
            await fetch('/api/projects', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
        }
        closeProjectModal();
        loadProjects();
    } catch (error) {
        alert('Error saving project: ' + error.message);
    }
});

taskForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = {
        title: document.getElementById('taskTitleInput').value,
        description: document.getElementById('taskDescInput').value,
        status: document.getElementById('taskStatusInput').value,
        notes: document.getElementById('taskNotesInput').value,
        start_date: document.getElementById('taskStartDate').value || null,
        due_date: document.getElementById('taskDueDate').value || null
    };
    const taskId = document.getElementById('taskId').value;

    try {
        if (taskId) {
            await fetch(`/api/tasks/${taskId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
        } else {
            await fetch(`/api/projects/${currentProjectId}/tasks`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
        }
        closeTaskModal();
        loadTasks();
    } catch (error) {
        alert('Error saving task: ' + error.message);
    }
});

// API Functions
async function loadProjects() {
    try {
        const response = await fetch('/api/projects');
        projects = await response.json();
        renderProjects();
    } catch (error) {
        console.error('Error loading projects:', error);
    }
}

async function loadTasks() {
    if (!currentProjectId) return;
    try {
        const response = await fetch(`/api/projects/${currentProjectId}/tasks`);
        tasks = await response.json();
        renderTasks();
        renderTimeline();
    } catch (error) {
        console.error('Error loading tasks:', error);
    }
}

async function deleteTask(taskId) {
    if (!confirm('Are you sure you want to delete this task?')) return;
    try {
        await fetch(`/api/tasks/${taskId}`, { method: 'DELETE' });
        loadTasks();
    } catch (error) {
        alert('Error deleting task: ' + error.message);
    }
}

async function deleteCurrentProject() {
    if (!currentProjectId) return;
    if (!confirm('Are you sure you want to delete this project? All tasks will be deleted.')) return;
    try {
        await fetch(`/api/projects/${currentProjectId}`, { method: 'DELETE' });
        currentProjectId = null;
        loadProjects();
        showEmptyState();
    } catch (error) {
        alert('Error deleting project: ' + error.message);
    }
}

// Rendering Functions
function renderProjects() {
    projectsList.innerHTML = '';
    
    // Filter projects based on search term
    const filteredProjects = projects.filter(project => {
        if (!projectSearchTerm) return true;
        const name = (project.name || '').toLowerCase();
        const description = (project.description || '').toLowerCase();
        return name.includes(projectSearchTerm) || description.includes(projectSearchTerm);
    });

    if (filteredProjects.length === 0 && projectSearchTerm) {
        projectsList.innerHTML = '<p style="text-align: center; color: #999; padding: 20px;">No projects found matching your search</p>';
        return;
    }

    filteredProjects.forEach(project => {
        const projectItem = document.createElement('div');
        projectItem.className = 'project-item';
        if (project.id == currentProjectId) {
            projectItem.classList.add('active');
        }
        projectItem.innerHTML = `
            <h3>${escapeHtml(project.name)}</h3>
            <p>${escapeHtml(project.description || 'No description')}</p>
        `;
        projectItem.addEventListener('click', () => selectProject(project.id));
        projectsList.appendChild(projectItem);
    });
}

function renderTasks() {
    tasksList.innerHTML = '';
    
    // First filter by status
    let filteredTasks = currentFilter === 'all' 
        ? tasks 
        : tasks.filter(t => t.status === currentFilter);
    
    // Then filter by search term
    if (taskSearchTerm) {
        filteredTasks = filteredTasks.filter(task => {
            const title = (task.title || '').toLowerCase();
            const description = (task.description || '').toLowerCase();
            const notes = (task.notes || '').toLowerCase();
            return title.includes(taskSearchTerm) || 
                   description.includes(taskSearchTerm) || 
                   notes.includes(taskSearchTerm);
        });
    }

    if (filteredTasks.length === 0) {
        const message = taskSearchTerm 
            ? 'No tasks found matching your search' 
            : 'No tasks found';
        tasksList.innerHTML = `<p style="text-align: center; color: #999; padding: 40px;">${message}</p>`;
        return;
    }

    filteredTasks.forEach(task => {
        const taskCard = document.createElement('div');
        taskCard.className = `task-card ${task.status}`;
        
        const startDate = task.start_date ? new Date(task.start_date).toLocaleDateString() : 'Not set';
        const dueDate = task.due_date ? new Date(task.due_date).toLocaleDateString() : 'Not set';
        const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== 'completed';
        
        taskCard.innerHTML = `
            <div class="task-header">
                <div class="task-title">${escapeHtml(task.title)}</div>
                <span class="task-status ${task.status}">${task.status.replace('-', ' ')}</span>
            </div>
            ${task.description ? `<div class="task-description">${escapeHtml(task.description)}</div>` : ''}
            <div class="task-dates">
                <span>📅 Start: ${startDate}</span>
                <span>⏰ Due: ${dueDate}</span>
                ${isOverdue ? '<span style="color: #dc3545; font-weight: 600;">⚠️ Overdue</span>' : ''}
            </div>
            ${task.notes ? `<div class="task-notes">📝 ${escapeHtml(task.notes)}</div>` : ''}
            <div class="task-actions">
                <button class="btn btn-secondary btn-small" onclick="editTask(${task.id})">Edit</button>
                <button class="btn btn-danger btn-small" onclick="deleteTask(${task.id})">Delete</button>
            </div>
        `;
        tasksList.appendChild(taskCard);
    });
}

function renderTimeline() {
    timelineChart.innerHTML = '';
    if (tasks.length === 0) {
        timelineChart.innerHTML = '<p style="text-align: center; color: #999;">No tasks to display on timeline</p>';
        return;
    }

    tasks.forEach(task => {
        if (!task.start_date || !task.due_date) return;

        const startDate = new Date(task.start_date);
        const dueDate = new Date(task.due_date);
        const today = new Date();
        const totalDays = Math.ceil((dueDate - startDate) / (1000 * 60 * 60 * 24));
        const elapsedDays = Math.ceil((today - startDate) / (1000 * 60 * 60 * 24));
        const progress = Math.min(Math.max((elapsedDays / totalDays) * 100, 0), 100);
        const isOverdue = dueDate < today && task.status !== 'completed';
        const isCompleted = task.status === 'completed';

        const timelineItem = document.createElement('div');
        timelineItem.className = `timeline-item ${isCompleted ? 'completed' : ''} ${isOverdue ? 'overdue' : ''}`;
        
        const statusText = isCompleted ? '100%' : isOverdue ? 'Overdue' : `${Math.round(progress)}%`;
        
        timelineItem.innerHTML = `
            <div style="min-width: 150px; font-size: 13px; font-weight: 600;">
                ${escapeHtml(task.title)}
            </div>
            <div class="timeline-bar">
                <div class="timeline-progress" style="width: ${isCompleted ? 100 : progress}%">
                    ${statusText}
                </div>
            </div>
            <div style="min-width: 200px; font-size: 12px; color: #666;">
                ${startDate.toLocaleDateString()} - ${dueDate.toLocaleDateString()}
            </div>
        `;
        timelineChart.appendChild(timelineItem);
    });
}

// Project Management
function selectProject(projectId) {
    currentProjectId = projectId;
    const project = projects.find(p => p.id == projectId);
    if (project) {
        projectName.textContent = project.name;
        projectDescription.textContent = project.description || 'No description';
        projectView.style.display = 'block';
        emptyState.style.display = 'none';
        loadTasks();
    }
    renderProjects();
}

function showEmptyState() {
    projectView.style.display = 'none';
    emptyState.style.display = 'block';
}

function openProjectModal(project = null) {
    document.getElementById('projectModalTitle').textContent = project ? 'Edit Project' : 'New Project';
    document.getElementById('projectId').value = project ? project.id : '';
    document.getElementById('projectNameInput').value = project ? project.name : '';
    document.getElementById('projectDescInput').value = project ? project.description : '';
    projectModal.style.display = 'block';
}

function closeProjectModal() {
    projectModal.style.display = 'none';
    projectForm.reset();
    document.getElementById('projectId').value = '';
}

function editCurrentProject() {
    if (!currentProjectId) return;
    const project = projects.find(p => p.id == currentProjectId);
    if (project) openProjectModal(project);
}

// Task Management
function openTaskModal(task = null) {
    if (!currentProjectId && !task) {
        alert('Please select a project first');
        return;
    }
    document.getElementById('taskModalTitle').textContent = task ? 'Edit Task' : 'New Task';
    document.getElementById('taskId').value = task ? task.id : '';
    document.getElementById('taskTitleInput').value = task ? task.title : '';
    document.getElementById('taskDescInput').value = task ? task.description : '';
    document.getElementById('taskStatusInput').value = task ? task.status : 'pending';
    document.getElementById('taskNotesInput').value = task ? task.notes : '';
    document.getElementById('taskStartDate').value = task ? task.start_date || '' : '';
    document.getElementById('taskDueDate').value = task ? task.due_date || '' : '';
    taskModal.style.display = 'block';
}

function closeTaskModal() {
    taskModal.style.display = 'none';
    taskForm.reset();
    document.getElementById('taskId').value = '';
}

function editTask(taskId) {
    const task = tasks.find(t => t.id == taskId);
    if (task) openTaskModal(task);
}

// Utility
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Initialize
loadProjects();
