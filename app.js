/**
 * Modern To-Do List Application
 * Features: Add, Complete, Delete, Filter, Persist tasks
 */

class TodoApp {
    constructor() {
        this.taskInput = document.getElementById('task-input');
        this.taskList = document.getElementById('task-list');
        this.addButton = document.getElementById('add-btn');
        this.taskCounter = document.getElementById('task-counter');
        this.clearCompletedBtn = document.getElementById('clear-completed');
        this.clearAllBtn = document.getElementById('clear-all');
        this.filterButtons = document.querySelectorAll('.filter-btn');

        this.currentFilter = 'all';
        this.tasks = this.loadTasks();

        this.init();
    }

    init() {
        this.bindEvents();
        this.renderTasks();
        this.updateCounter();
    }

    bindEvents() {
        // Add task events
        this.addButton.addEventListener('click', () => this.addTask());
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addTask();
            }
        });

        // Task list events (event delegation)
        this.taskList.addEventListener('click', (e) => {
            const target = e.target;
            const taskItem = target.closest('.task-item');

            if (!taskItem) return;

            const taskId = parseInt(taskItem.dataset.id);

            if (target.classList.contains('task-checkbox') || target.classList.contains('task-text')) {
                this.toggleTask(taskId);
            } else if (target.classList.contains('task-delete')) {
                this.deleteTask(taskId);
            }
        });

        // Filter events
        this.filterButtons.forEach(button => {
            button.addEventListener('click', () => {
                const filter = button.dataset.filter;
                this.setFilter(filter);
            });
        });

        // Clear buttons
        this.clearCompletedBtn.addEventListener('click', () => this.clearCompleted());
        this.clearAllBtn.addEventListener('click', () => this.clearAll());
    }

    addTask() {
        const text = this.taskInput.value.trim();

        if (!text) {
            this.showNotification('Please enter a task!', 'warning');
            return;
        }

        if (text.length > 100) {
            this.showNotification('Task is too long! Maximum 100 characters.', 'warning');
            return;
        }

        const newTask = {
            id: Date.now(),
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.tasks.push(newTask);
        this.saveTasks();
        this.renderTasks();
        this.taskInput.value = '';
        this.taskInput.focus();

        this.showNotification('Task added successfully!', 'success');
    }

    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.renderTasks();
            this.updateCounter();
        }
    }

    deleteTask(id) {
        this.tasks = this.tasks.filter(t => t.id !== id);
        this.saveTasks();
        this.renderTasks();
        this.updateCounter();
        this.showNotification('Task deleted!', 'info');
    }

    setFilter(filter) {
        this.currentFilter = filter;

        // Update active filter button
        this.filterButtons.forEach(button => {
            button.classList.toggle('active', button.dataset.filter === filter);
        });

        this.renderTasks();
    }

    clearCompleted() {
        const completedCount = this.tasks.filter(t => t.completed).length;

        if (completedCount === 0) {
            this.showNotification('No completed tasks to clear!', 'info');
            return;
        }

        this.tasks = this.tasks.filter(t => !t.completed);
        this.saveTasks();
        this.renderTasks();
        this.updateCounter();
        this.showNotification(`${completedCount} completed task(s) cleared!`, 'success');
    }

    clearAll() {
        if (this.tasks.length === 0) {
            this.showNotification('No tasks to clear!', 'info');
            return;
        }

        if (confirm('Are you sure you want to clear all tasks?')) {
            this.tasks = [];
            this.saveTasks();
            this.renderTasks();
            this.updateCounter();
            this.showNotification('All tasks cleared!', 'success');
        }
    }

    renderTasks() {
        this.taskList.innerHTML = '';

        const filteredTasks = this.getFilteredTasks();

        if (filteredTasks.length === 0) {
            this.renderEmptyState();
            return;
        }

        filteredTasks.forEach(task => {
            const taskElement = this.createTaskElement(task);
            this.taskList.appendChild(taskElement);
        });
    }

    getFilteredTasks() {
        switch (this.currentFilter) {
            case 'active':
                return this.tasks.filter(task => !task.completed);
            case 'completed':
                return this.tasks.filter(task => task.completed);
            default:
                return this.tasks;
        }
    }

    createTaskElement(task) {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        li.dataset.id = task.id;

        li.innerHTML = `
            <div class="task-checkbox ${task.completed ? 'checked' : ''}"></div>
            <span class="task-text">${this.escapeHtml(task.text)}</span>
            <button class="task-delete" aria-label="Delete task">×</button>
        `;

        return li;
    }

    renderEmptyState() {
        const message = this.currentFilter === 'all'
            ? 'No tasks yet. Add one above!'
            : `No ${this.currentFilter} tasks.`;

        this.taskList.innerHTML = `<li class="empty-state">${message}</li>`;
    }

    updateCounter() {
        const activeTasks = this.tasks.filter(task => !task.completed).length;
        const totalTasks = this.tasks.length;

        let counterText;
        if (totalTasks === 0) {
            counterText = 'No tasks';
        } else if (activeTasks === 0) {
            counterText = 'All tasks completed!';
        } else {
            counterText = `${activeTasks} task${activeTasks === 1 ? '' : 's'} remaining`;
        }

        this.taskCounter.textContent = counterText;
    }

    saveTasks() {
        try {
            localStorage.setItem('todo-tasks', JSON.stringify(this.tasks));
        } catch (error) {
            console.error('Failed to save tasks:', error);
            this.showNotification('Failed to save tasks!', 'error');
        }
    }

    loadTasks() {
        try {
            const saved = localStorage.getItem('todo-tasks');
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('Failed to load tasks:', error);
            return [];
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    showNotification(message, type = 'info') {
        // Remove existing notification
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        // Create new notification
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;

        // Add to DOM
        document.body.appendChild(notification);

        // Show notification
        setTimeout(() => notification.classList.add('show'), 10);

        // Hide after 3 seconds
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});

// Add notification styles dynamically
const notificationStyles = `
    .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 1000;
        transform: translateX(100%);
        transition: transform 0.3s ease;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }

    .notification.show {
        transform: translateX(0);
    }

    .notification.success { background: #10b981; }
    .notification.warning { background: #f59e0b; }
    .notification.error { background: #ef4444; }
    .notification.info { background: #6366f1; }

    .empty-state {
        text-align: center;
        color: #9ca3af;
        font-style: italic;
        padding: 3rem 1rem;
        list-style: none;
    }
`;

// Inject notification styles
const styleSheet = document.createElement('style');
styleSheet.textContent = notificationStyles;
document.head.appendChild(styleSheet);  