# Home Ledger — the household budget site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/usb-star001/home-ledger/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/usb-star001/home-ledger/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

A household budget site for the [make.fun "Make the best household budget site" bounty](https://make.fun/bounty/best-household-budget-site-20261126-1457). One family, one month, every dollar accounted for: income, spending, limits, goals and bills, all working in the browser with nothing uploaded anywhere.

## What it is

**12 categories · 32 sample transactions · 6 pages · 3 charts · 3 savings goals · 6 recurring bills · CSV import & export · saved in your browser.**

- **Dashboard** — income $5,850, spent $3,318.13, left over $1,731.87, savings rate 13.7%; over-budget alerts, spending donut, six-month trend, budgets to watch, bills coming up, recent spending.
- **Transactions** — search, filter by category and type, add, edit and delete; 32 sample transactions for November 2026 (2 incomes, 30 expenses).
- **Budgets** — a monthly limit for each of the 12 categories, with progress bars and over-budget warnings (Entertainment 118% and Dining Out 109% are over this month); edit any limit and the bars move at once. Budget-vs-actual chart included.
- **Savings goals** — 3 goals (Emergency fund $3,200 of $5,000, Summer holiday $950 of $1,800, New laptop $400 of $1,200); add money to any goal or start a new one.
- **Recurring bills** — 6 bills with due dates; 4 paid for November, 2 still to go (Mobile $85 due Nov 27, Gym $35 due Nov 28); mark any bill paid.
- **Insights** — spending by category, the six-month trend, budget vs actual for every category, and three things to act on, each with the exact figures behind it.
- **Your data stays yours** — everything is saved in the browser (localStorage); export it as CSV or import one back. No account, no network requests, no cookies.

## Run it

Open `app/index.html` in a desktop browser, or serve the folder and open it:

```
node serve.ts
# then open http://localhost:8080
```

No build step, no dependencies, no network requests — plain HTML, CSS and ES modules.

## How it is built

- `app/index.html` — the shell: header, navigation, footer.
- `app/data.js` — the sample household: 12 categories, 32 transactions, 3 goals, 6 bills, five months of trend.
- `app/store.js` — state: load/save, totals, budget math, edits, CSV import/export.
- `app/charts.js` — the three canvas charts: spending donut, budget bars, six-month trend.
- `app/views.js` — the six pages, built from the store.
- `app/main.js` — boot and hash routing (`#/`, `#/transactions`, `#/budgets`, `#/goals`, `#/bills`, `#/insights`).
- `app/style.css` — the whole design: warm paper-and-ink, one stylesheet, system fonts.
- `main.ts` — the hand-in: copies `app/` and `screenshots/` to the output and writes `dossier.json`.
- `serve.ts` — a small static server for playing locally.

## Screenshots

Captured from the running site at 1280×800 (and 390×844 for the phone view):

| Shot | Shows |
| --- | --- |
| `screenshots/1-dashboard.jpg` | Dashboard: totals, alerts, donut, trend, budgets, bills |
| `screenshots/2-budgets.jpg` | Budgets: budget-vs-actual chart and all 12 limits |
| `screenshots/3-insights.jpg` | Insights: charts and three things to act on |
| `screenshots/4-dashboard-phone.jpg` | Dashboard on a phone |

## License

MIT. See `LICENSE`.
