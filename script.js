// Elements
// =========================

// Pomodoro
const timerDisplay = document.getElementById("timerDisplay");
const startTimer = document.getElementById("startTimer");
const pauseTimer = document.getElementById("pauseTimer");
const resetTimer = document.getElementById("resetTimer");

// Tasks
const addTaskBtn = document.getElementById("addTaskBtn");
const taskInputGroup = document.getElementById("taskInputGroup");
const taskInput = document.getElementById("taskInput");
const saveTaskBtn = document.getElementById("saveTaskBtn");
const taskList = document.getElementById("taskList");
const emptyMessage = document.getElementById("emptyMessage");

// Study Progress
const taskProgressText = document.getElementById("taskProgressText");
const taskProgressBar = document.getElementById("taskProgressBar");
const taskProgressFill = document.getElementById("taskProgressFill");
const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");

// Summary Cards
const summaryTotalTasks = document.getElementById("summaryTotalTasks");
const summaryCompletedTasks = document.getElementById("summaryCompletedTasks");
const summaryStudyHours = document.getElementById("summaryStudyHours");

// Weekly Goal
const weeklyGoalText = document.getElementById("weeklyGoalText");
const weeklyGoalProgressText = document.getElementById(
  "weeklyGoalProgressText"
);
const weeklyGoalProgressFill = document.getElementById(
  "weeklyGoalProgressFill"
);

// Daily Study Statistics
const dailySessions = document.getElementById("dailySessions");
const dailyMinutes = document.getElementById("dailyMinutes");

// Study Streak
const studyStreak = document.getElementById("studyStreak");
const streakMessage = document.getElementById("streakMessage");

// =========================
// Variables
// =========================

const FOCUS_TIME = 2 * 60;

let timeLeft = FOCUS_TIME;
let timerInterval = null;

let tasks = JSON.parse(localStorage.getItem("studyTasks")) || [];
let studySessions = JSON.parse(localStorage.getItem("studySessions")) || [];

// =========================
// Pomodoro Functions
// =========================

function updateTimerDisplay() {
  const minutes = String(Math.floor(timeLeft / 60)).padStart(2, "0");
  const seconds = String(timeLeft % 60).padStart(2, "0");

  timerDisplay.textContent = `${minutes}:${seconds}`;
}

function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;

  startTimer.disabled = false;
  pauseTimer.disabled = true;
}

function startPomodoro() {
  if (timerInterval !== null || timeLeft === 0) return;

  startTimer.disabled = true;
  pauseTimer.disabled = false;

  timerInterval = setInterval(function () {
    timeLeft--;

    updateTimerDisplay();

    if (timeLeft === 0) {
      stopTimer();

      studySessions.push({
        id: Date.now(),
        date: new Date().toDateString(),
        minutes: 2
      });

      localStorage.setItem(
        "studySessions",
        JSON.stringify(studySessions)
      );

      updateSummaryCards();

      alert("Focus session completed!");
    }
  }, 1000);
}

function resetPomodoro() {
  stopTimer();

  timeLeft = FOCUS_TIME;

  updateTimerDisplay();
}

// =========================
// Task Functions
// =========================

// Show / Hide Task Input
function toggleTaskInput() {
  taskInputGroup.classList.toggle("d-none");

  if (!taskInputGroup.classList.contains("d-none")) {
    taskInput.focus();
  }
}

// Save Tasks in LocalStorage
function saveTasks() {
  localStorage.setItem("studyTasks", JSON.stringify(tasks));
}

// Create Buttons
function createButton(className, iconClass, onClick) {
  const button = document.createElement("button");

  button.type = "button";
  button.className = className;
  button.innerHTML = `<i class="${iconClass}"></i>`;

  button.addEventListener("click", onClick);

  return button;
}

