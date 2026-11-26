// Home Ledger — the household's state: load, save, edit, and every number
// the pages show. Data lives in localStorage under one key, so the budget
// survives a reload; "Reset demo data" restores the sample month.

import { CATEGORIES, SAMPLE_BILLS, SAMPLE_GOALS, SAMPLE_TRANSACTIONS, TREND_PAST } from './data.js';

const KEY = 'home-ledger-v1';

function freshState() {
  return {
    transactions: SAMPLE_TRANSACTIONS.map((t) => ({ ...t })),
    goals: SAMPLE_GOALS.map((g) => ({ ...g })),
    bills: SAMPLE_BILLS.map((b) => ({ ...b })),
    limits: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.limit])),
    nextId: 100,
  };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions)) return freshState();
    return {
      transactions: parsed.transactions,
      goals: Array.isArray(parsed.goals) ? parsed.goals : SAMPLE_GOALS.map((g) => ({ ...g })),
      bills: Array.isArray(parsed.bills) ? parsed.bills : SAMPLE_BILLS.map((b) => ({ ...b })),
      limits: { ...freshState().limits, ...(parsed.limits || {}) },
      nextId: typeof parsed.nextId === 'number' ? parsed.nextId : 100,
    };
  } catch {
    return freshState();
  }
}

export const state = load();

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // A full or blocked store must not break the page; the in-memory state
    // still works for the session.
  }
}

export function resetDemo() {
  const fresh = freshState();
  state.transactions = fresh.transactions;
  state.goals = fresh.goals;
  state.bills = fresh.bills;
  state.limits = fresh.limits;
  state.nextId = fresh.nextId;
  save();
}

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || { id, name: 'Other', color: '#8a8a8a' };
}

export function money(n) {
  const v = Number(n) || 0;
  return '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function money0(n) {
  const v = Number(n) || 0;
  return '$' + Math.round(v).toLocaleString('en-US');
}

