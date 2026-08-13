/**
 * To-Do Life Dashboard
 * A browser-based, single-page web application for personal productivity.
 * 
 * Architecture: Revealing Module Pattern
 * Each widget is a self-contained module with closures for state management.
 * No external dependencies, pure vanilla JavaScript.
 * 
 * Modules:
 * - StorageService: Safe localStorage access with error handling
 * - Utils: Pure utility functions for formatting, validation, sorting
 * - GreetingWidget: Time, date, greeting, and username input
 * - FocusTimer: Pomodoro countdown timer with audio signal
 * - TaskList: Add, edit, delete, complete, and sort tasks
 * - QuickLinks: Manage favorite website shortcuts
 * - ThemeToggle: Switch between light and dark themes
 * - App: Application initialization and widget wiring
 */

/* ============================================================================
   StorageService Module
   Safe wrapper around browser localStorage with error handling
   ============================================================================ */

const StorageService = (function() {
  'use strict';

  /**
   * Check if localStorage is available and functional
   * @returns {boolean} True if localStorage is available
   */
  function isAvailable() {
    try {
      const key = '__storage_test__';
      localStorage.setItem(key, 'test');
      localStorage.removeItem(key);
      return true;
    } catch (e) {
      return false;
    }
  }

  /**
   * Safely retrieve and parse a value from localStorage
   * @param {string} key - The storage key
   * @returns {object} Result object with ok, value, and optional error
   */
  function get(key) {
    try {
      const value = localStorage.getItem(key);
      if (value === null) {
        return { ok: true, value: null };
      }
      const parsed = JSON.parse(value);
      return { ok: true, value: parsed };
    } catch (error) {
      console.error(`StorageService.get('${key}') failed:`, error);
      return { ok: false, error };
    }
  }

  /**
   * Safely store a value in localStorage
   * @param {string} key - The storage key
   * @param {*} value - The value to store (will be JSON serialized)
   * @returns {object} Result object with ok and optional error
   */
  function set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return { ok: true };
    } catch (error) {
      console.error(`StorageService.set('${key}') failed:`, error);
      return { ok: false, error };
    }
  }

  /**
   * Remove a key from localStorage
   * @param {string} key - The storage key
   * @returns {object} Result object with ok and optional error
   */
  function remove(key) {
    try {
      localStorage.removeItem(key);
      return { ok: true };
    } catch (error) {
      console.error(`StorageService.remove('${key}') failed:`, error);
      return { ok: false, error };
    }
  }

  return {
    isAvailable,
    get,
    set,
    remove
  };
})();

/* ============================================================================
   Utils Module
   Pure utility functions for formatting, validation, and sorting
   ============================================================================ */

