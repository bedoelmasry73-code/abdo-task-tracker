"use strict";

// تُحفظ المهام في متصفح المستخدم، لذلك تبقى موجودة بعد إغلاق الصفحة.
const STORAGE_KEY = "abdo-daily-tasks-v1";
const priorityLabels = {
  high: "عالية",
  normal: "عادية",
  low: "منخفضة",
};

const form = document.querySelector("#taskForm");
const input = document.querySelector("#taskInput");
const prioritySelect = document.querySelector("#prioritySelect");
const taskList = document.querySelector("#taskList");
const emptyState = document.querySelector("#emptyState");
const clearDoneButton = document.querySelector("#clearDone");
const filterButtons = document.querySelectorAll(".filter");

let tasks = loadTasks();
let currentFilter = "all";

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function visibleTasks() {
  if (currentFilter === "active") return tasks.filter((task) => !task.done);
  if (currentFilter === "done") return tasks.filter((task) => task.done);
  return tasks;
}

function render() {
  const done = tasks.filter((task) => task.done).length;
  document.querySelector("#totalCount").textContent = tasks.length;
  document.querySelector("#doneCount").textContent = done;
  document.querySelector("#remainingCount").textContent = tasks.length - done;

  taskList.replaceChildren();
  const shown = visibleTasks();
  emptyState.hidden = shown.length > 0;

  for (const task of shown) {
    const item = document.createElement("li");
    item.className = `task${task.done ? " done" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.setAttribute("aria-label", `إنجاز: ${task.title}`);
    checkbox.addEventListener("change", () => {
      task.done = checkbox.checked;
      saveTasks();
      render();
    });

    const title = document.createElement("span");
    title.className = "task-title";
    title.textContent = task.title;

    const badge = document.createElement("span");
    badge.className = `badge ${task.priority}`;
    badge.textContent = priorityLabels[task.priority] || priorityLabels.normal;

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete";
    deleteButton.type = "button";
    deleteButton.textContent = "×";
    deleteButton.setAttribute("aria-label", `حذف: ${task.title}`);
    deleteButton.addEventListener("click", () => {
      tasks = tasks.filter((candidate) => candidate.id !== task.id);
      saveTasks();
      render();
    });

    item.append(checkbox, title, badge, deleteButton);
    taskList.append(item);
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = input.value.trim();
  if (!title) return;

  tasks.unshift({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    title,
    priority: prioritySelect.value,
    done: false,
    createdAt: new Date().toISOString(),
  });

  input.value = "";
  prioritySelect.value = "normal";
  saveTasks();
  render();
  input.focus();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach((candidate) =>
      candidate.classList.toggle("active", candidate === button),
    );
    render();
  });
});

clearDoneButton.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.done);
  saveTasks();
  render();
});

render();
