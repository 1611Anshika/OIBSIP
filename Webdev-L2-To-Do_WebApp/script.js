
/* ==========================================
   TASKFLOW 2.0 - JAVASCRIPT
========================================== */
console.log("TaskFlow JavaScript Loaded Successfully!");

/* ==========================================
   1. GET HTML ELEMENTS
========================================== */

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");

const pendingTasks = document.getElementById("pendingTasks");
const completedTasks = document.getElementById("completedTasks");

const totalCount = document.getElementById("totalCount");
const pendingCount = document.getElementById("pendingCount");
const completedCount = document.getElementById("completedCount");

const pendingLabel = document.getElementById("pendingLabel");
const completedLabel = document.getElementById("completedLabel");

const toastContainer = document.getElementById("toastContainer");

const themeToggle = document.getElementById("themeToggle");
const currentDate = document.getElementById("currentDate");

const taskPriority = document.getElementById("taskPriority");
const taskDueDate = document.getElementById("taskDueDate");
/* ==========================================
   2. TASK DATA
========================================== */

// Load previously saved tasks from LocalStorage.

let tasks = JSON.parse(localStorage.getItem("taskflowTasks")) || [];


/* ==========================================
   3. SAVE TASKS
========================================== */

function saveTasks() {

    localStorage.setItem("taskflowTasks", JSON.stringify(tasks));

}


/* ==========================================
   4. SHOW TOAST NOTIFICATIONS
========================================== */

function showToast(title, message, type = "success") {

    const toast = document.createElement("div");

    const icons = {
        success: "fa-circle-check",
        complete: "fa-party-popper",
        error: "fa-circle-exclamation"
    };

    toast.className = `toast ${type}`;

    // Create notification content safely.

    const iconBox = document.createElement("div");
    iconBox.className = "toast-icon";

    const icon = document.createElement("i");
    icon.className = `fa-solid ${icons[type] || icons.success}`;

    iconBox.appendChild(icon);

    const content = document.createElement("div");
    content.className = "toast-content";

    const heading = document.createElement("strong");
    heading.textContent = title;

    const description = document.createElement("p");
    description.textContent = message;

    content.append(heading, description);

    const closeButton = document.createElement("button");
    closeButton.className = "toast-close";
    closeButton.innerHTML = "&times;";
    closeButton.setAttribute("aria-label", "Close notification");

    const progress = document.createElement("div");
    progress.className = "toast-progress";

    toast.append(iconBox, content, closeButton, progress);

    toastContainer.appendChild(toast);

    let timeout;

    function removeToast() {

        if (toast.classList.contains("removing")) return;

        clearTimeout(timeout);

        toast.classList.add("removing");

        toast.addEventListener("animationend", () => {
            toast.remove();
        }, { once: true });

    }

    closeButton.addEventListener("click", removeToast);

    timeout = setTimeout(removeToast, 3500);

}


/* ==========================================
   5. ADD NEW TASK
========================================== */

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const taskText = taskInput.value.trim();

    // Prevent empty tasks.

    if (taskText === "") {

        showToast(
            "Task cannot be empty!",
            "Please enter a task before adding.",
            "error"
        );

        taskInput.focus();
        return;
    }

    // Create a new task object.

    const newTask = {

            id: Date.now().toString() +
                Math.random().toString(16).slice(2),

            text: taskText,

            priority: taskPriority.value,

            dueDate: taskDueDate.value || null,

            completed: false,

            createdAt: new Date().toISOString(),

            completedAt: null

        };
    tasks.unshift(newTask);

    saveTasks();

    renderTasks();

    // Clear input.

    taskInput.value = "";
    taskDueDate.value = "";

    taskInput.focus();

    // Confirmation popup.

    showToast(
        "Task added successfully!",
        `"${taskText}" has been added to your pending tasks.`,
        "success"
    );

});


/* =====================================
   PRODUCTIVITY PROGRESS TRACKER
===================================== */

