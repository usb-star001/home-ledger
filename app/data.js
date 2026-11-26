// Home Ledger — sample data for a lived-in household budget, November 2026.
// Every figure is fixed sample data so the first screen already shows a real
// month: 2 incomes, 29 expenses, 12 categories, 3 savings goals, 6 bills.

export const HOUSEHOLD = {
  name: 'The Alvarez household',
  month: 'November 2026',
  monthKey: '2026-11',
  members: ['Maya', 'Jordan'],
};

export const CATEGORIES = [
  { id: 'groceries', name: 'Groceries', color: '#4a7c59', limit: 650 },
  { id: 'housing', name: 'Rent & Housing', color: '#7a5c3e', limit: 1450 },
  { id: 'utilities', name: 'Utilities', color: '#4f7fa3', limit: 260 },
  { id: 'transport', name: 'Transport', color: '#8a6fb8', limit: 320 },
  { id: 'dining', name: 'Dining Out', color: '#c96f4a', limit: 220 },
  { id: 'entertainment', name: 'Entertainment', color: '#b98a1d', limit: 150 },
  { id: 'health', name: 'Health', color: '#5aa39a', limit: 180 },
  { id: 'education', name: 'Education', color: '#6b8cae', limit: 120 },
  { id: 'savings', name: 'Savings', color: '#3f7d4e', limit: 800 },
  { id: 'clothing', name: 'Clothing', color: '#b06a8b', limit: 100 },
  { id: 'home', name: 'Home & Garden', color: '#9a7b4f', limit: 140 },
  { id: 'other', name: 'Other', color: '#8a8a8a', limit: 90 },
];

// type: 'income' | 'expense'. Amounts are USD. Dates are November 2026.
export const SAMPLE_TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', type: 'income', category: 'other', note: 'Maya — salary', amount: 3400 },
  { id: 't02', date: '2026-11-01', type: 'income', category: 'other', note: 'Jordan — salary', amount: 2450 },
  { id: 't03', date: '2026-11-01', type: 'expense', category: 'housing', note: 'November rent', amount: 1450 },
  { id: 't04', date: '2026-11-01', type: 'expense', category: 'savings', note: 'Emergency fund transfer', amount: 800 },
  { id: 't05', date: '2026-11-02', type: 'expense', category: 'groceries', note: 'Whole Foods — weekly shop', amount: 148.2 },
  { id: 't06', date: '2026-11-02', type: 'expense', category: 'utilities', note: 'City Power — electricity', amount: 132.4 },
  { id: 't07', date: '2026-11-03', type: 'expense', category: 'transport', note: 'Metro monthly pass', amount: 96 },
  { id: 't08', date: '2026-11-03', type: 'expense', category: 'entertainment', note: 'Streaming — movies', amount: 15.49 },
  { id: 't09', date: '2026-11-04', type: 'expense', category: 'groceries', note: "Trader Joe's", amount: 86.75 },
  { id: 't10', date: '2026-11-05', type: 'expense', category: 'dining', note: 'Sushi night with friends', amount: 64.5 },
  { id: 't11', date: '2026-11-06', type: 'expense', category: 'health', note: 'Pharmacy — cold medicine', amount: 42.3 },
  { id: 't12', date: '2026-11-07', type: 'expense', category: 'transport', note: 'Petrol — Shell', amount: 38 },
  { id: 't13', date: '2026-11-08', type: 'expense', category: 'groceries', note: 'Farmers market', amount: 54.1 },
  { id: 't14', date: '2026-11-09', type: 'expense', category: 'education', note: 'School books — Leo', amount: 78 },
  { id: 't15', date: '2026-11-10', type: 'expense', category: 'utilities', note: 'Internet — fibre', amount: 69 },
  { id: 't16', date: '2026-11-11', type: 'expense', category: 'dining', note: 'Pizza night', amount: 32.8 },
  { id: 't17', date: '2026-11-12', type: 'expense', category: 'entertainment', note: 'Cinema — two tickets', amount: 41 },
  { id: 't18', date: '2026-11-13', type: 'expense', category: 'groceries', note: 'Whole Foods — weekly shop', amount: 121.45 },
  { id: 't19', date: '2026-11-14', type: 'expense', category: 'health', note: 'Yoga class', amount: 28 },
  { id: 't20', date: '2026-11-15', type: 'expense', category: 'utilities', note: 'Water bill', amount: 48.2 },
  { id: 't21', date: '2026-11-16', type: 'expense', category: 'transport', note: 'Train tickets — visit to mum', amount: 112 },
  { id: 't22', date: '2026-11-17', type: 'expense', category: 'dining', note: 'Thai takeaway', amount: 46.9 },
  { id: 't23', date: '2026-11-18', type: 'expense', category: 'clothing', note: "Kids' shoes", amount: 59.99 },
  { id: 't24', date: '2026-11-19', type: 'expense', category: 'home', note: 'Hardware store — shelves', amount: 73.5 },
  { id: 't25', date: '2026-11-20', type: 'expense', category: 'groceries', note: 'Coffee beans', amount: 24.6 },
  { id: 't26', date: '2026-11-21', type: 'expense', category: 'entertainment', note: 'Concert tickets', amount: 120 },
  { id: 't27', date: '2026-11-22', type: 'expense', category: 'health', note: 'Dentist check-up', amount: 95 },
  { id: 't28', date: '2026-11-23', type: 'expense', category: 'dining', note: 'Burger joint', amount: 38.4 },
  { id: 't29', date: '2026-11-24', type: 'expense', category: 'education', note: 'Bookshop — novels', amount: 27.5 },
  { id: 't30', date: '2026-11-25', type: 'expense', category: 'groceries', note: 'Whole Foods — weekly shop', amount: 97.3 },
  { id: 't31', date: '2026-11-25', type: 'expense', category: 'dining', note: 'Family dinner out', amount: 58 },
  { id: 't32', date: '2026-11-26', type: 'expense', category: 'transport', note: 'Rideshare home', amount: 18.75 },
];