const Utils = (function() {
  'use strict';

  // ========== Formatting Functions ==========

  /**
   * Format a Date object as HH:MM in 24-hour format
   * @param {Date} date - The date to format
   * @returns {string} Formatted time string (HH:MM)
   */
  function formatTime(date) {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  }

  /**
   * Format a Date object as "Weekday, Month DD, YYYY"
   * @param {Date} date - The date to format
   * @returns {string} Formatted date string
   */
  function formatDate(date) {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June',
                    'July', 'August', 'September', 'October', 'November', 'December'];
    const dayName = days[date.getDay()];
    const monthName = months[date.getMonth()];
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();
    return `${dayName}, ${monthName} ${day}, ${year}`;
  }

  /**
   * Format total seconds as MM:SS
   * @param {number} totalSeconds - Total seconds to format
   * @returns {string} Formatted duration string (MM:SS)
   */
  function formatDuration(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  /**
   * Get greeting text based on hour
   * @param {number} hour - Hour (0-23)
   * @returns {string} Greeting text
   */
  function getGreetingPeriod(hour) {
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  }

  /**
   * Build full greeting with optional username
   * @param {string} period - The greeting period (e.g., "Good Morning")
   * @param {string} username - Optional username
   * @returns {string} Full greeting message
   */
  function buildGreeting(period, username) {
    if (username && username.trim()) {
      return `${period}, ${username}`;
    }
    return period;
  }

  // ========== Validation Functions ==========

  /**
   * Validate a username
   * @param {string} name - The name to validate
   * @returns {boolean} True if valid
   */
  function isValidUsername(name) {
    return name && name.length > 0 && name.length <= 50;
  }

  /**
   * Validate a task title
   * @param {string} title - The title to validate
   * @returns {boolean} True if valid
   */
  function isValidTaskTitle(title) {
    const trimmed = title.trim();
    return trimmed.length > 0 && trimmed.length <= 255;
  }

  /**
   * Validate a Pomodoro duration in seconds
   * @param {number} seconds - Duration in seconds
   * @returns {boolean} True if valid (1-99 minutes)
   */
  function isValidDuration(seconds) {
    return seconds >= 60 && seconds <= 5940;
  }

  /**
   * Validate a URL
   * @param {string} url - The URL to validate
   * @returns {boolean} True if valid
   */
  function isValidUrl(url) {
    if (!url || url.trim().length === 0) return false;
    try {
      const urlObj = new URL(url);
      return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
    } catch {
      return false;
    }
  }

  /**
   * Validate a link label
   * @param {string} label - The label to validate
   * @returns {boolean} True if valid (1-50 chars)
   */
  function isValidLinkLabel(label) {
    const trimmed = label.trim();
    return trimmed.length > 0 && trimmed.length <= 50;
  }

  /**
   * Check if a task title is a duplicate (case-insensitive, ignores completed tasks)
   * @param {string} title - The title to check
   * @param {array} tasks - Array of task objects
   * @param {string} excludeId - Optional task ID to exclude from duplicate check
   * @returns {boolean} True if duplicate found
   */
  function isDuplicateTask(title, tasks, excludeId) {
    const normalized = title.trim().toLowerCase();
    return tasks.some(task => {
      if (excludeId && task.id === excludeId) return false;
      if (task.completed) return false; // Ignore completed tasks
      return task.title.trim().toLowerCase() === normalized;
    });
  }

  /**
   * Clamp a duration adjustment to valid bounds
   * @param {number} current - Current duration in seconds
   * @param {number} delta - Change in seconds
   * @returns {number} Clamped result (5-99 minutes)
   */
  function clampDuration(current, delta) {
    const result = current + delta;
    return Math.max(300, Math.min(5940, result));
  }

  // ========== Sorting Functions ==========

  /**
   * Sort tasks according to specified order
   * @param {array} tasks - Array of task objects
   * @param {string} order - Sort order: 'default', 'alpha', or 'completed-last'
   * @returns {array} Sorted copy of tasks (original not mutated)
   */
  function sortTasks(tasks, order) {
    const copy = [...tasks];

    if (order === 'alpha') {
      copy.sort((a, b) => {
        const titleA = a.title.toLowerCase();
        const titleB = b.title.toLowerCase();
        return titleA.localeCompare(titleB);
      });
    } else if (order === 'completed-last') {
      copy.sort((a, b) => {
        if (a.completed !== b.completed) {
          return a.completed ? 1 : -1;
        }
        // Preserve insertion order within each group
        return a.createdAt - b.createdAt;
      });
    } else {
      // 'default' order by insertion (createdAt)
      copy.sort((a, b) => a.createdAt - b.createdAt);
    }

    return copy;
  }

  return {
    formatTime,
    formatDate,
    formatDuration,
    getGreetingPeriod,
    buildGreeting,
    isValidUsername,
    isValidTaskTitle,
    isValidDuration,
    isValidUrl,
    isValidLinkLabel,
    isDuplicateTask,
    clampDuration,
    sortTasks
  };
})();

/* ============================================================================
   GreetingWidget Module
   Displays current time, date, greeting, and username input
   ============================================================================ */

