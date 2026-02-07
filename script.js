// DOM Elements
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const dateInput = document.getElementById('date-input');
const priorityInput = document.getElementById('priority-input');
const addBtn = document.getElementById('add-btn');
const todoList = document.getElementById('todo-list');
const emptyState = document.getElementById('empty-state');
const taskCount = document.getElementById('task-count');
const completedCount = document.getElementById('completed-count');

// Filter elements
const filterDate = document.getElementById('filter-date');
const filterPriority = document.getElementById('filter-priority');
const filterStatus = document.getElementById('filter-status');
const clearFiltersBtn = document.getElementById('clear-filters');

// Error message elements
const taskError = document.getElementById('task-error');
const dateError = document.getElementById('date-error');

// Initialize tasks from localStorage or empty array
let tasks = JSON.parse(localStorage.getItem('todoTasks')) || [];

// Set minimum date to today for date input
const today = new Date().toISOString().split('T')[0];
dateInput.min = today;

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    // Set current year in footer
    document.getElementById('current-year').textContent = new Date().getFullYear();
    
    // Load and display tasks
    renderTasks();
    
    // Set up event listeners
    setupEventListeners();
});

// Set up event listeners
function setupEventListeners() {
    // Form submission
    todoForm.addEventListener('submit', addTask);
    
    // Filter changes
    filterDate.addEventListener('change', applyFilters);
    filterPriority.addEventListener('change', applyFilters);
    filterStatus.addEventListener('change', applyFilters);
    
    // Clear filters button
    clearFiltersBtn.addEventListener('click', clearFilters);
}

// Add a new task
function addTask(e) {
    e.preventDefault();
    
    // Get input values
    const taskText = todoInput.value.trim();
    const taskDate = dateInput.value;
    const taskPriority = priorityInput.value;
    
    // Validate inputs
    const isTaskValid = validateTaskInput(taskText);
    const isDateValid = validateDateInput(taskDate);
    
    if (!isTaskValid || !isDateValid) {
        return;
    }
    
    // Create task object
    const task = {
        id: Date.now(),
        text: taskText,
        date: taskDate,
        priority: taskPriority,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    // Add task to array
    tasks.push(task);
    
    // Save to localStorage
    saveTasks();
    
    // Render tasks
    renderTasks();
    
    // Reset form
    todoForm.reset();
    dateInput.min = today; // Reset min date
    
    // Clear error messages
    clearErrors();
}

// Validate task input
function validateTaskInput(taskText) {
    if (taskText === '') {
        taskError.textContent = 'Task description is required';
        todoInput.style.borderColor = '#f72585';
        return false;
    }
    
    if (taskText.length > 100) {
        taskError.textContent = 'Task description is too long (max 100 characters)';
        todoInput.style.borderColor = '#f72585';
        return false;
    }
    
    taskError.textContent = '';
    todoInput.style.borderColor = '#dee2e6';
    return true;
}

// Validate date input
function validateDateInput(taskDate) {
    if (taskDate === '') {
        dateError.textContent = 'Date is required';
        dateInput.style.borderColor = '#f72585';
        return false;
    }
    
    const selectedDate = new Date(taskDate);
    const todayDate = new Date();
    todayDate.setHours(0, 0, 0, 0);
    
    if (selectedDate < todayDate) {
        dateError.textContent = 'Date cannot be in the past';
        dateInput.style.borderColor = '#f72585';
        return false;
    }
    
    dateError.textContent = '';
    dateInput.style.borderColor = '#dee2e6';
    return true;
}

// Clear error messages
function clearErrors() {
    taskError.textContent = '';
    dateError.textContent = '';
    todoInput.style.borderColor = '#dee2e6';
    dateInput.style.borderColor = '#dee2e6';
}

// Render tasks to the DOM
function renderTasks() {
    // Clear current list
    todoList.innerHTML = '';
    
    // Get filtered tasks
    const filteredTasks = getFilteredTasks();
    
    // Show/hide empty state
    if (filteredTasks.length === 0) {
        emptyState.style.display = 'block';
        todoList.style.display = 'none';
    } else {
        emptyState.style.display = 'none';
        todoList.style.display = 'flex';
        
        // Create and append task items
        filteredTasks.forEach(task => {
            const taskElement = createTaskElement(task);
            todoList.appendChild(taskElement);
        });
    }
    
    // Update task statistics
    updateTaskStats();
}

// Create a task element
function createTaskElement(task) {
    // Create main task item container
    const taskElement = document.createElement('div');
    taskElement.className = `todo-item ${task.completed ? 'completed' : ''} ${task.priority}-priority`;
    taskElement.dataset.id = task.id;
    
    // Format date for display
    const formattedDate = formatDateForDisplay(task.date);
    
    // Determine priority class and text
    const priorityClass = `priority-${task.priority}`;
    const priorityText = task.priority.charAt(0).toUpperCase() + task.priority.slice(1);
    
    // Create task HTML
    taskElement.innerHTML = `
        <div class="todo-checkbox">
            <button class="action-btn complete-btn" title="${task.completed ? 'Mark as pending' : 'Mark as complete'}">
                <i class="fas ${task.completed ? 'fa-undo' : 'fa-check'}"></i>
            </button>
        </div>
        <div class="todo-content">
            <div class="todo-text">${escapeHtml(task.text)}</div>
            <div class="todo-date">
                <i class="fas fa-calendar-alt"></i>
                <span>${formattedDate}</span>
            </div>
            <span class="todo-priority ${priorityClass}">${priorityText} Priority</span>
        </div>
        <div class="todo-actions">
            <button class="action-btn delete-btn" title="Delete task">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `;
    
    // Add event listeners to buttons
    const completeBtn = taskElement.querySelector('.complete-btn');
    const deleteBtn = taskElement.querySelector('.delete-btn');
    
    completeBtn.addEventListener('click', () => toggleComplete(task.id));
    deleteBtn.addEventListener('click', () => deleteTask(task.id));
    
    return taskElement;
}

// Format date for display
function formatDateForDisplay(dateString) {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);
    
    // Reset hours for date comparison
    today.setHours(0, 0, 0, 0);
    tomorrow.setHours(0, 0, 0, 0);
    date.setHours(0, 0, 0, 0);
    
    if (date.getTime() === today.getTime()) {
        return 'Today';
    } else if (date.getTime() === tomorrow.getTime()) {
        return 'Tomorrow';
    } else {
        return date.toLocaleDateString('en-US', { 
            weekday: 'short', 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
        });
    }
}