// Savings goals: saved so far against a target.
export const SAMPLE_GOALS = [
  { id: 'g1', name: 'Emergency fund', target: 5000, saved: 3200, note: '6 months of essentials' },
  { id: 'g2', name: 'Summer holiday', target: 1800, saved: 950, note: 'Beach trip in July' },
  { id: 'g3', name: 'New laptop', target: 1200, saved: 400, note: 'Replace the 2019 one' },
];

// Recurring bills. paidOn is the date paid this month, or null when still open.
export const SAMPLE_BILLS = [
  { id: 'b1', name: 'Rent', amount: 1450, dueDay: 1, paidOn: '2026-11-01', category: 'housing' },
  { id: 'b2', name: 'Electricity — City Power', amount: 132.4, dueDay: 12, paidOn: '2026-11-02', category: 'utilities' },
  { id: 'b3', name: 'Internet — fibre', amount: 69, dueDay: 15, paidOn: '2026-11-10', category: 'utilities' },
  { id: 'b4', name: 'Water', amount: 48.2, dueDay: 20, paidOn: '2026-11-15', category: 'utilities' },
  { id: 'b5', name: 'Mobile — two lines', amount: 85, dueDay: 27, paidOn: null, category: 'utilities' },
  { id: 'b6', name: 'Gym membership', amount: 35, dueDay: 28, paidOn: null, category: 'health' },
];

// Actual total spending (all categories except savings transfers) for the
// five months before November, for the trend chart. November itself is
// computed live from the transactions, so the chart can never disagree
// with the dashboard.
export const TREND_PAST = [
  { label: 'Jun', spent: 2980 },
  { label: 'Jul', spent: 3410 },
  { label: 'Aug', spent: 3250 },
  { label: 'Sep', spent: 3180 },
  { label: 'Oct', spent: 3340 },
];