const GreetingWidget = (function() {
  'use strict';

  let currentUsername = '';
  let intervalId = null;

  function init() {
    // Load saved username
    const result = StorageService.get('username');
    if (result.ok && result.value) {
      currentUsername = result.value;
    }

    // Render immediately and then every 60 seconds
    render();
    intervalId = setInterval(render, 60000);

    // Wire up the username form
    const form = document.getElementById('username-form');
    form.addEventListener('submit', handleUsernameSubmit);
  }

  function render() {
    const now = new Date();
    const time = Utils.formatTime(now);
    const date = Utils.formatDate(now);
    const hour = now.getHours();
    const period = Utils.getGreetingPeriod(hour);
    const greeting = Utils.buildGreeting(period, currentUsername);

    document.getElementById('greeting-time').textContent = time;
    document.getElementById('greeting-date').textContent = date;
    document.getElementById('greeting-message').textContent = greeting;
  }

  function handleUsernameSubmit(e) {
    e.preventDefault();
    const input = document.getElementById('username-input');
    const messageSpan = document.getElementById('username-message');
    const name = input.value;

    // Validate
    if (!Utils.isValidUsername(name)) {
      if (name.length > 50) {
        messageSpan.textContent = 'Name is too long (max 50 characters)';
      } else {
        messageSpan.textContent = 'Name is required';
      }
      return;
    }

    // Save
    const result = StorageService.set('username', name);
    if (!result.ok) {
      messageSpan.textContent = 'Could not save name. Changes will be lost on reload.';
      return;
    }

    // Update state and UI
    currentUsername = name;
    messageSpan.textContent = '';
    input.value = '';
    render();
  }

  return {
    init
  };
})();

/* ============================================================================
   FocusTimer Module
   Pomodoro-style countdown timer with audio signal
   ============================================================================ */

const FocusTimer = (function() {
  'use strict';

  let pomodoroDuration = 1500; // 25 minutes in seconds
  let remainingSeconds = 1500;
  let intervalId = null;
  let isRunning = false;
  let startTime = null;

  function init() {
    // Load saved duration
    const result = StorageService.get('pomodoroDuration');
    if (result.ok && result.value) {
      pomodoroDuration = result.value;
    }

    remainingSeconds = pomodoroDuration;
    render();

    // Wire up controls
    document.getElementById('timer-start').addEventListener('click', start);
    document.getElementById('timer-stop').addEventListener('click', stop);
    document.getElementById('timer-reset').addEventListener('click', reset);
    document.getElementById('timer-increment').addEventListener('click', incrementDuration);
    document.getElementById('timer-decrement').addEventListener('click', decrementDuration);
  }

  function render() {
    const display = Utils.formatDuration(remainingSeconds);
    document.getElementById('timer-display').textContent = display;

    // Update duration display
    const durationDisplay = Utils.formatDuration(pomodoroDuration);
    document.getElementById('duration-display').textContent = durationDisplay;

    // Update control states
    const startBtn = document.getElementById('timer-start');
    const stopBtn = document.getElementById('timer-stop');

    startBtn.disabled = isRunning;
    stopBtn.disabled = !isRunning;
  }

  function start() {
    if (isRunning) return;
    isRunning = true;
    startTime = Date.now() - ((pomodoroDuration - remainingSeconds) * 1000);

    intervalId = setInterval(tick, 1000);
    render();
  }

  function stop() {
    if (!isRunning) return;
    isRunning = false;
    clearInterval(intervalId);
    render();
  }

  function reset() {
    isRunning = false;
    clearInterval(intervalId);
    remainingSeconds = pomodoroDuration;
    render();
  }

  function tick() {
    if (!isRunning) return;

    // Correct for setInterval drift
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    remainingSeconds = Math.max(0, pomodoroDuration - elapsed);

    if (remainingSeconds <= 0) {
      isRunning = false;
      clearInterval(intervalId);
      remainingSeconds = 0;
      playBeep();
      displayCompletionNotification();
    }

    render();
  }

  function playBeep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.frequency.value = 880;
      osc.type = 'sine';

      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.8);

      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.8);
    } catch (e) {
      console.warn('Audio playback failed:', e);
    }
  }

  function displayCompletionNotification() {
    const display = document.getElementById('timer-display');
    display.classList.add('completed');
    display.textContent = '✓ Done!';

    // Remove animation after 3 seconds
    setTimeout(() => {
      display.classList.remove('completed');
      render();
    }, 3000);
  }

  function incrementDuration() {
    const newDuration = Utils.clampDuration(pomodoroDuration, 300); // +5 min
    if (newDuration === pomodoroDuration) return;

    pomodoroDuration = newDuration;
    remainingSeconds = pomodoroDuration;

    const result = StorageService.set('pomodoroDuration', pomodoroDuration);
    if (!result.ok) {
      document.getElementById('timer-message').textContent = 'Could not save duration.';
    } else {
      document.getElementById('timer-message').textContent = '';
    }

    render();
  }

  function decrementDuration() {
    const newDuration = Utils.clampDuration(pomodoroDuration, -300); // -5 min
    if (newDuration === pomodoroDuration) return;

    pomodoroDuration = newDuration;
    remainingSeconds = pomodoroDuration;

    const result = StorageService.set('pomodoroDuration', pomodoroDuration);
    if (!result.ok) {
      document.getElementById('timer-message').textContent = 'Could not save duration.';
    } else {
      document.getElementById('timer-message').textContent = '';
    }

    render();
  }

  return {
    init
  };
})();

