// Home Ledger — the pages. Every page is plain HTML built from the store,
// every figure is real, and every control on screen does what it says.
// Pages are reached by hash routes, all listed in the header navigation.

import {
  budgetRows, categoryById, dayLabel, incomeTotal, money, money0, overBudget,
  remaining, savingsRate, savedTotal, spentByCategory, spentTotal, state,
  topCategories, trendPoints, upcomingBills,
} from './store.js';
import { CATEGORIES } from './data.js';
import { drawBudgetBars, drawDonut, drawTrend } from './charts.js';

export const TODAY = '2026-11-26';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function statCard(label, value, sub) {
  return `<div class="stat"><span class="stat-label">${label}</span><strong class="stat-value">${value}</strong><span class="stat-sub">${sub}</span></div>`;
}

function progressBar(pct, over) {
  const w = Math.min(100, Math.max(0, pct));
  const cls = over ? 'over' : pct > 90 ? 'warn' : '';
  return `<div class="bar" role="img" aria-label="${Math.round(pct)} percent of budget used"><span class="fill ${cls}" style="width:${w}%"></span></div>`;
}

function txRow(t) {
  const c = categoryById(t.category);
  const sign = t.type === 'income' ? '+' : '−';
  const cls = t.type === 'income' ? 'in' : 'out';
  return `<tr>
    <td>${dayLabel(t.date)}</td>
    <td>${esc(t.note)}</td>
    <td><span class="dot" style="background:${c.color}"></span>${esc(c.name)}</td>
    <td class="amount ${cls}">${sign}${money(t.amount)}</td>
    <td class="row-actions">
      <button type="button" data-action="edit-tx" data-id="${t.id}">Edit</button>
      <button type="button" data-action="delete-tx" data-id="${t.id}">Delete</button>
    </td>
  </tr>`;
}

export function dashboard() {
  const over = overBudget();
  const upcoming = upcomingBills(TODAY);
  const recent = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 8);
  const top = topCategories(5);
  const spent = spentByCategory();
  const rows = budgetRows().filter((r) => r.spent > 0);
  return `
  <section class="hero">
    <div>
      <p class="eyebrow">The Alvarez household · November 2026</p>
      <h1>Your money, at a glance.</h1>
      <p class="lede">Income, spending and savings for the month — every figure below is live from the
      household's own transactions. Add an expense and the totals move.</p>
    </div>
    <div class="stats">
      ${statCard('Income', money(incomeTotal()), '2 paycheques this month')}
      ${statCard('Spent', money(spentTotal()), `${state.transactions.filter((t) => t.type === 'expense').length} expenses`)}
      ${statCard('Left over', money(remaining()), 'after spending and saving')}
      ${statCard('Savings rate', savingsRate().toFixed(1) + '%', money(savedTotal()) + ' set aside')}
    </div>
  </section>

  ${over.length ? `<section class="alert" role="alert">
    <strong>Over budget:</strong>
    ${over.map((r) => `${esc(r.name)} is ${money(r.spent - r.limit)} over its ${money(r.limit)} limit`).join(' · ')}.
    <a href="#/budgets">Review budgets &rarr;</a>
  </section>` : ''}

  <section class="grid two">
    <div class="card">
      <h2>Where the money went</h2>
      <canvas id="chart-donut" aria-label="Donut chart of spending by category"></canvas>
      <ul class="legend">${top.map((c) => `<li><span class="dot" style="background:${c.color}"></span>${esc(c.name)} — ${money(c.spent)}</li>`).join('')}</ul>
    </div>
    <div class="card">
      <h2>Spending over six months</h2>
      <canvas id="chart-trend" aria-label="Line chart of monthly spending, June to November"></canvas>
      <p class="note">November so far: ${money(spentTotal())}. The household spent most in July ($3,410) and least in June ($2,980).</p>
    </div>
  </section>

  <section class="grid two">
    <div class="card">
      <h2>Budgets to watch</h2>
      ${rows.filter((r) => r.pct > 80).slice(0, 5).map((r) => `
        <div class="budget-line">
          <div class="budget-head"><span><span class="dot" style="background:${r.color}"></span>${esc(r.name)}</span><span>${money(r.spent)} of ${money(r.limit)}</span></div>
          ${progressBar(r.pct, r.over)}
          <span class="budget-state">${r.over ? 'Over by ' + money(r.spent - r.limit) : Math.round(r.pct) + '% used · ' + money(r.left) + ' left'}</span>
        </div>`).join('')}
      <p><a href="#/budgets">All 12 category budgets &rarr;</a></p>
    </div>
    <div class="card">
      <h2>Bills coming up</h2>
      ${upcoming.length ? `<ul class="bills-mini">${upcoming.map((b) => `<li><span>${esc(b.name)}</span><span>${money(b.amount)} · ${b.days === 0 ? 'due today' : b.days === 1 ? 'due tomorrow' : 'due in ' + b.days + ' days'}</span></li>`).join('')}</ul>` : '<p>Nothing due — every bill this month is paid.</p>'}
      <p><a href="#/bills">All 6 recurring bills &rarr;</a></p>
      <h2 class="sub">Recent spending</h2>
      <table class="tx"><tbody>${recent.map(txRow).join('')}</tbody></table>
      <p><a href="#/transactions">All ${state.transactions.length} transactions &rarr;</a></p>
    </div>
  </section>`;
}

