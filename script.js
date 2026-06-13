const taskForm = document.getElementById('taskForm');
const taskList = document.getElementById('taskList');
const totalCount = document.getElementById('totalCount');
const pendingCount = document.getElementById('pendingCount');
const completedCount = document.getElementById('completedCount');
const filterButtons = document.querySelectorAll('.filter-btn');
const searchInput = document.getElementById('searchInput');

let tasks = JSON.parse(localStorage.getItem('taskManagerTasks') || '[]');
let activeFilter = 'all';
let editTaskId = null;

const saveTasks = () => {
  localStorage.setItem('taskManagerTasks', JSON.stringify(tasks));
};

const formatDate = (dateString) => {
  if (!dateString) return 'No due date';
  const date = new Date(dateString);
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
};

const updateCounters = () => {
  totalCount.textContent = tasks.length;
  pendingCount.textContent = tasks.filter((task) => !task.completed).length;
  completedCount.textContent = tasks.filter((task) => task.completed).length;
};

const getFilteredTasks = () => {
  const keyword = searchInput.value.trim().toLowerCase();
  return tasks.filter((task) => {
    const matchesFilter =
      activeFilter === 'all' ||
      (activeFilter === 'pending' && !task.completed) ||
      (activeFilter === 'completed' && task.completed);
    const matchesSearch =
      task.title.toLowerCase().includes(keyword) ||
      task.details.toLowerCase().includes(keyword);
    return matchesFilter && matchesSearch;
  });
};

const renderTasks = () => {
  const visibleTasks = getFilteredTasks();
  taskList.innerHTML = '';

  if (!visibleTasks.length) {
    taskList.innerHTML = '<div class="empty-state"><p>No tasks match your current filter or search.</p></div>';
    return;
  }

  visibleTasks.forEach((task) => {
    const card = document.createElement('article');
    card.className = 'task-card';

    const header = document.createElement('div');
    header.className = 'task-header';

    const title = document.createElement('h3');
    title.className = `task-title ${task.completed ? 'completed' : ''}`;
    title.textContent = task.title;

    const statusLabel = document.createElement('span');
    statusLabel.className = `badge ${task.priority.toLowerCase()}`;
    statusLabel.textContent = task.priority;

    header.appendChild(title);
    header.appendChild(statusLabel);

    const details = document.createElement('p');
    details.textContent = task.details || 'No additional details provided.';
    details.style.margin = '1rem 0 0';
    details.style.color = '#475569';

    const meta = document.createElement('div');
    meta.className = 'task-meta';
    meta.innerHTML = `<span class="badge normal">${formatDate(task.dueDate)}</span><span class="badge ${task.completed ? 'success' : 'warn'}">${task.completed ? 'Completed' : 'Pending'}</span>`;

    const actions = document.createElement('div');
    actions.className = 'task-actions';

    const completeButton = document.createElement('button');
    completeButton.className = 'action-btn complete-btn';
    completeButton.textContent = task.completed ? 'Mark Pending' : 'Mark Done';
    completeButton.addEventListener('click', () => toggleComplete(task.id));

    const editButton = document.createElement('button');
    editButton.className = 'action-btn edit-btn';
    editButton.textContent = 'Edit';
    editButton.addEventListener('click', () => loadTaskForEdit(task.id));

    const deleteButton = document.createElement('button');
    deleteButton.className = 'action-btn delete-btn';
    deleteButton.textContent = 'Delete';
    deleteButton.addEventListener('click', () => removeTask(task.id));

    actions.append(completeButton, editButton, deleteButton);
    card.append(header, details, meta, actions);
    taskList.appendChild(card);
  });
};

const resetForm = () => {
  taskForm.reset();
  editTaskId = null;
  taskForm.querySelector('.btn-submit').textContent = 'Add Task';
};

const addTask = (task) => {
  tasks.unshift(task);
  saveTasks();
  renderTasks();
  updateCounters();
};

const updateTask = (id, updates) => {
  tasks = tasks.map((task) => (task.id === id ? { ...task, ...updates } : task));
  saveTasks();
  renderTasks();
  updateCounters();
  resetForm();
};

const removeTask = (id) => {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  renderTasks();
  updateCounters();
};

const toggleComplete = (id) => {
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  saveTasks();
  renderTasks();
  updateCounters();
};

const loadTaskForEdit = (id) => {
  const task = tasks.find((task) => task.id === id);
  if (!task) return;

  taskForm.taskTitle.value = task.title;
  taskForm.taskDetails.value = task.details;
  taskForm.taskDate.value = task.dueDate;
  taskForm.taskPriority.value = task.priority;
  editTaskId = id;
  taskForm.querySelector('.btn-submit').textContent = 'Update Task';
};

const handleSubmit = (event) => {
  event.preventDefault();
  const title = taskForm.taskTitle.value.trim();
  const details = taskForm.taskDetails.value.trim();
  const dueDate = taskForm.taskDate.value;
  const priority = taskForm.taskPriority.value;

  if (!title) return;

  if (editTaskId) {
    updateTask(editTaskId, { title, details, dueDate, priority });
    return;
  }

  const newTask = {
    id: Date.now().toString(),
    title,
    details,
    dueDate,
    priority,
    completed: false,
    createdAt: new Date().toISOString(),
  };

  addTask(newTask);
  resetForm();
};

const setFilter = (filter) => {
  activeFilter = filter;
  filterButtons.forEach((button) => {
    button.classList.toggle('active', button.dataset.filter === filter);
  });
  renderTasks();
};

const init = () => {
  taskForm.addEventListener('submit', handleSubmit);
  filterButtons.forEach((button) => {
    button.addEventListener('click', () => setFilter(button.dataset.filter));
  });
  searchInput.addEventListener('input', renderTasks);
  updateCounters();
  renderTasks();
};

init();