/* ============================================================================
   TaskList Module
   Add, edit, delete, complete, and sort tasks
   ============================================================================ */

const TaskList = (function() {
  'use strict';

  let tasks = [];
  let sortOrder = 'default';
  let editingTaskId = null;

  function init() {
    // Load saved tasks and sort order
    const tasksResult = StorageService.get('tasks');
    if (tasksResult.ok && tasksResult.value) {
      tasks = tasksResult.value;
    }

    const sortResult = StorageService.get('sortOrder');
    if (sortResult.ok && sortResult.value) {
      sortOrder = sortResult.value;
    }

    render();

    // Wire up form
    const form = document.getElementById('task-form');
    form.addEventListener('submit', handleAddTask);

    // Wire up sort button
    document.getElementById('sort-control').addEventListener('click', cycleSortOrder);

    // Wire up event delegation
    const listContainer = document.getElementById('task-list');
    listContainer.addEventListener('change', handleCheckboxChange);
    listContainer.addEventListener('click', handleTaskAction);
    listContainer.addEventListener('submit', handleEditSubmit);
  }

  function render() {
    const sorted = Utils.sortTasks(tasks, sortOrder);
    const listContainer = document.getElementById('task-list');
    listContainer.innerHTML = '';

    sorted.forEach(task => {
      const li = document.createElement('div');
      li.className = 'task-item';
      li.setAttribute('role', 'listitem');
      li.setAttribute('data-task-id', task.id);

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = task.completed;
      checkbox.className = 'task-checkbox';
      checkbox.setAttribute('aria-label', `Mark "${task.title}" as ${task.completed ? 'incomplete' : 'complete'}`);

      if (editingTaskId === task.id) {
        // Edit mode
        const form = document.createElement('form');
        form.className = 'task-edit-form';

        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'task-title-input';
        input.value = task.title;
        input.maxLength = 255;

        const submitBtn = document.createElement('button');
        submitBtn.type = 'submit';
        submitBtn.textContent = 'Save';
        submitBtn.className = 'btn btn-small btn-primary';

        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.textContent = 'Cancel';
        cancelBtn.className = 'btn btn-small btn-secondary';
        cancelBtn.addEventListener('click', () => {
          editingTaskId = null;
          render();
        });

        form.appendChild(input);
        form.appendChild(submitBtn);
        form.appendChild(cancelBtn);

        li.appendChild(checkbox);
        li.appendChild(form);
      } else {
        // Normal mode
        const titleSpan = document.createElement('span');
        titleSpan.className = 'task-title';
        if (task.completed) titleSpan.classList.add('completed');
        titleSpan.textContent = task.title;

        const actions = document.createElement('div');
        actions.className = 'task-actions';

        const editBtn = document.createElement('button');
        editBtn.className = 'task-action-btn edit';
        editBtn.textContent = '✎';
        editBtn.setAttribute('aria-label', `Edit task: ${task.title}`);
        editBtn.addEventListener('click', () => {
          editingTaskId = task.id;
          render();
        });

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'task-action-btn delete';
        deleteBtn.textContent = '✕';
        deleteBtn.setAttribute('aria-label', `Delete task: ${task.title}`);
        deleteBtn.addEventListener('click', () => handleDeleteClick(task.id));

        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);

        li.appendChild(checkbox);
        li.appendChild(titleSpan);
        li.appendChild(actions);
      }

      listContainer.appendChild(li);
    });

    // Update sort indicator
    const indicators = {
      'default': 'Default',
      'alpha': 'A–Z',
      'completed-last': 'Done Last'
    };
    document.getElementById('sort-indicator').textContent = indicators[sortOrder];
  }

  function handleAddTask(e) {
    e.preventDefault();
    const input = document.getElementById('task-input');
    const messageSpan = document.getElementById('task-message');
    const title = input.value;

    // Validate
    if (!Utils.isValidTaskTitle(title)) {
      messageSpan.textContent = 'Task title is required';
      return;
    }

    // Check for duplicates
    if (Utils.isDuplicateTask(title, tasks)) {
      messageSpan.textContent = 'Task already exists';
      return;
    }

    // Create and add task
    const task = {
      id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
      title: title.trim(),
      completed: false,
      createdAt: Date.now()
    };

    tasks.push(task);

    // Save
    const result = StorageService.set('tasks', tasks);
    if (!result.ok) {
      messageSpan.textContent = 'Could not save task.';
      tasks.pop(); // Revert
      return;
    }

    // Clear form
    input.value = '';
    messageSpan.textContent = '';
    render();
  }

  function handleCheckboxChange(e) {
    if (e.target.classList.contains('task-checkbox')) {
      const taskItem = e.target.closest('.task-item');
      const taskId = taskItem.getAttribute('data-task-id');
      const task = tasks.find(t => t.id === taskId);

      if (!task) return;

      const wasCompleted = task.completed;
      task.completed = !task.completed;

      const result = StorageService.set('tasks', tasks);
      if (!result.ok) {
        // Revert
        task.completed = wasCompleted;
        document.getElementById('task-message').textContent = 'Could not save. Please try again.';
        render();
        return;
      }

      render();
    }
  }

  function handleTaskAction(e) {
    // Note: edit/delete handlers are added directly in render()
  }

  function handleDeleteClick(taskId) {
    if (window.confirm('Delete this task?')) {
      const index = tasks.findIndex(t => t.id === taskId);
      if (index >= 0) {
        const deletedTask = tasks[index];
        tasks.splice(index, 1);

        const result = StorageService.set('tasks', tasks);
        if (!result.ok) {
          // Revert
          tasks.splice(index, 0, deletedTask);
          document.getElementById('task-message').textContent = 'Could not delete task.';
          render();
          return;
        }

        render();
      }
    }
  }

  function handleEditSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const taskItem = form.closest('.task-item');
    const taskId = taskItem.getAttribute('data-task-id');
    const input = form.querySelector('.task-title-input');
    const newTitle = input.value;

    // Validate
    if (!Utils.isValidTaskTitle(newTitle)) {
      alert('Task title is required');
      return;
    }

    // Check for duplicates (excluding self)
    if (Utils.isDuplicateTask(newTitle, tasks, taskId)) {
      alert('Task already exists');
      return;
    }

    // Update task
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const oldTitle = task.title;
    task.title = newTitle.trim();

    const result = StorageService.set('tasks', tasks);
    if (!result.ok) {
      task.title = oldTitle;
      document.getElementById('task-message').textContent = 'Could not save changes.';
      render();
      return;
    }

    editingTaskId = null;
    render();
  }

  function cycleSortOrder() {
    const orders = ['default', 'alpha', 'completed-last'];
    const currentIndex = orders.indexOf(sortOrder);
    sortOrder = orders[(currentIndex + 1) % orders.length];

    StorageService.set('sortOrder', sortOrder);
    render();
  }

  return {
    init
  };
})();

