/* ===== EXPENSE TRACKER APP ===== */

// ---- State ----
let expenses = JSON.parse(localStorage.getItem('expenses')) || [];
let idCounter = parseInt(localStorage.getItem('idCounter')) || 1;
let deleteTargetId = null;
let categoryChart = null;
let monthlyChart = null;

// ---- DOM Elements ----
const $ = (sel) => document.querySelector(sel);
const form = $('#expenseForm');
const tableBody = $('#expenseTableBody');
const emptyState = $('#emptyState');
const searchInput = $('#searchInput');
const filterCategory = $('#filterCategory');
const sortBy = $('#sortBy');
const themeToggle = $('#themeToggle');
const themeIcon = $('#themeIcon');
const exportBtn = $('#exportBtn');
const deleteModal = $('#deleteModal');
const deleteNameEl = $('#deleteExpenseName');
const confirmDelete = $('#confirmDelete');
const cancelDelete = $('#cancelDelete');

// ---- Category config ----
const categoryEmoji = {
    Food: '🍔', Transport: '🚗', Shopping: '🛍️',
    Entertainment: '🎬', Bills: '📄', Health: '💊',
    Education: '📚', Other: '📦'
};

const categoryColors = {
    Food: '#fbbf24', Transport: '#22d3ee', Shopping: '#f472b6',
    Entertainment: '#a78bfa', Bills: '#818cf8', Health: '#4ade80',
    Education: '#2dd4bf', Other: '#94a3b8'
};

// ========================
//  INIT
// ========================
function init() {
    // Set today's date as default
    const today = new Date().toISOString().split('T')[0];
    $('#expenseDate').value = today;

    // Load theme
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    themeIcon.textContent = savedTheme === 'dark' ? '🌙' : '☀️';

    // Bind events
    form.addEventListener('submit', handleAddExpense);
    searchInput.addEventListener('input', renderTable);
    filterCategory.addEventListener('change', renderTable);
    sortBy.addEventListener('change', renderTable);
    themeToggle.addEventListener('click', toggleTheme);
    exportBtn.addEventListener('click', exportCSV);
    confirmDelete.addEventListener('click', handleConfirmDelete);
    cancelDelete.addEventListener('click', () => { deleteModal.classList.remove('active'); });
    deleteModal.addEventListener('click', (e) => {
        if (e.target === deleteModal) deleteModal.classList.remove('active');
    });

    // Render
    renderAll();
}

// ========================
//  CRUD
// ========================
function handleAddExpense(e) {
    e.preventDefault();

    const title = $('#expenseTitle').value.trim();
    const amount = parseFloat($('#expenseAmount').value);
    const category = $('#expenseCategory').value;
    const date = $('#expenseDate').value;

    if (!title || isNaN(amount) || !category || !date) return;

    const expense = { id: idCounter++, title, amount, category, date };
    expenses.push(expense);
    save();
    form.reset();
    $('#expenseDate').value = new Date().toISOString().split('T')[0];
    renderAll();
    showToast(`✅ "${title}" added — ₹${amount.toFixed(2)}`, 'success');
}

function requestDelete(id) {
    const exp = expenses.find(e => e.id === id);
    if (!exp) return;
    deleteTargetId = id;
    deleteNameEl.textContent = exp.title;
    deleteModal.classList.add('active');
}

function handleConfirmDelete() {
    if (deleteTargetId === null) return;

    // Animate row out
    const row = document.querySelector(`tr[data-id="${deleteTargetId}"]`);
    if (row) {
        row.classList.add('row-exit');
        row.addEventListener('animationend', () => {
            expenses = expenses.filter(e => e.id !== deleteTargetId);
            save();
            renderAll();
            deleteTargetId = null;
            deleteModal.classList.remove('active');
            showToast('🗑️ Expense deleted', 'danger');
        }, { once: true });
    } else {
        expenses = expenses.filter(e => e.id !== deleteTargetId);
        save();
        renderAll();
        deleteTargetId = null;
        deleteModal.classList.remove('active');
        showToast('🗑️ Expense deleted', 'danger');
    }
}

