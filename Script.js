
// ======================================
// SMART EXPENSE TRACKER
// LOGIN + SIGNUP + DASHBOARD
// ======================================

const loginPage = document.getElementById("loginPage");
const appHeader = document.querySelector(".app-header");
const container = document.querySelector(".container");
const bottomNav = document.querySelector(".bottom-nav");

let currentUser = localStorage.getItem("loggedInUser") || "";

let users = JSON.parse(localStorage.getItem("users")) || [];
let transactions = [];
let budget = 0;

let incomeExpenseChart = null;
let categoryChart = null;

// ======================================
// MONEY FORMAT
// ======================================

function formatMoney(amount) {
    return Number(amount).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR"
    });
}

// ======================================
// USER DATA
// ======================================

function saveUsers() {
    localStorage.setItem("users", JSON.stringify(users));
}

function saveUserData() {
    if (!currentUser) return;

    localStorage.setItem(
        "transactions_" + currentUser,
        JSON.stringify(transactions)
    );

    localStorage.setItem(
        "budget_" + currentUser,
        String(budget)
    );
}

function loadUserData() {
    transactions = JSON.parse(
        localStorage.getItem("transactions_" + currentUser)
    ) || [];

    budget = Number(
        localStorage.getItem("budget_" + currentUser)
    ) || 0;
}

// ======================================
// LOGIN PAGE
// ======================================

function showLoginPage() {

    loginPage.style.display = "flex";
    appHeader.style.display = "none";
    container.style.display = "none";

    if (bottomNav) {
        bottomNav.style.display = "none";
    }

    loginPage.innerHTML = `
        <div class="login-card">
            <h1>💜 Smart Wallet</h1>
            <h2>Welcome Back!</h2>
            <p>Login to manage your money</p>

            <form id="loginForm">
                <input type="email"
                    id="loginEmail"
                    placeholder="Email Address"
                    required>

                <input type="password"
                    id="loginPassword"
                    placeholder="Password"
                    required>

                <button type="submit">Login</button>
            </form>

            <p>
                Don't have an account?
                <a href="#" id="showSignup">Sign Up</a>
            </p>

            <p id="loginMessage"></p>
        </div>
    `;

    document.getElementById("loginForm")
        .addEventListener("submit", loginUser);

    document.getElementById("showSignup")
        .addEventListener("click", function(e) {
            e.preventDefault();
            showSignupPage();
        });
}

// ======================================
// SIGNUP PAGE
// ======================================

function showSignupPage() {

    loginPage.innerHTML = `
        <div class="login-card">
            <h1>💜 Smart Wallet</h1>
            <h2>Create Account</h2>
            <p>Start managing your money!</p>

            <form id="signupForm">

                <input type="text"
                    id="signupName"
                    placeholder="Your Name"
                    required>

                <input type="email"
                    id="signupEmail"
                    placeholder="Email Address"
                    required>

                <input type="password"
                    id="signupPassword"
                    placeholder="Create Password"
                    minlength="6"
                    required>

                <button type="submit">Create Account</button>

            </form>

            <p>
                Already have an account?
                <a href="#" id="backToLogin">Login</a>
            </p>

            <p id="signupMessage"></p>
        </div>
    `;

    document.getElementById("signupForm")
        .addEventListener("submit", registerUser);

    document.getElementById("backToLogin")
        .addEventListener("click", function(e) {
            e.preventDefault();
            showLoginPage();
        });
}

// ======================================
// REGISTER USER
// ======================================

function registerUser(e) {

    e.preventDefault();

    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim().toLowerCase();
    const password = document.getElementById("signupPassword").value;

    if (users.some(user => user.email === email)) {
        document.getElementById("signupMessage").textContent =
            "This email is already registered!";
        return;
    }

    users.push({
        name: name,
        email: email,
        password: password
    });

    saveUsers();

    alert("Account created successfully! Please login.");

    showLoginPage();
}

// ======================================
// LOGIN USER
// ======================================

function loginUser(e) {

    e.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    const user = users.find(
        u => u.email === email && u.password === password
    );

    if (!user) {
        document.getElementById("loginMessage").textContent =
            "Incorrect email or password!";
        return;
    }

    currentUser = user.email;

    localStorage.setItem("loggedInUser", currentUser);

    loadUserData();
    showDashboard();
}

// ======================================
// DASHBOARD
// ======================================

function showDashboard() {

    loginPage.style.display = "none";
    appHeader.style.display = "flex";
    container.style.display = "block";

    if (bottomNav) {
        bottomNav.style.display = "flex";
    }

    const user = users.find(u => u.email === currentUser);

    let headerTitle = appHeader.querySelector("h1");

    if (headerTitle) {
        headerTitle.textContent = "Welcome, " + (user ? user.name : "User");
    }

    let logoutButton = document.getElementById("logoutButton");

    if (!logoutButton) {
        logoutButton = document.createElement("button");
        logoutButton.id = "logoutButton";
        logoutButton.textContent = "Logout";
        logoutButton.addEventListener("click", logoutUser);
        appHeader.appendChild(logoutButton);
    }

    renderTransactions();
    updateSummary();
    updateBudget();
    updateCharts();
}

// ======================================
// LOGOUT
// ======================================

function logoutUser() {

    saveUserData();

    localStorage.removeItem("loggedInUser");
    currentUser = "";

    showLoginPage();
}

// ======================================
// ADD TRANSACTION
// ======================================