function updateProgress() {

    // Get task statistics

    const totalTasks = tasks.length;

    const completedTasks = tasks.filter(
        task => task.completed
    ).length;

    const pendingTasks = totalTasks - completedTasks;

    // Calculate percentage

    const percentage = totalTasks === 0
        ? 0
        : Math.round(
            (completedTasks / totalTasks) * 100
        );

    // Get HTML elements

    const percentageElement =
        document.getElementById("progressPercentage");

    const countElement =
        document.getElementById("progressCount");

    const progressFill =
        document.getElementById("progressFill");

    const progressTrack =
        document.getElementById("progressTrack");

    const completedElement =
        document.getElementById("completedProgress");

    const pendingElement =
        document.getElementById("pendingProgress");

    const messageElement =
        document.getElementById("progressMessage");

    // Update percentage

    percentageElement.textContent = `${percentage}%`;

    // Update task counts

    countElement.textContent =
        `${completedTasks} of ${totalTasks} tasks completed`;

    completedElement.textContent =
        `${completedTasks} Completed`;

    pendingElement.textContent =
        `${pendingTasks} Remaining`;

    // Update progress bar

    progressFill.style.width = `${percentage}%`;

    progressTrack.setAttribute(
        "aria-valuenow",
        percentage
    );

    // Motivational messages

    let message = "";

    if (totalTasks === 0) {

        message = "Let's get started! Your progress begins here.";

    } else if (percentage === 100) {

        message = "Amazing! You've completed all your tasks!";

    } else if (percentage >= 75) {

        message = "Almost there! You're doing fantastic!";

    } else if (percentage >= 50) {

        message = "Great progress! Keep going!";

    } else if (percentage >= 25) {

        message = "Good start! Keep building momentum!";

    } else {

        message = "Every small step counts. Keep moving!";

    }

    // Update motivational message

    messageElement.querySelector("span").textContent = message;

}
/* ==========================================
   6. RENDER TASKS
========================================== */

function renderTasks() {

    // Clear existing task lists.

    pendingTasks.innerHTML = "";
    completedTasks.innerHTML = "";

    // Separate pending and completed tasks.

    const pending = tasks.filter(task => !task.completed);

    const completed = tasks.filter(task => task.completed);


    // Display pending tasks.

    if (pending.length === 0) {

        showEmptyState(
            pendingTasks,
            "fa-clipboard-list",
            "All caught up!",
            "Your pending tasks will appear here."
        );

    } else {

        pending.forEach(task => {

            pendingTasks.appendChild(createTaskCard(task));

        });

    }


    // Display completed tasks.

    if (completed.length === 0) {

        showEmptyState(
            completedTasks,
            "fa-trophy",
            "Nothing completed yet",
            "Completed tasks will appear here."
        );

    } else {

        completed.forEach(task => {

            completedTasks.appendChild(createTaskCard(task));

        });

    }

    updateCounts();
    updateProgress();

}


/* ==========================================
   7. EMPTY STATE
========================================== */

function showEmptyState(container, icon, heading, message) {

    const empty = document.createElement("div");
    empty.className = "empty-state";

    const iconElement = document.createElement("i");
    iconElement.className = `fa-solid ${icon}`;

    const title = document.createElement("h3");
    title.textContent = heading;

    const description = document.createElement("p");
    description.textContent = message;

    empty.append(iconElement, title, description);

    container.appendChild(empty);

}

/* =====================================
   DEADLINE HELPER FUNCTIONS
===================================== */

// Convert YYYY-MM-DD into a local date
function parseLocalDate(dateString) {

    const [year, month, day] = dateString
        .split("-")
        .map(Number);

    return new Date(year, month - 1, day);

}


// Check whether a task is overdue
function isTaskOverdue(task) {

    if (!task.dueDate || task.completed) {
        return false;
    }

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    const dueDate = parseLocalDate(task.dueDate);

    return dueDate < today;

}


// Generate a readable deadline label
function getDeadlineLabel(task) {

    const dueDate = parseLocalDate(task.dueDate);

    const formattedDate = dueDate.toLocaleDateString(
        "en-IN",
        {
            day: "numeric",
            month: "short",
            year: "numeric"
        }
    );

    if (task.completed) {

        return `Due ${formattedDate}`;

    }

    if (isTaskOverdue(task)) {

        return `Overdue · ${formattedDate}`;

    }

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);

    tomorrow.setDate(today.getDate() + 1);

    if (dueDate.getTime() === today.getTime()) {

        return "Due today";

    }

    if (dueDate.getTime() === tomorrow.getTime()) {

        return "Due tomorrow";

    }

    return `Due ${formattedDate}`;

}
/* ==========================================
   8. CREATE TASK CARD
========================================== */