export function dayLabel(iso) {
  const d = new Date(iso + 'T12:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// ---- computed figures -------------------------------------------------

export function incomeTotal() {
  return state.transactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
}

export function spentTotal() {
  // Everything out except the savings transfer, which is money set aside.
  return state.transactions
    .filter((t) => t.type === 'expense' && t.category !== 'savings')
    .reduce((s, t) => s + t.amount, 0);
}

export function savedTotal() {
  return state.transactions
    .filter((t) => t.type === 'expense' && t.category === 'savings')
    .reduce((s, t) => s + t.amount, 0);
}

export function remaining() {
  return incomeTotal() - spentTotal() - savedTotal();
}

export function savingsRate() {
  const income = incomeTotal();
  return income > 0 ? (savedTotal() / income) * 100 : 0;
}

export function spentByCategory() {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = 0;
  for (const t of state.transactions) {
    if (t.type === 'expense' && out[t.category] !== undefined) out[t.category] += t.amount;
  }
  return out;
}

export function budgetRows() {
  const spent = spentByCategory();
  return CATEGORIES.map((c) => {
    const limit = state.limits[c.id] ?? c.limit;
    const used = spent[c.id] || 0;
    return {
      ...c,
      limit,
      spent: used,
      left: limit - used,
      pct: limit > 0 ? (used / limit) * 100 : 0,
      over: used > limit,
    };
  });
}

export function overBudget() {
  return budgetRows().filter((r) => r.over);
}

export function upcomingBills(todayIso) {
  const today = new Date(todayIso + 'T12:00:00');
  return state.bills
    .filter((b) => !b.paidOn)
    .map((b) => {
      const due = new Date(`2026-11-${String(b.dueDay).padStart(2, '0')}T12:00:00`);
      const days = Math.round((due - today) / 86400000);
      return { ...b, days };
    })
    .sort((a, b) => a.days - b.days);
}

export function trendPoints() {
  return [...TREND_PAST, { label: 'Nov', spent: Math.round(spentTotal() * 100) / 100 }];
}

export function topCategories(n) {
  const spent = spentByCategory();
  return CATEGORIES.map((c) => ({ ...c, spent: spent[c.id] || 0 }))
    .filter((c) => c.spent > 0 && c.id !== 'savings')
    .sort((a, b) => b.spent - a.spent)
    .slice(0, n);
}

// ---- edits ------------------------------------------------------------

export function addTransaction({ date, type, category, note, amount }) {
  const id = 'u' + state.nextId++;
  state.transactions.push({ id, date, type, category, note: note.trim() || 'Untitled', amount: Math.abs(amount) });
  state.transactions.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  save();
  return id;
}

export function updateTransaction(id, patch) {
  const t = state.transactions.find((x) => x.id === id);
  if (!t) return false;
  Object.assign(t, patch);
  if (patch.amount !== undefined) t.amount = Math.abs(patch.amount);
  state.transactions.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  save();
  return true;
}

export function deleteTransaction(id) {
  const i = state.transactions.findIndex((x) => x.id === id);
  if (i === -1) return false;
  state.transactions.splice(i, 1);
  save();
  return true;
}

export function setLimit(categoryId, limit) {
  state.limits[categoryId] = Math.max(0, Math.round(limit));
  save();
}

export function addGoal({ name, target }) {
  const id = 'g' + state.nextId++;
  state.goals.push({ id, name: name.trim() || 'New goal', target: Math.max(1, target), saved: 0, note: '' });
  save();
  return id;
}

export function addToGoal(id, amount) {
  const g = state.goals.find((x) => x.id === id);
  if (!g) return false;
  g.saved = Math.max(0, Math.round((g.saved + amount) * 100) / 100);
  save();
  return true;
}

export function deleteGoal(id) {
  const i = state.goals.findIndex((x) => x.id === id);
  if (i === -1) return false;
  state.goals.splice(i, 1);
  save();
  return true;
}

export function toggleBillPaid(id, todayIso) {
  const b = state.bills.find((x) => x.id === id);
  if (!b) return false;
  b.paidOn = b.paidOn ? null : todayIso;
  save();
  return true;
}

export function addBill({ name, amount, dueDay, category }) {
  const id = 'b' + state.nextId++;
  state.bills.push({ id, name: name.trim() || 'New bill', amount: Math.abs(amount), dueDay, paidOn: null, category });
  save();
  return id;
}

// ---- CSV --------------------------------------------------------------

export function toCSV() {
  const rows = [['date', 'type', 'category', 'note', 'amount']];
  for (const t of [...state.transactions].sort((a, b) => (a.date < b.date ? -1 : 1))) {
    const note = '"' + String(t.note).replace(/"/g, '""') + '"';
    rows.push([t.date, t.type, t.category, note, t.amount.toFixed(2)].join(','));
  }
  return rows.join('\n') + '\n';
}

function parseCSVLine(line) {
  // Splits one CSV line on commas outside quotes; "" inside a quoted
  // field is one literal quote. toCSV always quotes the note, so this
  // has to understand quotes — a split(',') would mangle notes with commas.
  const fields = [];
  let cur = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"') {
        if (line[i + 1] === '"') { cur += '"'; i++; } else quoted = false;
      } else cur += ch;
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ',') {
      fields.push(cur);
      cur = '';
    } else cur += ch;
  }
  fields.push(cur);
  return fields;
}

export function fromCSV(text) {
  // Parses date,type,category,note,amount rows; returns how many were added.
  const lines = text.split(/\r?\n/).filter((l) => l.trim() !== '');
  if (lines.length < 2) return 0;
  let added = 0;
  for (const line of lines.slice(1)) {
    const fields = parseCSVLine(line);
    if (fields.length !== 5) continue;
    const [date, type, category, note, amount] = fields;
    const amt = parseFloat(amount);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '') || !['income', 'expense'].includes(type) || Number.isNaN(amt)) continue;
    const cat = CATEGORIES.some((c) => c.id === category) ? category : 'other';
    addTransaction({ date, type, category: cat, note: note || 'Imported', amount: amt });
    added++;
  }
  return added;
}
