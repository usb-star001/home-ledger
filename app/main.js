// Home Ledger — boot and routing. Hash routes, one per page, all listed in
// the header navigation. window.__shotReady is false while a page renders
// and true once it is on screen, so a screenshot script knows when to capture.

import {
  addBill, addGoal, addToGoal, addTransaction, deleteGoal, deleteTransaction,
  fromCSV, resetDemo, save, setLimit, state, toCSV, toggleBillPaid,
  updateTransaction,
} from './store.js';
import {
  TODAY, billsView, budgetsView, dashboard, goalsView, insightsView,
  mountBudgets, mountDashboard, mountInsights, notFound, transactionsView,
} from './views.js';

const app = document.getElementById('app');

const ROUTES = {
  '/': { title: 'Home Ledger — the household budget site', view: dashboard, mount: mountDashboard },
  '/transactions': { title: 'Transactions | Home Ledger', view: transactionsView, mount: null },
  '/budgets': { title: 'Budgets | Home Ledger', view: budgetsView, mount: mountBudgets },
  '/goals': { title: 'Savings goals | Home Ledger', view: goalsView, mount: null },
  '/bills': { title: 'Recurring bills | Home Ledger', view: billsView, mount: null },
  '/insights': { title: 'Insights | Home Ledger', view: insightsView, mount: mountInsights },
};

function parseHash() {
  const raw = location.hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart] = raw.split('?');
  const path = pathPart || '/';
  const query = {};
  if (queryPart) {
    for (const pair of queryPart.split('&')) {
      const [k, v] = pair.split('=');
      if (k) query[decodeURIComponent(k)] = decodeURIComponent(v || '');
    }
  }
  return { path, query };
}

function currentRoute() {
  const { path, query } = parseHash();
  return { route: ROUTES[path] || null, path, query };
}

function render() {
  window.__shotReady = false;
  const { route, path, query } = currentRoute();
  document.querySelectorAll('nav a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + path);
  });
  if (!route) {
    document.title = 'Not found | Home Ledger';
    app.innerHTML = notFound();
  } else {
    document.title = route.title;
    app.innerHTML = route.view(query);
    if (route.mount) route.mount();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function formData(form) {
  const data = {};
  for (const el of form.elements) {
    if (el.name) data[el.name] = el.value;
  }
  return data;
}

function download(filename, text, type) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function rerender() {
  render();
}

app.addEventListener('submit', (e) => {
  const form = e.target;
  if (!(form instanceof HTMLFormElement)) return;
  e.preventDefault();
  const data = formData(form);

  if (form.id === 'tx-form') {
    const amount = parseFloat(data.amount);
    if (!Number.isFinite(amount) || amount <= 0) return;
    const payload = { date: data.date, type: data.type, category: data.category, note: data.note, amount };
    if (form.dataset.editing) {
      updateTransaction(form.dataset.editing, payload);
      location.hash = '#/transactions';
    } else {
      addTransaction(payload);
    }
    rerender();
    return;
  }

  if (form.classList.contains('limit-form')) {
    const limit = parseFloat(data.limit);
    if (Number.isFinite(limit) && limit >= 0) setLimit(form.dataset.category, limit);
    rerender();
    return;
  }

  if (form.id === 'goal-form') {
    const target = parseFloat(data.target);
    if (data.name && Number.isFinite(target) && target > 0) addGoal({ name: data.name, target });
    rerender();
    return;
  }

  if (form.classList.contains('goal-form')) {
    const amount = parseFloat(data.amount);
    if (Number.isFinite(amount) && amount > 0) addToGoal(form.dataset.goal, amount);
    rerender();
    return;
  }

  if (form.id === 'bill-form') {
    const amount = parseFloat(data.amount);
    const dueDay = parseInt(data.dueDay, 10);
    if (data.name && Number.isFinite(amount) && amount > 0 && dueDay >= 1 && dueDay <= 28) {
      addBill({ name: data.name, amount, dueDay, category: data.category });
    }
    rerender();
  }
});

app.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  const id = btn.dataset.id;

  if (action === 'delete-tx') {
    if (window.confirm('Delete this transaction?')) {
      deleteTransaction(id);
      rerender();
    }
  } else if (action === 'edit-tx') {
    location.hash = '#/transactions?edit=' + encodeURIComponent(id);
  } else if (action === 'cancel-edit') {
    location.hash = '#/transactions';
  } else if (action === 'delete-goal') {
    if (window.confirm('Remove this savings goal?')) {
      deleteGoal(id);
      rerender();
    }
  } else if (action === 'pay-bill') {
    toggleBillPaid(id, TODAY);
    rerender();
  } else if (action === 'export-csv') {
    download('home-ledger-transactions.csv', toCSV(), 'text/csv');
  } else if (action === 'reset-demo') {
    if (window.confirm('Reset to the sample November data? Your changes will be lost.')) {
      resetDemo();
      rerender();
    }
  }
});

app.addEventListener('change', (e) => {
  if (e.target && e.target.id === 'csv-file' && e.target.files && e.target.files[0]) {
    const file = e.target.files[0];
    const status = document.getElementById('csv-status');
    file.text().then((text) => {
      const added = fromCSV(text);
      if (status) status.textContent = added > 0 ? `Imported ${added} transaction${added === 1 ? '' : 's'}.` : 'Nothing imported — check the file has date, type, category, note, amount columns.';
      rerender();
    }).catch(() => {
      if (status) status.textContent = 'Could not read that file.';
    });
  }
});

let resizeTimer = null;
window.addEventListener('resize', () => {
  window.clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(() => {
    const { route } = currentRoute();
    if (route && route.mount) route.mount();
  }, 150);
});

window.addEventListener('hashchange', render);
render();