// Toggle task completion status
function toggleComplete(taskId) {
    const taskIndex = tasks.findIndex(task => task.id === taskId);
    
    if (taskIndex !== -1) {
        tasks[taskIndex].completed = !tasks[taskIndex].completed;
        saveTasks();
        renderTasks();
    }
}

// Delete a task
function deleteTask(taskId) {
    // Confirm deletion
    if (!confirm('Are you sure you want to delete this task?')) {
        return;
    }
    
    tasks = tasks.filter(task => task.id !== taskId);
    saveTasks();
    renderTasks();
}

// Apply filters to tasks
function getFilteredTasks() {
    let filteredTasks = [...tasks];
    
    // Filter by date
    const dateFilter = filterDate.value;
    if (dateFilter !== 'all') {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        filteredTasks = filteredTasks.filter(task => {
            const taskDate = new Date(task.date);
            taskDate.setHours(0, 0, 0, 0);
            
            switch (dateFilter) {
                case 'today':
                    return taskDate.getTime() === today.getTime();
                case 'tomorrow':
                    const tomorrow = new Date(today);
                    tomorrow.setDate(tomorrow.getDate() + 1);
                    return taskDate.getTime() === tomorrow.getTime();
                case 'week':
                    const nextWeek = new Date(today);
                    nextWeek.setDate(nextWeek.getDate() + 7);
                    return taskDate >= today && taskDate <= nextWeek;
                case 'future':
                    return taskDate > today;
                case 'past':
                    return taskDate < today;
                default:
                    return true;
            }
        });
    }
    
    // Filter by priority
    const priorityFilter = filterPriority.value;
    if (priorityFilter !== 'all') {
        filteredTasks = filteredTasks.filter(task => task.priority === priorityFilter);
    }
    
    // Filter by status
    const statusFilter = filterStatus.value;
    if (statusFilter !== 'all') {
        filteredTasks = filteredTasks.filter(task => {
            if (statusFilter === 'completed') return task.completed;
            if (statusFilter === 'pending') return !task.completed;
            return true;
        });
    }
    
    return filteredTasks;
}

// Apply filters and re-render tasks
function applyFilters() {
    renderTasks();
}

// Clear all filters
function clearFilters() {
    filterDate.value = 'all';
    filterPriority.value = 'all';
    filterStatus.value = 'all';
    renderTasks();
}

// Update task statistics
function updateTaskStats() {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(task => task.completed).length;
    
    taskCount.textContent = `${totalTasks} task${totalTasks !== 1 ? 's' : ''}`;
    completedCount.textContent = `${completedTasks} completed`;
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem('todoTasks', JSON.stringify(tasks));
}

// Utility function to escape HTML (prevent XSS)
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}