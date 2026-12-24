
const problemModal = document.getElementById("problemModal");
const problemForm = document.getElementById("problemForm");
const problemTable = document.getElementById("problemTable");

const openFormBtn = document.getElementById("openFormBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const cancelBtn = document.getElementById("cancelBtn");

const searchInput = document.getElementById("searchInput");
const difficultyFilter = document.getElementById("difficultyFilter");
const topicFilter = document.getElementById("topicFilter");

const goalInput = document.getElementById("goalInput");
const saveGoalBtn = document.getElementById("saveGoalBtn");

let problems = JSON.parse(localStorage.getItem("codetrackProblems")) || [];
let dailyGoal = Number(localStorage.getItem("codetrackGoal")) || 3;

const today = new Date().toLocaleDateString("en-CA");

function saveProblems() {
    localStorage.setItem("codetrackProblems", JSON.stringify(problems));
}


function openModal(problem = null) {
    problemForm.reset();

    document.getElementById("editId").value = "";
    document.getElementById("modalTitle").textContent = "Add New Problem";
    document.getElementById("submitBtn").textContent = "Save Problem";
    document.getElementById("problemDate").value = today;

    if (problem) {
        document.getElementById("editId").value = problem.id;
        document.getElementById("problemName").value = problem.name;
        document.getElementById("problemTopic").value = problem.topic;
        document.getElementById("problemDifficulty").value = problem.difficulty;
        document.getElementById("problemPlatform").value = problem.platform;
        document.getElementById("problemDate").value = problem.date;

        document.getElementById("modalTitle").textContent = "Edit Problem";
        document.getElementById("submitBtn").textContent = "Update Problem";
    }

    problemModal.classList.add("show");
}
function closeModal() {
    problemModal.classList.remove("show");
}

openFormBtn.addEventListener("click", () => openModal());
closeModalBtn.addEventListener("click", closeModal);
cancelBtn.addEventListener("click", closeModal);

problemModal.addEventListener("click", function(event) {
    if (event.target === problemModal) {
        closeModal();
    }
});

problemForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const editId = document.getElementById("editId").value;

    const problemData = {
        id: editId || Date.now().toString(),
        name: document.getElementById("problemName").value.trim(),
        topic: document.getElementById("problemTopic").value.trim(),
        difficulty: document.getElementById("problemDifficulty").value,
        platform: document.getElementById("problemPlatform").value,
        date: document.getElementById("problemDate").value
    };

    if (!problemData.name || !problemData.topic || !problemData.date) {
        alert("Please complete all fields.");
        return;
    }

    if (editId) {
        problems = problems.map(problem =>
            problem.id === editId ? problemData : problem
        );
    } else {
        problems.push(problemData);
    }

    saveProblems();
    closeModal();
    renderApp();
});

function deleteProblem(id) {
    const confirmDelete = confirm("Are you sure you want to delete this problem?");

    if (!confirmDelete) return;

    problems = problems.filter(problem => problem.id !== id);

    saveProblems();
    renderApp();
}

function editProblem(id) {
    const problem = problems.find(problem => problem.id === id);

    if (problem) {
        openModal(problem);
    }
}

function displayProblems() {

    const searchValue = searchInput.value.toLowerCase().trim();
    const selectedDifficulty = difficultyFilter.value;
    const selectedTopic = topicFilter.value;

    const filteredProblems = problems.filter(problem => {

        const matchesSearch =
            problem.name.toLowerCase().includes(searchValue) ||
            problem.topic.toLowerCase().includes(searchValue) ||
            problem.platform.toLowerCase().includes(searchValue);

        const matchesDifficulty =
            !selectedDifficulty || problem.difficulty === selectedDifficulty;

        const matchesTopic =
            !selectedTopic || problem.topic === selectedTopic;

        return matchesSearch && matchesDifficulty && matchesTopic;
    });

    problemTable.innerHTML = "";

    document.getElementById("emptyState").style.display =
        filteredProblems.length === 0 ? "block" : "none";

    filteredProblems.forEach(problem => {

        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.className = "problem-name";
        nameCell.textContent = problem.name;

        const topicCell = document.createElement("td");
        topicCell.textContent = problem.topic;

        const difficultyCell = document.createElement("td");
        const difficultyBadge = document.createElement("span");
        difficultyBadge.className = "difficulty " + problem.difficulty;
        difficultyBadge.textContent = problem.difficulty;
        difficultyCell.appendChild(difficultyBadge);

        const platformCell = document.createElement("td");
        platformCell.textContent = problem.platform;

        const dateCell = document.createElement("td");
        dateCell.textContent = problem.date;

        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.className = "action-btn edit-btn";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => editProblem(problem.id));

        const deleteButton = document.createElement("button");
        deleteButton.className = "action-btn delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => deleteProblem(problem.id));

        actionCell.append(editButton, deleteButton);

        row.append(
            nameCell,
            topicCell,
            difficultyCell,
            platformCell,
            dateCell,
            actionCell
        );

        problemTable.appendChild(row);
    });
}