// ========================
//  PERSISTENCE
// ========================
function save() {
    localStorage.setItem('expenses', JSON.stringify(expenses));
    localStorage.setItem('idCounter', idCounter);
}

// ========================
//  RENDER ALL
// ========================
function renderAll() {
    renderDashboard();
    renderTable();
    renderCharts();
}

// ========================
//  DASHBOARD CARDS
// ========================
function renderDashboard() {
    const total = expenses.reduce((s, e) => s + e.amount, 0);
    const now = new Date();
    const thisMonth = expenses.filter(e => {
        const d = new Date(e.date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
    const monthTotal = thisMonth.reduce((s, e) => s + e.amount, 0);
    const count = expenses.length;
    const avg = count ? total / count : 0;

    $('#totalExpenses').textContent = `₹${total.toFixed(2)}`;
    $('#monthExpenses').textContent = `₹${monthTotal.toFixed(2)}`;
    $('#transactionCount').textContent = count;
    $('#avgExpense').textContent = `₹${avg.toFixed(2)}`;

    // Animate value pop
    document.querySelectorAll('.card-value').forEach(el => {
        el.style.animation = 'none';
        void el.offsetWidth; // reflow
        el.style.animation = 'valuePop 0.35s ease';
    });
}

// Add value pop animation
const styleSheet = document.createElement('style');
styleSheet.textContent = `
    @keyframes valuePop {
        0%   { transform: scale(0.85); opacity: 0.5; }
        60%  { transform: scale(1.05); }
        100% { transform: scale(1); opacity: 1; }
    }
`;
document.head.appendChild(styleSheet);

// ========================
//  TABLE
// ========================
function getFilteredExpenses() {
    let list = [...expenses];

    // Search
    const query = searchInput.value.toLowerCase().trim();
    if (query) {
        list = list.filter(e =>
            e.title.toLowerCase().includes(query) ||
            e.category.toLowerCase().includes(query)
        );
    }

    // Category filter
    const cat = filterCategory.value;
    if (cat !== 'All') {
        list = list.filter(e => e.category === cat);
    }

    // Sort
    const sort = sortBy.value;
    switch (sort) {
        case 'date-desc': list.sort((a, b) => new Date(b.date) - new Date(a.date)); break;
        case 'date-asc': list.sort((a, b) => new Date(a.date) - new Date(b.date)); break;
        case 'amount-desc': list.sort((a, b) => b.amount - a.amount); break;
        case 'amount-asc': list.sort((a, b) => a.amount - b.amount); break;
        case 'title-asc': list.sort((a, b) => a.title.localeCompare(b.title)); break;
    }

    return list;
}

function renderTable() {
    const filtered = getFilteredExpenses();
    tableBody.innerHTML = '';

    if (filtered.length === 0) {
        emptyState.style.display = 'block';
        document.querySelector('table thead').style.display = 'none';
        return;
    }

    emptyState.style.display = 'none';
    document.querySelector('table thead').style.display = '';

    filtered.forEach((exp, i) => {
        const tr = document.createElement('tr');
        tr.setAttribute('data-id', exp.id);
        tr.classList.add('row-enter');
        tr.style.animationDelay = `${i * 0.04}s`;

        const emoji = categoryEmoji[exp.category] || '📦';
        const formattedDate = new Date(exp.date).toLocaleDateString('en-IN', {
            day: 'numeric', month: 'short', year: 'numeric'
        });

        tr.innerHTML = `
            <td><strong>${escapeHtml(exp.title)}</strong></td>
            <td class="expense-amount">₹${exp.amount.toFixed(2)}</td>
            <td><span class="category-badge badge-${exp.category}">${emoji} ${exp.category}</span></td>
            <td class="expense-date">${formattedDate}</td>
            <td class="action-btns">
                <button class="btn-sm delete" onclick="requestDelete(${exp.id})" title="Delete">🗑️</button>
            </td>
        `;
        tableBody.appendChild(tr);
    });
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// ========================
//  CHARTS
// ========================
function renderCharts() {
    renderCategoryChart();
    renderMonthlyChart();
}

function renderCategoryChart() {
    const catTotals = {};
    expenses.forEach(e => {
        catTotals[e.category] = (catTotals[e.category] || 0) + e.amount;
    });

    const labels = Object.keys(catTotals);
    const data = Object.values(catTotals);
    const colors = labels.map(l => categoryColors[l] || '#94a3b8');

    if (categoryChart) categoryChart.destroy();

    const ctx = $('#categoryChart').getContext('2d');
    categoryChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels,
            datasets: [{
                data,
                backgroundColor: colors,
                borderColor: 'transparent',
                borderWidth: 0,
                hoverOffset: 12,
                borderRadius: 4,
                spacing: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '65%',
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: getComputedStyle(document.documentElement).getPropertyValue('--text-secondary').trim(),
                        font: { family: "'Inter', sans-serif", size: 12, weight: 500 },
                        padding: 16,
                        usePointStyle: true,
                        pointStyleWidth: 10
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(17,17,40,0.9)',
                    titleFont: { family: "'Inter', sans-serif", weight: 600 },
                    bodyFont: { family: "'Inter', sans-serif" },
                    padding: 12,
                    cornerRadius: 10,
                    callbacks: {
                        label: (ctx) => ` ₹${ctx.parsed.toFixed(2)}`
                    }
                }
            }
        }
    });
}

function renderMonthlyChart() {
    // Last 6 months
    const monthData = {};
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        monthData[key] = 0;
    }

    expenses.forEach(e => {
        const d = new Date(e.date);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        if (key in monthData) monthData[key] += e.amount;
    });

    const labels = Object.keys(monthData).map(k => {
        const [y, m] = k.split('-');
        return new Date(y, m - 1).toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
    });
    const data = Object.values(monthData);

    if (monthlyChart) monthlyChart.destroy();

    const ctx = $('#monthlyChart').getContext('2d');

    // Gradient fill
    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, 'rgba(99, 102, 241, 0.4)');
    gradient.addColorStop(1, 'rgba(99, 102, 241, 0.02)');

    monthlyChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels,
            datasets: [{
                label: 'Monthly Spending',
                data,
                backgroundColor: gradient,
                borderColor: '#6366f1',
                borderWidth: 2,
                borderRadius: 8,
                borderSkipped: false,
                barPercentage: 0.6,
                categoryPercentage: 0.7
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    grid: { display: false },
                    ticks: {
                        color: getComputedStyle(document.documentElement).getPropertyValue('--text-muted').trim(),
                        font: { family: "'Inter', sans-serif", size: 11, weight: 500 }
                    }
                },
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(255,255,255,0.04)',
                    },
                    ticks: {
                        color: getComputedStyle(document.documentElement).getPropertyValue('--text-muted').trim(),
                        font: { family: "'Inter', sans-serif", size: 11 },
                        callback: (v) => `₹${v}`
                    }
                }
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(17,17,40,0.9)',
                    titleFont: { family: "'Inter', sans-serif", weight: 600 },
                    bodyFont: { family: "'Inter', sans-serif" },
                    padding: 12,
                    cornerRadius: 10,
                    callbacks: {
                        label: (ctx) => `₹${ctx.parsed.y.toFixed(2)}`
                    }
                }
            }
        }
    });
}

// ========================
//  THEME TOGGLE
// ========================
function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    themeIcon.textContent = next === 'dark' ? '🌙' : '☀️';
    // Recreate charts for new theme colors
    renderCharts();
}

// ========================
//  CSV EXPORT
// ========================
function exportCSV() {
    if (expenses.length === 0) {
        showToast('⚠️ No expenses to export', 'info');
        return;
    }

    const header = 'ID,Title,Amount,Category,Date\n';
    const rows = expenses.map(e =>
        `${e.id},"${e.title}",${e.amount},"${e.category}",${e.date}`
    ).join('\n');

    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `expenses_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('📥 CSV exported successfully', 'success');
}

// ========================
//  TOAST
// ========================
function showToast(message, type = 'info') {
    const toast = $('#toast');
    toast.textContent = message;
    toast.className = `toast toast-${type} show`;
    toast.hidden = false;

    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => { toast.hidden = true; }, 350);
    }, 2800);
}

// ========================
//  START
// ========================
document.addEventListener('DOMContentLoaded', init);
