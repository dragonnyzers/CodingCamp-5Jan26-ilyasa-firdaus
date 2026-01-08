function loadScript(url)
{    
    var head = document.getElementsByTagName('head')[0];
    var script = document.createElement('script');
    script.type = 'text/javascript';
    script.src = url;
    head.appendChild(script);
}
loadScript('https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4');

document.addEventListener("DOMContentLoaded", () => {
    const taskInput = document.getElementById("taskInput");
    const dateInput = document.getElementById("date");
    const addTaskButton = document.getElementById("addTaskButton");
    const taskList = document.getElementById("taskList");
    const emptyMessage = document.getElementById("emptyMessage");
    const editModal = document.getElementById("editModal");
    const editText = document.getElementById("editText");
    const editDate = document.getElementById("editDate");
    const saveEdit = document.getElementById("saveEdit");
    const cancelEdit = document.getElementById("cancelEdit");
    const deleteAllButton = document.getElementById("deleteAll");
    const deleteCompletedButton = document.getElementById("deleteCompleted");
    const filterSelect = document.getElementById("filter");
    const modalTitle = document.getElementById("modalTitle");
    const modalMessage = document.getElementById("modalMessage");

let tasks = [];
let editIndex = null;
let modalMode = null; // "edit" or "deleteAll"
let currentFilter = "all";

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function loadTasks() {
    const stored = localStorage.getItem("tasks");
    tasks = stored ? JSON.parse(stored) : [];
}

function updateEmptyMessage() {
    if (tasks.length === 0) {
        emptyMessage.classList.remove("hidden");
    } else {
        emptyMessage.classList.add("hidden");
    }
}

function resetFormInputs() {
    taskInput.value = "";
    dateInput.value = "";
}

function resetModalUI() {
    modalMessage.classList.add("hidden");

    editText.classList.remove("hidden");
    editDate.classList.remove("hidden");

    saveEdit.textContent = "Save";

    saveEdit.classList.remove("bg-red-600");
    saveEdit.classList.add("bg-indigo-500");
}

function renderTasks() {
    taskList.innerHTML = "";

    let filteredTasks = [...tasks];

    switch (currentFilter) {
        case "completed":
            filteredTasks = filteredTasks.filter(t => t.completed);
            break;

        case "incompleted":
            filteredTasks = filteredTasks.filter(t => !t.completed);
            break;

        case "duedate":
            filteredTasks.sort(
                (a, b) => new Date(a.date) - new Date(b.date)
            );
            break;
        }
    

    filteredTasks.forEach(task => {
        const index = tasks.indexOf(task);
        const li = document.createElement("li");
        li.className =
        "bg-slate-700 p-3 rounded flex items-start justify-between gap-4";

        li.innerHTML = `
            <div class="flex-1">
                <p class="font-semibold ${
                task.completed ? "line-through text-slate-400" : ""
                }">
                ${task.text}
                </p>

                <div class="flex items-center gap-3 mt-1">
                <p class="text-sm text-slate-400">Due: ${task.date}</p>

                <span class="flex items-center gap-2 text-sm">
                    <span class="w-2 h-2 rounded-full ${
                    task.completed ? "bg-green-500" : "bg-yellow-500"
                    }"></span>
                <span class="${
                    task.completed ? "text-green-400" : "text-yellow-400"
                }">
                    ${task.completed ? "Completed" : "Incomplete"}
                </span>
                </span>
                </div>
            </div>

            <div class="flex gap-2 shrink-0">
                <button
                    class="edit bg-indigo-500 hover:bg-indigo-600 text-white px-2 py-1 rounded text-sm transition"
                    data-index="${index}">
                    Edit
                </button>

                <button
                    class="toggle bg-indigo-500 hover:bg-indigo-600 text-white px-2 py-1 rounded text-sm transition"
                    data-index="${index}">
                    ${task.completed ? "Undo" : "Done"}
                </button>

                <button
                    id="delete-${index}"
                    class="bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded text-sm transition">
                    Delete
                    </button>
            </div>
        `;

        li.querySelector(".toggle").addEventListener("click", () => {
            tasks[index].completed = !tasks[index].completed;
            saveTasks();
            renderTasks();
        });

        li.querySelector(`#delete-${index}`).addEventListener("click", () => {
            tasks.splice(index, 1);
            saveTasks();
            renderTasks();
        });

        li.querySelector(".edit").addEventListener("click", () => {
            resetModalUI();
            modalMode = "edit";
            editIndex = index;
            modalTitle.textContent = "Edit Task";
            modalMessage.classList.add("hidden");
            editText.value = task.text;
            editDate.value = task.date;
            editText.classList.remove("hidden");
            editDate.classList.remove("hidden");
            editModal.classList.remove("hidden");
        });

        taskList.appendChild(li);
    });

    updateEmptyMessage();
}

addTaskButton.addEventListener("click", () => {
    const text = taskInput.value.trim();
    const date = dateInput.value;

    if (text === "" || date === "") {
        alert("Please enter task and date");
        return;
    }

    tasks.push({
        text,
        date,
        completed: false
    });

    saveTasks();
    renderTasks();

    taskInput.value = "";
    dateInput.value = "";
});

saveEdit.addEventListener("click", () => {
    if (modalMode === "edit") {
        const newText = editText.value.trim();
        const newDate = editDate.value;

        if (newText === "" || newDate === "") {
            alert("Please fill all fields");
            return;
        }

        tasks[editIndex].text = newText;
        tasks[editIndex].date = newDate;

    } else if (modalMode === "deleteAll") {
        tasks = [];
    }

    else if (modalMode === "deleteCompleted") {
        tasks = tasks.filter(task => !task.completed);
    }

    editModal.classList.add("hidden");

    modalMode = null;
    editIndex = null;

    resetModalUI();

    saveTasks();
    renderTasks();
});

cancelEdit.addEventListener("click", () => {
    editModal.classList.add("hidden");
    modalMode = null;
    editIndex = null;
    resetModalUI();
});

deleteAllButton.addEventListener("click", () => {
    if (tasks.length === 0) return;

    resetModalUI();

    modalMode = "deleteAll";
    editIndex = null;

    modalTitle.textContent = "Delete All Tasks";
    modalMessage.textContent =
        "Are you sure you want to delete ALL tasks? This action cannot be undone.";

    modalMessage.classList.remove("hidden");
    editText.classList.add("hidden");
    editDate.classList.add("hidden");

    saveEdit.textContent = "Delete";
    saveEdit.classList.remove("bg-indigo-500");
    saveEdit.classList.add("bg-red-600");

    editModal.classList.remove("hidden");
});

deleteCompletedButton.addEventListener("click", () => {
    const hasCompleted = tasks.some(task => task.completed);
    if (!hasCompleted) {
        alert("No completed tasks to delete");
        return;
    }

    resetModalUI();

    modalMode = "deleteCompleted";
    editIndex = null;

    modalTitle.textContent = "Delete Completed Tasks";
    modalMessage.textContent =
        "Are you sure you want to delete ALL completed tasks? This action cannot be undone.";

    modalMessage.classList.remove("hidden");
    editText.classList.add("hidden");
    editDate.classList.add("hidden");

    saveEdit.textContent = "Delete";
    saveEdit.classList.remove("bg-indigo-500");
    saveEdit.classList.add("bg-red-600");

    editModal.classList.remove("hidden");
});

filterSelect.addEventListener("change", () => {
    currentFilter = filterSelect.value;
    renderTasks();
});

loadTasks();
renderTasks();
resetFormInputs();
});