// Create Individual Task
function createTaskItem(task) {
  const taskItem = document.createElement("div");

  taskItem.className =
    "border-bottom border-secondary-subtle py-3 d-flex align-items-center";

  // Checkbox
  const checkbox = document.createElement("input");

  checkbox.type = "checkbox";
  checkbox.className = "form-check-input me-2";
  checkbox.checked = task.completed;

  // Label
  const label = document.createElement("label");

  label.className = "form-check-label fw-medium me-auto";
  label.append(checkbox, document.createTextNode(task.text));

  label.classList.toggle(
    "text-decoration-line-through",
    task.completed
  );

  // Checkbox Functionality
  checkbox.addEventListener("change", function () {
    task.completed = checkbox.checked;

    label.classList.toggle(
      "text-decoration-line-through",
      task.completed
    );

    saveTasks();
    updateTaskProgress();
    updateSummaryCards();
  });

  // Edit Functionality
  const editBtn = createButton(
    "btn btn-sm btn-outline-primary me-2",
    "fa-solid fa-pen-to-square",
    function () {
      const newText = prompt("Edit your task:", task.text);

      if (newText === null || newText.trim() === "") return;

      task.text = newText.trim();

      saveTasks();
      renderTasks();
    }
  );

  // Delete Functionality
  const deleteBtn = createButton(
    "btn btn-sm btn-outline-danger",
    "fa-solid fa-trash",
    function () {
      tasks = tasks.filter(function (item) {
        return item.id !== task.id;
      });

      saveTasks();
      renderTasks();
    }
  );

  taskItem.append(label, editBtn, deleteBtn);

  return taskItem;
}

// =========================
// Study Progress
// =========================

function updateTaskProgress() {
  const total = tasks.length;

  const completed = tasks.filter(function (task) {
    return task.completed;
  }).length;

  const pending = total - completed;

  const percentage =
    total === 0 ? 0 : Math.round((completed / total) * 100);

  totalTasks.textContent = total;
  completedTasks.textContent = completed;
  pendingTasks.textContent = pending;

  taskProgressText.textContent = `${percentage}%`;
  taskProgressFill.style.width = `${percentage}%`;

  taskProgressBar.setAttribute("aria-valuenow", percentage);
}

// =========================
// Summary Cards
// =========================

function updateStudyHours() {
  const today = new Date().toDateString();

  const todaySessions = studySessions.filter(function (session) {
    return session.date === today;
  });

  const totalMinutes = todaySessions.reduce(function (total, session) {
    return total + session.minutes;
  }, 0);

  const hours = (totalMinutes / 60).toFixed(2);

  summaryStudyHours.textContent = hours;
}

function updateSummaryCards() {
  const total = tasks.length;

  const completed = tasks.filter(function (task) {
    return task.completed;
  }).length;

  summaryTotalTasks.textContent = total;
  summaryCompletedTasks.textContent = completed;

  updateStudyHours();
  updateWeeklyGoal();
  updateDailyStatistics();
  updateStudyStreak();
}

function updateWeeklyGoal() {
  const today = new Date();

  // Monday of current week
  const startOfWeek = new Date(today);
  const day = today.getDay();

  const difference = day === 0 ? 6 : day - 1;

  startOfWeek.setDate(today.getDate() - difference);
  startOfWeek.setHours(0, 0, 0, 0);

  // Calculate this week's study minutes
  const weeklyMinutes = studySessions.reduce(function (total, session) {
    const sessionDate = new Date(session.date);

    if (sessionDate >= startOfWeek && sessionDate <= today) {
      return total + session.minutes;
    }

    return total;
  }, 0);

  const weeklyHours = weeklyMinutes / 60;
  const goal = 10;

  const percentage = Math.min(
    Math.round((weeklyHours / goal) * 100),
    100
  );

  weeklyGoalText.textContent = `${weeklyHours.toFixed(2)} / ${goal} Hours`;

  weeklyGoalProgressText.textContent =
    `${percentage}% completed this week`;

  weeklyGoalProgressFill.style.width = `${percentage}%`;

  weeklyGoalProgressFill.setAttribute("aria-valuenow", percentage);

  
}

function updateDailyStatistics() {
  const today = new Date().toDateString();

  // Get today's sessions
  const todaySessions = studySessions.filter(function (session) {
    return session.date === today;
  });

  // Calculate total minutes
  const totalMinutes = todaySessions.reduce(function (total, session) {
    return total + session.minutes;
  }, 0);

  // Update UI
  dailySessions.textContent = todaySessions.length;
  dailyMinutes.textContent = totalMinutes;
}