function updateStatistics() {

    const total = problems.length;

    const easy = problems.filter(p => p.difficulty === "Easy").length;
    const medium = problems.filter(p => p.difficulty === "Medium").length;
    const hard = problems.filter(p => p.difficulty === "Hard").length;

    document.getElementById("totalCount").textContent = total;
    document.getElementById("easyCount").textContent = easy;
    document.getElementById("mediumCount").textContent = medium;
    document.getElementById("hardCount").textContent = hard;

    const easyPercent = total ? Math.round(easy / total * 100) : 0;
    const mediumPercent = total ? Math.round(medium / total * 100) : 0;
    const hardPercent = total ? Math.round(hard / total * 100) : 0;

    document.getElementById("easyPercent").textContent = easyPercent + "%";
    document.getElementById("mediumPercent").textContent = mediumPercent + "%";
    document.getElementById("hardPercent").textContent = hardPercent + "%";

    document.getElementById("easyBar").style.width = easyPercent + "%";
    document.getElementById("mediumBar").style.width = mediumPercent + "%";
    document.getElementById("hardBar").style.width = hardPercent + "%";
}

function updateTopicFilter() {

    const currentTopic = topicFilter.value;

    const topics = [...new Set(problems.map(problem => problem.topic))];

    topicFilter.innerHTML = '<option value="">All Topics</option>';

    topics.forEach(topic => {
        const option = document.createElement("option");
        option.value = topic;
        option.textContent = topic;
        topicFilter.appendChild(option);
    });

    if (topics.includes(currentTopic)) {
        topicFilter.value = currentTopic;
    }
}

function updateGoal() {

    const todayProblems = problems.filter(problem => problem.date === today).length;

    const percentage = Math.min((todayProblems / dailyGoal) * 100, 100);

    document.getElementById("todayCount").textContent = todayProblems;
    document.getElementById("goalTarget").textContent = dailyGoal;
    document.getElementById("goalBar").style.width = percentage + "%";
    document.getElementById("goalInput").value = dailyGoal;

    const message = document.getElementById("goalMessage");

    if (todayProblems >= dailyGoal) {
        message.textContent = "Congratulations! You achieved your daily goal!";
    } else {
        message.textContent = `You need ${dailyGoal - todayProblems} more problem(s) to reach your goal.`;
    }
}

saveGoalBtn.addEventListener("click", function() {

    const newGoal = Number(goalInput.value);

    if (!Number.isInteger(newGoal) || newGoal < 1 || newGoal > 100) {
        alert("Please enter a goal between 1 and 100.");
        return;
    }

    dailyGoal = newGoal;

    localStorage.setItem("codetrackGoal", dailyGoal);

    updateGoal();
    alert("Daily goal saved successfully!");
});

searchInput.addEventListener("input", displayProblems);
difficultyFilter.addEventListener("change", displayProblems);
topicFilter.addEventListener("change", displayProblems);


document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", function() {
        document.querySelectorAll(".nav-link").forEach(item => {
            item.classList.remove("active");
        });

        this.classList.add("active");
    });
});

function renderApp() {
    displayProblems();
    updateStatistics();
    updateTopicFilter();
    updateGoal();
}

renderApp();
