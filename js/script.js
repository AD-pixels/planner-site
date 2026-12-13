const storageKey = "study-planner-tasks";
const taskForm = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-input");
const taskList = document.querySelector("#task-list");
const statusMessage = document.querySelector("#status");

let tasks = [];

try {
  const savedTasks = localStorage.getItem(storageKey);
  if (savedTasks !== null) {
    const parsedTasks = JSON.parse(savedTasks);
    if (
      Array.isArray(parsedTasks) &&
      parsedTasks.every(
        (task) =>
          task &&
          typeof task.text === "string" &&
          typeof task.completed === "boolean"
      )
    ) {
      tasks = parsedTasks;
    } else {
      statusMessage.textContent = "Saved tasks could not be loaded.";
    }
  }
} catch (error) {
  statusMessage.textContent = "Saved tasks could not be loaded.";
}

function saveTasks() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
    statusMessage.textContent = "";
  } catch (error) {
    statusMessage.textContent = "Tasks are shown, but could not be saved.";
  }
}

function renderTasks() {
  taskList.replaceChildren();

  tasks.forEach((task, index) => {
    const item = document.createElement("li");
    item.className = task.completed ? "task completed" : "task";

    const label = document.createElement("span");
    label.className = "task-label";
    label.textContent = task.text;

    const completeButton = document.createElement("button");
    completeButton.type = "button";
    completeButton.dataset.action = "toggle";
    completeButton.dataset.index = index;
    completeButton.textContent = task.completed ? "Mark incomplete" : "Complete";
    completeButton.setAttribute(
      "aria-label",
      `${task.completed ? "Mark incomplete" : "Mark complete"}: ${task.text}`
    );

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.dataset.action = "remove";
    removeButton.dataset.index = index;
    removeButton.textContent = "Remove";
    removeButton.setAttribute("aria-label", `Remove: ${task.text}`);

    item.append(label, completeButton, removeButton);
    taskList.append(item);
  });
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (!text) {
    statusMessage.textContent = "Enter a study task first.";
    return;
  }

  tasks.push({ text, completed: false });
  taskInput.value = "";
  renderTasks();

  saveTasks();
  taskInput.focus();
});

taskList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) {
    return;
  }

  const index = Number(button.dataset.index);
  if (!Number.isInteger(index) || index < 0 || index >= tasks.length) {
    return;
  }

  if (button.dataset.action === "toggle") {
    tasks[index].completed = !tasks[index].completed;
  } else if (button.dataset.action === "remove") {
    tasks.splice(index, 1);
  } else {
    return;
  }

  renderTasks();
  saveTasks();
});

renderTasks();