const transactionForm =
    document.getElementById("transaction-form");

if (transactionForm) {

    transactionForm.addEventListener("submit", function(e) {

        e.preventDefault();

        const description =
            document.getElementById("description").value.trim();

        const amount =
            Number(document.getElementById("amount").value);

        const type =
            document.getElementById("type").value;

        const category =
            document.getElementById("category").value;

        if (!description || amount <= 0 || !Number.isFinite(amount)) {
            alert("Please enter valid transaction details.");
            return;
        }

        transactions.push({
            id: Date.now(),
            description,
            amount,
            type,
            category
        });

        saveUserData();

        transactionForm.reset();

        renderTransactions();
        updateSummary();
        updateBudget();
        updateCharts();
    });
}

// ======================================
// DISPLAY TRANSACTIONS
// ======================================

function renderTransactions() {

    const list = document.getElementById("transaction-list");

    if (!list) return;

    list.innerHTML = "";

    transactions.slice().reverse().forEach(item => {

        const li = document.createElement("li");

        const details = document.createElement("span");
        details.textContent =
            item.description + " (" + item.category + ")";

        const amount = document.createElement("strong");
        amount.textContent =
            (item.type === "income" ? "+ " : "- ") +
            formatMoney(item.amount);

        amount.style.color =
            item.type === "income" ? "green" : "red";

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {

            transactions = transactions.filter(
                t => t.id !== item.id
            );

            saveUserData();

            renderTransactions();
            updateSummary();
            updateBudget();
            updateCharts();
        });

        li.append(details, amount, deleteButton);
        list.appendChild(li);
    });
}

// ======================================
// BALANCE, INCOME, EXPENSE
// ======================================

function updateSummary() {

    const income = transactions
        .filter(t => t.type === "income")
        .reduce((sum, t) => sum + t.amount, 0);

    const expense = transactions
        .filter(t => t.type === "expense")
        .reduce((sum, t) => sum + t.amount, 0);

    const balance = income - expense;

    document.getElementById("income").textContent =
        formatMoney(income);

    document.getElementById("expense").textContent =
        formatMoney(expense);

    document.getElementById("balance").textContent =
        formatMoney(balance);
}

// ======================================
// MONTHLY BUDGET
// ======================================

const saveBudgetButton =
    document.getElementById("saveBudget");

if (saveBudgetButton) {

    saveBudgetButton.addEventListener("click", function() {

        const input = Number(
            document.getElementById("budgetAmount").value
        );

        if (!Number.isFinite(input) || input <= 0) {
            alert("Enter a valid budget!");
            return;
        }

        budget = input;

        saveUserData();
        updateBudget();

        alert("Budget saved successfully!");
    });
}

function updateBudget() {

    const spent = transactions
        .filter(t => t.type === "expense")
        .reduce((sum, t) => sum + t.amount, 0);

    const remaining = budget - spent;

    const total = document.getElementById("totalBudget");
    const spentElement = document.getElementById("spentAmount");
    const remainingElement = document.getElementById("remainingBudget");
    const progress = document.getElementById("budgetProgress");

    if (!total || !spentElement || !remainingElement || !progress) {
        return;
    }

    total.textContent = formatMoney(budget);
    spentElement.textContent = formatMoney(spent);
    remainingElement.textContent = formatMoney(remaining);

    const percentage = budget > 0
        ? Math.min((spent / budget) * 100, 100)
        : 0;

    progress.style.width = percentage + "%";

    const budgetInput = document.getElementById("budgetAmount");

    if (budgetInput) {
        budgetInput.value = budget || "";
    }
}

// ======================================
// CHARTS
// ======================================

function updateCharts() {

    if (typeof Chart === "undefined") return;

    const income = transactions
        .filter(t => t.type === "income")
        .reduce((sum, t) => sum + t.amount, 0);

    const expense = transactions
        .filter(t => t.type === "expense")
        .reduce((sum, t) => sum + t.amount, 0);

    const firstCanvas = document.getElementById("incomeExpenseChart");
    const secondCanvas = document.getElementById("categoryChart");

    if (firstCanvas) {

        if (incomeExpenseChart) {
            incomeExpenseChart.destroy();
        }

        incomeExpenseChart = new Chart(firstCanvas, {
            type: "bar",
            data: {
                labels: ["Income", "Expenses"],
                datasets: [{
                    label: "Amount",
                    data: [income, expense],
                    backgroundColor: ["#9b82e8", "#f49ab5"],
                    borderRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true
            }
        });
    }

    if (secondCanvas) {

        const categories = {};

        transactions
            .filter(t => t.type === "expense")
            .forEach(t => {
                categories[t.category] =
                    (categories[t.category] || 0) + t.amount;
            });

        if (categoryChart) {
            categoryChart.destroy();
        }

        categoryChart = new Chart(secondCanvas, {
            type: "doughnut",
            data: {
                labels: Object.keys(categories),
                datasets: [{
                    data: Object.values(categories),
                    backgroundColor: [
                        "#9274dc",
                        "#f49ab5",
                        "#8ac7b5",
                        "#f5c77e",
                        "#8bb8e8",
                        "#b9a1df"
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true
            }
        });
    }
}

// ======================================
// START APPLICATION
// ======================================

if (currentUser && users.some(u => u.email === currentUser)) {

    loadUserData();
    showDashboard();

} else {

    currentUser = "";
    localStorage.removeItem("loggedInUser");
    showLoginPage();
}
