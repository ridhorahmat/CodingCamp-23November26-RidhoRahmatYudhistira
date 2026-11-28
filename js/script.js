// ===== Constants & state =====
const STORAGE_KEYS = {
  transactions: "ebv_transactions",
  categories: "ebv_categories",
  theme: "ebv_theme",
};

const DEFAULT_CATEGORIES = ["Food", "Transport", "Fun"];
const COLORS = ["#f59e0b", "#3b82f6", "#ec4899", "#10b981", "#8b5cf6", "#ef4444", "#14b8a6", "#f97316"];

let transactions = load(STORAGE_KEYS.transactions, []);
let categories = load(STORAGE_KEYS.categories, DEFAULT_CATEGORIES);
let chart = null;

// ===== DOM elements =====
const form = document.getElementById("transactionForm");
const itemNameInput = document.getElementById("itemName");
const amountInput = document.getElementById("amount");
const categorySelect = document.getElementById("category");
const formError = document.getElementById("formError");

const newCategoryInput = document.getElementById("newCategory");
const addCategoryBtn = document.getElementById("addCategoryBtn");
const categoryError = document.getElementById("categoryError");

const totalBalanceEl = document.getElementById("totalBalance");
const totalCountEl = document.getElementById("totalCount");
const listEl = document.getElementById("transactionList");
const listEmptyEl = document.getElementById("listEmpty");
const sortSelect = document.getElementById("sortSelect");
const chartCanvas = document.getElementById("categoryChart");
const chartBox = document.getElementById("chartBox");
const chartEmptyEl = document.getElementById("chartEmpty");
const themeToggle = document.getElementById("themeToggle");

// ===== Local Storage helpers =====
function load(key, fallback) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return data ?? fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full or blocked: app still works for this session
  }
}

// ===== Utilities =====
function formatRupiah(value) {
  return "Rp" + Math.round(value).toLocaleString("id-ID");
}

function getCategoryColor(category) {
  const index = categories.indexOf(category);
  return COLORS[(index >= 0 ? index : categories.length) % COLORS.length];
}

// ===== Render: category dropdown =====
function renderCategoryOptions() {
  categorySelect.innerHTML = '<option value="">-- Select category --</option>';
  categories.forEach((cat) => {
    const option = document.createElement("option");
    option.value = cat;
    option.textContent = cat;
    categorySelect.appendChild(option);
  });
}

// ===== Render: total balance =====
function renderTotal() {
  const total = transactions.reduce((sum, t) => sum + t.amount, 0);
  totalBalanceEl.textContent = formatRupiah(total);
  totalCountEl.textContent = `${transactions.length} transaction${transactions.length === 1 ? "" : "s"}`;
}

// ===== Render: transaction list =====
function getSortedTransactions() {
  const list = [...transactions];
  switch (sortSelect.value) {
    case "oldest":
      return list.sort((a, b) => a.createdAt - b.createdAt);
    case "amount-desc":
      return list.sort((a, b) => b.amount - a.amount);
    case "amount-asc":
      return list.sort((a, b) => a.amount - b.amount);
    case "category":
      return list.sort((a, b) => a.category.localeCompare(b.category));
    default:
      return list.sort((a, b) => b.createdAt - a.createdAt);
  }
}

function renderList() {
  listEl.innerHTML = "";
  listEmptyEl.classList.toggle("hidden", transactions.length > 0);

  getSortedTransactions().forEach((t) => {
    const li = document.createElement("li");
    li.className = "transaction-item";

    const dot = document.createElement("span");
    dot.className = "cat-dot";
    dot.style.background = getCategoryColor(t.category);

    const info = document.createElement("div");
    info.className = "item-info";

    const name = document.createElement("div");
    name.className = "item-name";
    name.textContent = t.name; // textContent prevents HTML injection

    const cat = document.createElement("div");
    cat.className = "item-cat";
    cat.textContent = t.category;

    info.append(name, cat);

    const amount = document.createElement("span");
    amount.className = "item-amount";
    amount.textContent = formatRupiah(t.amount);

    const delBtn = document.createElement("button");
    delBtn.className = "delete-btn";
    delBtn.textContent = "✕";
    delBtn.title = "Delete";
    delBtn.setAttribute("aria-label", `Delete ${t.name}`);
    delBtn.addEventListener("click", () => deleteTransaction(t.id));

    li.append(dot, info, amount, delBtn);
    listEl.appendChild(li);
  });
}