/* ============================================================================
   QuickLinks Module
   Manage favorite website shortcuts (up to 5)
   ============================================================================ */

const QuickLinks = (function() {
  'use strict';

  let links = [];
  const MAX_LINKS = 5;

  function init() {
    // Load saved links
    const result = StorageService.get('quickLinks');
    if (result.ok && result.value) {
      links = result.value;
    }

    render();

    // Wire up add button
    document.getElementById('quick-links-add').addEventListener('click', showForm);

    // Wire up form
    const form = document.getElementById('quick-links-form');
    form.addEventListener('submit', handleAddLink);
    document.getElementById('quick-links-cancel').addEventListener('click', hideForm);
  }

  function render() {
    const listContainer = document.getElementById('quick-links-list');
    listContainer.innerHTML = '';

    links.forEach(link => {
      const div = document.createElement('div');
      div.className = 'quick-link-item';
      div.setAttribute('role', 'listitem');

      const label = document.createElement('a');
      label.className = 'quick-link-label';
      label.href = link.url;
      label.target = '_blank';
      label.rel = 'noopener,noreferrer';
      label.textContent = link.label;
      label.addEventListener('click', (e) => {
        e.preventDefault();
        window.open(link.url, '_blank', 'noopener,noreferrer');
      });

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'quick-link-delete';
      deleteBtn.textContent = '✕';
      deleteBtn.setAttribute('aria-label', `Delete link: ${link.label}`);
      deleteBtn.setAttribute('data-link-id', link.id);
      deleteBtn.addEventListener('click', () => handleDeleteLink(link.id));

      div.appendChild(label);
      div.appendChild(deleteBtn);
      listContainer.appendChild(div);
    });

    // Update add button state
    const addBtn = document.getElementById('quick-links-add');
    addBtn.disabled = links.length >= MAX_LINKS;
    if (links.length >= MAX_LINKS) {
      addBtn.textContent = 'Max links reached';
    } else {
      addBtn.textContent = '+ Add Link';
    }
  }

  function showForm() {
    document.getElementById('quick-links-form').classList.remove('hidden');
  }

  function hideForm() {
    document.getElementById('quick-links-form').classList.add('hidden');
    document.getElementById('link-label').value = '';
    document.getElementById('link-url').value = '';
    document.getElementById('link-label-message').textContent = '';
    document.getElementById('link-url-message').textContent = '';
  }

  function handleAddLink(e) {
    e.preventDefault();

    const label = document.getElementById('link-label').value;
    const url = document.getElementById('link-url').value;
    const labelMessage = document.getElementById('link-label-message');
    const urlMessage = document.getElementById('link-url-message');

    labelMessage.textContent = '';
    urlMessage.textContent = '';

    // Validate label
    if (!Utils.isValidLinkLabel(label)) {
      labelMessage.textContent = 'Label must be 1-50 characters';
      return;
    }

    // Validate URL
    if (!Utils.isValidUrl(url)) {
      urlMessage.textContent = 'URL must be valid (http:// or https://)';
      return;
    }

    // Create and add link
    const link = {
      id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
      label: label.trim(),
      url: url.trim()
    };

    links.push(link);

    // Save
    const result = StorageService.set('quickLinks', links);
    if (!result.ok) {
      labelMessage.textContent = 'Could not save link.';
      links.pop();
      return;
    }

    hideForm();
    render();
  }

  function handleDeleteLink(linkId) {
    const index = links.findIndex(l => l.id === linkId);
    if (index >= 0) {
      const deletedLink = links[index];
      links.splice(index, 1);

      const result = StorageService.set('quickLinks', links);
      if (!result.ok) {
        links.splice(index, 0, deletedLink);
        return;
      }

      render();
    }
  }

  return {
    init
  };
})();