function createTaskCard(task) {

    const card = document.createElement("div");

    card.className = "task-card";
    card.dataset.taskId = task.id;

    if (task.completed) {
        card.classList.add("is-completed");
    }

    // Task information.

    const taskInfo = document.createElement("div");
    taskInfo.className = "task-info";

    const taskName = document.createElement("p");
    taskName.className = "task-name";
    taskName.textContent = task.text;
    // Priority badge

    const priorityBadge = document.createElement("span");

    priorityBadge.className =
        `priority-badge ${task.priority || "medium"}`;

    priorityBadge.textContent =
        (task.priority || "medium").toUpperCase();

    const taskTime = document.createElement("span");
    taskTime.className = "task-time";

    const date = new Date(task.createdAt);

    taskTime.textContent = `Added ${date.toLocaleString()}`;

    taskInfo.append(priorityBadge, taskName, taskTime);


// Display deadline if available

if (task.dueDate) {

    const deadline = document.createElement("div");

    deadline.className = "task-deadline";

    const deadlineIcon = document.createElement("i");

    deadlineIcon.className = "fa-solid fa-calendar-days";

    const deadlineText = document.createElement("span");

    deadlineText.textContent = getDeadlineLabel(task);

    deadline.append(deadlineIcon, deadlineText);

            if (!task.completed && isTaskOverdue(task)) {

                deadline.classList.add("overdue");

            } else if (task.completed) {

                deadline.classList.add("deadline-completed");

            } else {

                deadline.classList.add("upcoming");

            }

            taskInfo.appendChild(deadline);

        }


    // Action buttons.

    const actions = document.createElement("div");
    actions.className = "task-actions";


    // Complete / Undo button.

    const completeBtn = document.createElement("button");

    completeBtn.className = "task-action complete-btn";

    completeBtn.innerHTML = task.completed
        ? '<i class="fa-solid fa-rotate-left"></i>'
        : '<i class="fa-solid fa-check"></i>';

    completeBtn.title = task.completed
        ? "Move to pending"
        : "Mark complete";

    completeBtn.setAttribute(
        "aria-label",
        completeBtn.title
    );

    completeBtn.addEventListener("click", () => {
        toggleComplete(task.id);
    });


    // Edit button.

    const editBtn = document.createElement("button");

    editBtn.className = "task-action edit-btn";

    editBtn.innerHTML = '<i class="fa-solid fa-pen"></i>';

    editBtn.title = "Edit task";
    editBtn.setAttribute("aria-label", "Edit task");

    editBtn.addEventListener("click", () => {
        editTask(task.id);
    });


    // Delete button.

    const deleteBtn = document.createElement("button");

    deleteBtn.className = "task-action delete-btn";

    deleteBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';

    deleteBtn.title = "Delete task";
    deleteBtn.setAttribute("aria-label", "Delete task");

    deleteBtn.addEventListener("click", () => {
        deleteTask(task.id);
    });


    // Hide edit button for completed tasks.

    if (!task.completed) {
        actions.append(completeBtn, editBtn, deleteBtn);
    } else {
        actions.append(completeBtn, deleteBtn);
    }

    card.append(taskInfo, actions);

    return card;

}


/* ==========================================
   9. MARK TASK COMPLETE / UNDO
========================================== */

function toggleComplete(id) {

    const task = tasks.find(task => task.id === id);

    if (!task) return;

    task.completed = !task.completed;

    if (task.completed) {

        task.completedAt = new Date().toISOString();

        showToast(
            "Task completed!",
            `Great job! "${task.text}" is now completed.`,
            "complete"
        );

    } else {

        task.completedAt = null;

        showToast(
            "Task moved back!",
            `"${task.text}" is back in your pending list.`,
            "success"
        );

    }

    saveTasks();

    renderTasks();

}


/* ==========================================
   10. EDIT TASK INLINE
========================================== */