// ===== Render: pie chart =====
function renderChart() {
  const totals = {};
  transactions.forEach((t) => {
    totals[t.category] = (totals[t.category] || 0) + t.amount;
  });

  const labels = Object.keys(totals);
  const data = Object.values(totals);
  const colors = labels.map(getCategoryColor);
  const hasData = labels.length > 0;

  chartEmptyEl.classList.toggle("hidden", hasData);
  chartBox.classList.toggle("hidden", !hasData);

  // CDN not loaded (offline) or nothing to draw yet
  if (typeof Chart === "undefined" || !hasData) return;

  const textColor = getComputedStyle(document.body).getPropertyValue("--text").trim();

  if (!chart) {
    chart = new Chart(chartCanvas, {
      type: "pie",
      data: { labels, datasets: [{ data, backgroundColor: colors, borderWidth: 1 }] },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: "bottom", labels: { color: textColor } },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const sum = ctx.dataset.data.reduce((a, b) => a + b, 0);
                const pct = sum ? ((ctx.parsed / sum) * 100).toFixed(1) : 0;
                return `${ctx.label}: ${formatRupiah(ctx.parsed)} (${pct}%)`;
              },
            },
          },
        },
      },
    });
  } else {
    chart.data.labels = labels;
    chart.data.datasets[0].data = data;
    chart.data.datasets[0].backgroundColor = colors;
    chart.options.plugins.legend.labels.color = textColor;
    chart.resize(); // box may have just been un-hidden
    chart.update();
  }
}

function renderAll() {
  renderTotal();
  renderList();
  renderChart();
}

// ===== Actions =====
function addTransaction(event) {
  event.preventDefault();

  const name = itemNameInput.value.trim();
  const amount = parseFloat(amountInput.value);
  const category = categorySelect.value;

  if (!name || !amountInput.value || !category) {
    formError.textContent = "Please fill in all fields.";
    return;
  }
  if (isNaN(amount) || amount <= 0) {
    formError.textContent = "Amount must be a number greater than 0.";
    return;
  }

  transactions.push({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    name,
    amount,
    category,
    createdAt: Date.now(),
  });

  save(STORAGE_KEYS.transactions, transactions);
  formError.textContent = "";
  form.reset();
  itemNameInput.focus();
  renderAll();
}

function deleteTransaction(id) {
  transactions = transactions.filter((t) => t.id !== id);
  save(STORAGE_KEYS.transactions, transactions);
  renderAll();
}

function addCategory() {
  const name = newCategoryInput.value.trim();

  if (!name) {
    categoryError.textContent = "Category name cannot be empty.";
    return;
  }
  if (categories.some((c) => c.toLowerCase() === name.toLowerCase())) {
    categoryError.textContent = "That category already exists.";
    return;
  }

  categories.push(name);
  save(STORAGE_KEYS.categories, categories);
  renderCategoryOptions();
  categorySelect.value = name;
  newCategoryInput.value = "";
  categoryError.textContent = "";
}

// ===== Theme (dark / light) =====
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  themeToggle.textContent = theme === "dark" ? "☀️" : "🌙";
  save(STORAGE_KEYS.theme, theme);
  renderChart(); // refresh legend color
}

function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme");
  applyTheme(current === "dark" ? "light" : "dark");
}

// ===== Event listeners =====
form.addEventListener("submit", addTransaction);
addCategoryBtn.addEventListener("click", addCategory);
newCategoryInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    addCategory();
  }
});
sortSelect.addEventListener("change", renderList);
themeToggle.addEventListener("click", toggleTheme);
[itemNameInput, amountInput, categorySelect].forEach((el) =>
  el.addEventListener("input", () => (formError.textContent = ""))
);

// ===== Init =====
renderCategoryOptions();
const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
applyTheme(load(STORAGE_KEYS.theme, prefersDark ? "dark" : "light"));
renderAll();