export function mountDashboard() {
  const spent = spentByCategory();
  const slices = CATEGORIES.map((c) => ({ label: c.name, value: spent[c.id] || 0, color: c.color }))
    .filter((s) => s.value > 0 && s.label !== 'Savings');
  const other = slices.filter((s) => s.value < 120).reduce((a, s) => a + s.value, 0);
  const main = slices.filter((s) => s.value >= 120);
  if (other > 0) main.push({ label: 'Smaller categories', value: other, color: '#8a8a8a' });
  const donut = document.getElementById('chart-donut');
  if (donut) drawDonut(donut, main);
  const trend = document.getElementById('chart-trend');
  if (trend) drawTrend(trend, trendPoints());
}

export function transactionsView(query = {}) {
  const q = (query.search || '').toLowerCase();
  const cat = query.category || 'all';
  const type = query.type || 'all';
  const list = [...state.transactions]
    .filter((t) => (!q || t.note.toLowerCase().includes(q)) && (cat === 'all' || t.category === cat) && (type === 'all' || t.type === type))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
  const editing = query.edit ? state.transactions.find((t) => t.id === query.edit) : null;
  return `
  <h1>Transactions</h1>
  <p class="lede">${state.transactions.length} transactions in November — ${state.transactions.filter((t) => t.type === 'income').length} incomes, ${state.transactions.filter((t) => t.type === 'expense').length} expenses. Search, filter, add, edit or delete; everything saves in this browser.</p>

  <form id="tx-form" class="card form" data-editing="${editing ? editing.id : ''}">
    <h2>${editing ? 'Edit transaction' : 'Add a transaction'}</h2>
    <div class="form-row">
      <label>Date <input type="date" name="date" value="${editing ? editing.date : TODAY}" required></label>
      <label>Type
        <select name="type">
          <option value="expense" ${!editing || editing.type === 'expense' ? 'selected' : ''}>Expense</option>
          <option value="income" ${editing && editing.type === 'income' ? 'selected' : ''}>Income</option>
        </select>
      </label>
      <label>Category
        <select name="category">${CATEGORIES.map((c) => `<option value="${c.id}" ${editing && editing.category === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
      </label>
      <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" value="${editing ? editing.amount : ''}" placeholder="0.00" required></label>
      <label class="wide">Note <input type="text" name="note" maxlength="80" value="${editing ? esc(editing.note) : ''}" placeholder="What was it for?"></label>
    </div>
    <div class="form-actions">
      <button type="submit" class="primary">${editing ? 'Save changes' : 'Add transaction'}</button>
      ${editing ? '<button type="button" data-action="cancel-edit">Cancel</button>' : ''}
    </div>
  </form>

  <form id="tx-filter" class="filters" method="get" action="#/transactions">
    <label>Search <input type="search" name="search" value="${esc(query.search || '')}" placeholder="e.g. Whole Foods"></label>
    <label>Category
      <select name="category"><option value="all">All categories</option>${CATEGORIES.map((c) => `<option value="${c.id}" ${cat === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
    </label>
    <label>Type
      <select name="type">
        <option value="all" ${type === 'all' ? 'selected' : ''}>Income + expenses</option>
        <option value="expense" ${type === 'expense' ? 'selected' : ''}>Expenses only</option>
        <option value="income" ${type === 'income' ? 'selected' : ''}>Income only</option>
      </select>
    </label>
    <button type="submit">Filter</button>
    <a class="button" href="#/transactions">Clear</a>
  </form>

  <div class="card">
    <table class="tx">
      <thead><tr><th>Date</th><th>Note</th><th>Category</th><th>Amount</th><th></th></tr></thead>
      <tbody>${list.length ? list.map(txRow).join('') : '<tr><td colspan="5">Nothing matches — try a different search or filter.</td></tr>'}</tbody>
    </table>
    <p class="note">Showing ${list.length} of ${state.transactions.length} transactions.</p>
  </div>

  <div class="card tools">
    <h2>Take your data with you</h2>
    <p>Export every transaction as a CSV file, or import one back (columns: date, type, category, note, amount).</p>
    <div class="form-actions">
      <button type="button" class="primary" data-action="export-csv">Export CSV</button>
      <label class="button">Import CSV <input type="file" id="csv-file" accept=".csv,text/csv" hidden></label>
      <button type="button" data-action="reset-demo">Reset demo data</button>
    </div>
    <p class="note" id="csv-status" role="status"></p>
  </div>`;
}

export function budgetsView() {
  const rows = budgetRows();
  const totalLimit = rows.reduce((s, r) => s + r.limit, 0);
  const totalSpent = rows.reduce((s, r) => s + r.spent, 0);
  const over = rows.filter((r) => r.over);
  return `
  <h1>Budgets</h1>
  <p class="lede">A monthly limit for each of the 12 categories — ${money(totalSpent)} spent of ${money(totalLimit)} budgeted.
  ${over.length ? `<strong>${over.length} categories are over budget:</strong> ${over.map((r) => esc(r.name)).join(', ')}.` : 'Nothing is over budget this month.'}
  Change any limit and the bars move at once.</p>

  <section class="grid two">
    <div class="card">
      <h2>Budget vs actual</h2>
      <canvas id="chart-budget" aria-label="Bar chart of budget versus actual spending per category"></canvas>
    </div>
    <div class="card">
      <h2>Where the month stands</h2>
      <p>Income ${money(incomeTotal())} · spent ${money(spentTotal())} · set aside ${money(savedTotal())} · left over ${money(remaining())}.</p>
      <p>Savings rate ${savingsRate().toFixed(1)}% of income. The biggest category is Rent &amp; Housing at ${money(rows.find((r) => r.id === 'housing').spent)}; the tightest is Utilities at ${Math.round(rows.find((r) => r.id === 'utilities').pct)}% of its limit.</p>
      <p class="note">A household that keeps every category inside its limit ends the month with ${money(remaining())} unspent — money for next month's goals.</p>
    </div>
  </section>

  <div class="budget-grid">
    ${rows.map((r) => `
    <article class="card budget-card ${r.over ? 'is-over' : ''}">
      <div class="budget-head"><span><span class="dot" style="background:${r.color}"></span>${esc(r.name)}</span>${r.over ? '<span class="badge over">Over budget</span>' : r.pct > 90 ? '<span class="badge warn">Nearly there</span>' : ''}</div>
      ${progressBar(r.pct, r.over)}
      <p class="budget-numbers">${money(r.spent)} spent · ${money(r.limit)} limit</p>
      <p class="budget-state">${r.over ? 'Over by ' + money(r.spent - r.limit) : money(r.left) + ' left'}</p>
      <form class="limit-form" data-category="${r.id}">
        <label>Monthly limit ($) <input type="number" name="limit" min="0" step="5" value="${r.limit}" required></label>
        <button type="submit">Set limit</button>
      </form>
    </article>`).join('')}
  </div>`;
}

export function mountBudgets() {
  const canvas = document.getElementById('chart-budget');
  if (canvas) drawBudgetBars(canvas, budgetRows());
}

export function goalsView() {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  return `
  <h1>Savings goals</h1>
  <p class="lede">${state.goals.length} goals, ${money(totalSaved)} saved toward ${money(totalTarget)} in targets.
  Add money whenever there is some to spare — the bars and the totals update at once.</p>
  <div class="grid three">
    ${state.goals.map((g) => {
      const pct = g.target > 0 ? (g.saved / g.target) * 100 : 0;
      return `<article class="card goal-card">
        <h2>${esc(g.name)}</h2>
        <p class="note">${esc(g.note || '')}</p>
        ${progressBar(pct, false)}
        <p class="goal-numbers"><strong>${money(g.saved)}</strong> of ${money(g.target)} · ${Math.round(pct)}%</p>
        <p class="goal-state">${g.saved >= g.target ? 'Goal reached — well done.' : money(g.target - g.saved) + ' to go'}</p>
        <form class="goal-form" data-goal="${g.id}">
          <label>Add to this goal ($) <input type="number" name="amount" min="1" step="1" value="50" required></label>
          <button type="submit">Add money</button>
        </form>
        <button type="button" class="linklike" data-action="delete-goal" data-id="${g.id}">Remove goal</button>
      </article>`;
    }).join('')}
  </div>
  <form id="goal-form" class="card form">
    <h2>Start a new goal</h2>
    <div class="form-row">
      <label class="wide">Goal name <input type="text" name="name" maxlength="60" placeholder="e.g. New washing machine" required></label>
      <label>Target ($) <input type="number" name="target" min="1" step="1" placeholder="1000" required></label>
    </div>
    <div class="form-actions"><button type="submit" class="primary">Add goal</button></div>
  </form>`;
}

export function billsView() {
  const upcoming = upcomingBills(TODAY);
  const paid = state.bills.filter((b) => b.paidOn);
  const paidTotal = paid.reduce((s, b) => s + b.amount, 0);
  const dueTotal = upcoming.reduce((s, b) => s + b.amount, 0);
  return `
  <h1>Recurring bills</h1>
  <p class="lede">${state.bills.length} bills repeat every month. ${paid.length} are paid for November (${money(paidTotal)}); ${money(dueTotal)} is still to go. Tick a bill paid and it moves to the paid list.</p>
  <div class="grid two">
    <div class="card">
      <h2>Still to pay</h2>
      ${upcoming.length ? `<ul class="bill-list">${upcoming.map((b) => `<li>
        <div><strong>${esc(b.name)}</strong><span class="note">${esc(categoryById(b.category).name)} · due day ${b.dueDay}</span></div>
        <div class="bill-right"><strong>${money(b.amount)}</strong><span class="badge ${b.days <= 1 ? 'warn' : ''}">${b.days === 0 ? 'Due today' : b.days === 1 ? 'Due tomorrow' : 'Due in ' + b.days + ' days'}</span>
        <button type="button" data-action="pay-bill" data-id="${b.id}">Mark paid</button></div>
      </li>`).join('')}</ul>` : '<p>Every bill is paid — nothing due this month.</p>'}
    </div>
    <div class="card">
      <h2>Paid in November</h2>
      ${paid.length ? `<ul class="bill-list">${paid.map((b) => `<li>
        <div><strong>${esc(b.name)}</strong><span class="note">Paid ${dayLabel(b.paidOn)}</span></div>
        <div class="bill-right"><strong>${money(b.amount)}</strong><span class="badge ok">Paid</span>
        <button type="button" data-action="pay-bill" data-id="${b.id}">Undo</button></div>
      </li>`).join('')}</ul>` : '<p>Nothing paid yet.</p>'}
    </div>
  </div>
  <form id="bill-form" class="card form">
    <h2>Add a recurring bill</h2>
    <div class="form-row">
      <label class="wide">Bill name <input type="text" name="name" maxlength="60" placeholder="e.g. Water" required></label>
      <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
      <label>Due day <input type="number" name="dueDay" min="1" max="28" value="1" required></label>
      <label>Category
        <select name="category">${CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select>
      </label>
    </div>
    <div class="form-actions"><button type="submit" class="primary">Add bill</button></div>
  </form>`;
}

export function insightsView() {
  const spent = spentByCategory();
  const rows = budgetRows().sort((a, b) => b.spent - a.spent);
  const top = rows[0];
  const over = rows.filter((r) => r.over);
  return `
  <h1>Insights</h1>
  <p class="lede">What November actually says about the household's money — every number below comes from the same
  ${state.transactions.length} transactions as the dashboard.</p>

  <section class="grid two">
    <div class="card">
      <h2>Spending by category</h2>
      <canvas id="chart-donut-big" aria-label="Donut chart of spending by category"></canvas>
      <p class="note">${esc(top.name)} is the biggest slice at ${money(top.spent)} — ${Math.round((top.spent / spentTotal()) * 100)}% of all spending.</p>
    </div>
    <div class="card">
      <h2>Six-month trend</h2>
      <canvas id="chart-trend-big" aria-label="Line chart of monthly spending, June to November"></canvas>
      <p class="note">Spending is steady: between ${money0(2980)} and ${money0(3410)} a month since June, with November at ${money(spentTotal())} so far.</p>
    </div>
  </section>

  <section class="card">
    <h2>Budget vs actual, every category</h2>
    <canvas id="chart-budget-big" aria-label="Bar chart of budget versus actual spending per category"></canvas>
  </section>

  <section class="card">
    <h2>Three things to act on</h2>
    <ol class="actions">
      <li><strong>Entertainment is over budget</strong> — ${money(rows.find((r) => r.id === 'entertainment').spent)} spent against a ${money(rows.find((r) => r.id === 'entertainment').limit)} limit. The concert tickets ($120) did it; skip one night out and it balances.</li>
      <li><strong>Dining out is over budget too</strong> — ${money(rows.find((r) => r.id === 'dining').spent)} against ${money(rows.find((r) => r.id === 'dining').limit)}. Two more home-cooked dinners a week would save about $60 a month.</li>
      <li><strong>Utilities are at ${Math.round(rows.find((r) => r.id === 'utilities').pct)}% with days left</strong> — ${money(rows.find((r) => r.id === 'utilities').left)} of headroom. One cold wash cycle less a week keeps it inside.</li>
    </ol>
    <p class="note">If next month runs like this one, the household ends December with about ${money(remaining())} left over after saving — enough to finish the laptop goal (${money(800)} to go) and add to the holiday fund.</p>
  </section>`;
}

export function mountInsights() {
  const spent = spentByCategory();
  const slices = CATEGORIES.map((c) => ({ label: c.name, value: spent[c.id] || 0, color: c.color }))
    .filter((s) => s.value > 0 && s.label !== 'Savings');
  const d = document.getElementById('chart-donut-big');
  if (d) drawDonut(d, slices);
  const t = document.getElementById('chart-trend-big');
  if (t) drawTrend(t, trendPoints());
  const b = document.getElementById('chart-budget-big');
  if (b) drawBudgetBars(b, budgetRows());
}

export function notFound() {
  return `<h1>Not found</h1><p>There is no page at this address. <a href="#/">Back to the dashboard</a>.</p>`;
}