function editTask(id) {

    const task = tasks.find(task => task.id === id);

    if (!task) return;

    const taskCard = document.querySelector(
        `.task-card[data-task-id="${CSS.escape(id)}"]`
    );

    if (!taskCard) return;

    const taskInfo = taskCard.querySelector(".task-info");

    // Clear existing task information
    taskInfo.innerHTML = "";

    // EDIT TASK NAME
    const editInput = document.createElement("input");

    editInput.type = "text";
    editInput.className = "edit-input";
    editInput.value = task.text;
    editInput.maxLength = 150;
    editInput.placeholder = "Enter task name";


    // EDIT PRIORITY
    const prioritySelect = document.createElement("select");

    prioritySelect.className = "edit-priority";

    const priorities = ["low", "medium", "high"];

    priorities.forEach(priority => {

        const option = document.createElement("option");

        option.value = priority;
        option.textContent =
            priority.charAt(0).toUpperCase() +
            priority.slice(1);

        if (priority === (task.priority || "medium")) {
            option.selected = true;
        }

        prioritySelect.appendChild(option);

    });


    // EDIT DUE DATE
    const dateInput = document.createElement("input");

    dateInput.type = "date";
    dateInput.className = "edit-due-date";

    dateInput.value = task.dueDate || "";


    // EDIT FORM CONTAINER
    const editFields = document.createElement("div");

    editFields.className = "edit-fields";


    const priorityGroup = document.createElement("div");

    priorityGroup.className = "edit-field-group";

    const priorityLabel = document.createElement("label");

    priorityLabel.textContent = "Priority";

    priorityGroup.append(priorityLabel, prioritySelect);


    const dateGroup = document.createElement("div");

    dateGroup.className = "edit-field-group";

    const dateLabel = document.createElement("label");

    dateLabel.textContent = "Due Date";

    dateGroup.append(dateLabel, dateInput);


    editFields.append(priorityGroup, dateGroup);


    // SAVE AND CANCEL BUTTONS
    const editActions = document.createElement("div");

    editActions.className = "edit-actions";


    const saveBtn = document.createElement("button");

    saveBtn.type = "button";
    saveBtn.className = "edit-save-btn";
    saveBtn.innerHTML =
        '<i class="fa-solid fa-check"></i> Save Changes';


    const cancelBtn = document.createElement("button");

    cancelBtn.type = "button";
    cancelBtn.className = "edit-cancel-btn";
    cancelBtn.innerHTML =
        '<i class="fa-solid fa-xmark"></i> Cancel';


    editActions.append(saveBtn, cancelBtn);


    // DISPLAY EDIT FORM
    taskInfo.append(editInput, editFields, editActions);

    editInput.focus();


    // SAVE CHANGES
    function saveEdit() {

        const updatedText = editInput.value.trim();

        if (updatedText === "") {

            showToast(
                "Task cannot be empty!",
                "Please enter a valid task name.",
                "error"
            );

            editInput.focus();
            return;
        }

        const updatedPriority = prioritySelect.value;

        const updatedDueDate = dateInput.value || null;


        // Validate the selected date
        if (updatedDueDate) {

            const [year, month, day] =
                updatedDueDate.split("-").map(Number);

            const validDate = new Date(year, month - 1, day);

            if (
                validDate.getFullYear() !== year ||
                validDate.getMonth() !== month - 1 ||
                validDate.getDate() !== day
            ) {

                showToast(
                    "Invalid date!",
                    "Please select a valid due date.",
                    "error"
                );

                return;
            }

        }


        // Update existing task
        task.text = updatedText;
        task.priority = updatedPriority;
        task.dueDate = updatedDueDate;


        // Save and refresh
        saveTasks();
        renderTasks();

        showToast(
            "Task updated!",
            "Your task details have been successfully updated.",
            "success"
        );

    }


    // BUTTON EVENTS
    saveBtn.addEventListener("click", saveEdit);

    cancelBtn.addEventListener("click", () => {

        renderTasks();

        showToast(
            "Changes discarded",
            "Your original task details are unchanged.",
            "info"
        );

    });


    // KEYBOARD SHORTCUTS
    editInput.addEventListener("keydown", event => {

        if (event.key === "Enter") {
            saveEdit();
        }

        if (event.key === "Escape") {
            renderTasks();
        }

    });

}



/* ==========================================
   11. DELETE TASK
========================================== */

function deleteTask(id) {

    const task = tasks.find(task => task.id === id);

    if (!task) return;

    tasks = tasks.filter(task => task.id !== id);

    saveTasks();

    renderTasks();

    showToast(
        "Task deleted!",
        `"${task.text}" has been removed.`,
        "error"
    );

}


/* ==========================================
   12. UPDATE TASK COUNTS
========================================== */

function updateCounts() {

    const pending = tasks.filter(task => !task.completed).length;

    const completed = tasks.filter(task => task.completed).length;

    totalCount.textContent = tasks.length;

    pendingCount.textContent = pending;

    completedCount.textContent = completed;

    pendingLabel.textContent = `${pending} pending`;

    completedLabel.textContent = `${completed} completed`;

}


/* ==========================================
   13. DATE DISPLAY
========================================== */

function updateDate() {

    const today = new Date();

    const options = {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric"
    };

    currentDate.querySelector("span").textContent =
        today.toLocaleDateString("en-IN", options);

}


/* ==========================================
   14. LIGHT / DARK THEME
========================================== */


// Apply selected theme
function applyTheme(theme) {

    if (theme === "light") {

        document.body.classList.add("light-mode");
        document.body.classList.remove("dark-mode");

        themeToggle.innerHTML =
            '<i class="fa-solid fa-moon"></i>';

    } else {

        document.body.classList.add("dark-mode");
        document.body.classList.remove("light-mode");

        themeToggle.innerHTML =
            '<i class="fa-solid fa-sun"></i>';

    }

    localStorage.setItem("taskflowTheme", theme);

}

// Load saved theme
const savedTheme = localStorage.getItem("taskflowTheme") || "dark";

applyTheme(savedTheme);

// Theme button click
themeToggle.addEventListener("click", function() {

    const currentTheme = document.body.classList.contains("light-mode")
        ? "light"
        : "dark";

    const newTheme = currentTheme === "dark" ? "light" : "dark";

    applyTheme(newTheme);

});



/* ==========================================
   15. INITIALIZE APPLICATION
========================================== */

updateDate();

renderTasks();