/* ============================================================================
   ThemeToggle Module
   Switch between light and dark themes
   ============================================================================ */

const ThemeToggle = (function() {
  'use strict';

  function init() {
    // The theme is already set by the inline script in <head>,
    // so we just sync the button state and wire up the toggle
    const toggleBtn = document.getElementById('theme-toggle');
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
    updateButtonIcon(currentTheme);

    toggleBtn.addEventListener('click', toggle);
  }

  function toggle() {
    console.log('Theme toggle clicked');
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
    console.log('Current theme:', currentTheme);
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    console.log('New theme:', newTheme);

    document.documentElement.setAttribute('data-theme', newTheme);
    updateButtonIcon(newTheme);

    const result = StorageService.set('theme', newTheme);
    if (!result.ok) {
      console.warn('Could not save theme preference');
    }
  }

  function updateButtonIcon(theme) {
    const icon = document.getElementById('theme-icon');
    icon.textContent = theme === 'light' ? '🌙' : '☀️';
  }

  return {
    init
  };
})();

/* ============================================================================
   App Module
   Initialize and wire up all widgets
   ============================================================================ */

const App = (function() {
  'use strict';

  function init() {
    // Check storage availability
    const storageAvailable = StorageService.isAvailable();
    if (!storageAvailable) {
      document.getElementById('storage-warning').classList.remove('hidden');
    }

    // Initialize all widgets
    GreetingWidget.init();
    FocusTimer.init();
    TaskList.init();
    QuickLinks.init();
    ThemeToggle.init();

    console.log('Dashboard initialized successfully');
  }

  return {
    init
  };
})();

/* ============================================================================
   Initialization
   ============================================================================ */

document.addEventListener('DOMContentLoaded', App.init);