function updateStudyStreak() {
  // Get unique study dates
  const studyDates = [
    ...new Set(
      studySessions.map(function (session) {
        const date = new Date(session.date);

        return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
      })
    )
  ];

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Check most recent study date
  let currentDate = new Date(today);

  const dateKey = function (date) {
    return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
  };

  if (!studyDates.includes(dateKey(currentDate))) {
    currentDate.setDate(currentDate.getDate() - 1);
  }

  let streak = 0;

  // Count consecutive study days
  while (studyDates.includes(dateKey(currentDate))) {
    streak++;

    currentDate.setDate(currentDate.getDate() - 1);
  }

  studyStreak.textContent = streak;

  if (streak === 0) {
    streakMessage.textContent = "Start your study streak!";
  } else if (streak === 1) {
    streakMessage.textContent = "Great start! Keep going.";
  } else {
    streakMessage.textContent = "Amazing! Keep your streak alive.";
  }
}



// =========================
// Render All Tasks
// =========================

function renderTasks() {
  taskList.replaceChildren();

  updateTaskProgress();
  updateSummaryCards();

  if (tasks.length === 0) {
    emptyMessage.classList.remove("d-none");
    taskList.append(emptyMessage);

    return;
  }

  emptyMessage.classList.add("d-none");

  tasks.forEach(function (task) {
    const taskItem = createTaskItem(task);
    taskList.append(taskItem);
  });
}

// =========================
// Add New Task
// =========================

function saveTask() {
  const taskText = taskInput.value.trim();

  if (taskText === "") {
    taskInput.focus();
    return;
  }

  const newTask = {
    id: Date.now(),
    text: taskText,
    completed: false
  };

  tasks.push(newTask);

  saveTasks();
  renderTasks();

  taskInput.value = "";
  taskInputGroup.classList.add("d-none");

  const lastTask = taskList.lastElementChild;

  if (lastTask) {
    lastTask.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  }
}

// =========================
// Event Listeners
// =========================

startTimer.addEventListener("click", startPomodoro);
pauseTimer.addEventListener("click", stopTimer);
resetTimer.addEventListener("click", resetPomodoro);

addTaskBtn.addEventListener("click", toggleTaskInput);
saveTaskBtn.addEventListener("click", saveTask);

// =========================
// Initial Load
// =========================

updateTimerDisplay();
renderTasks();





// =========================
// Sidebar Navigation
// =========================

const sidebarLinks = document.querySelectorAll(".js-nav-link");
const sidebarMenu = document.getElementById("sidebarMenu");

sidebarLinks.forEach((link) => {
  link.addEventListener("click", function (event) {
    event.preventDefault();

    const targetId = this.getAttribute("href");
    const targetSection = document.querySelector(targetId);

    if (!targetSection) {
      console.log("Section not found:", targetId);
      return;
    }

    // Update active link
    sidebarLinks.forEach((item) => {
      item.classList.remove("active", "bg-primary", "text-white");
      item.classList.add("text-white-50");
    });

    this.classList.add("active", "bg-primary", "text-white");
    this.classList.remove("text-white-50");

    // Scroll function
    const scrollToSection = () => {
      const sectionPosition =
        targetSection.getBoundingClientRect().top + window.scrollY - 20;

      window.scrollTo({
        top: sectionPosition,
        behavior: "smooth"
      });
    };

    // Mobile navigation
    if (window.innerWidth < 768) {
      const offcanvas =
        bootstrap.Offcanvas.getOrCreateInstance(sidebarMenu);

      if (sidebarMenu.classList.contains("show")) {
        sidebarMenu.addEventListener(
          "hidden.bs.offcanvas",
          scrollToSection,
          { once: true }
        );

        offcanvas.hide();
      } else {
        scrollToSection();
      }

    } else {
      // Desktop navigation
      scrollToSection();
    }
  });
});
