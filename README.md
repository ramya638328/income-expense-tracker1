# MoneyMate — Income & Expense Tracker

A responsive beginner-friendly personal finance tracker built with HTML5, CSS3 and JavaScript.

## Features
- Dashboard showing total income, total expenses and available balance
- Add, edit and delete transactions
- Income and expense categories
- Search transactions and filter by transaction type
- Doughnut chart for income vs expenses
- Saves records in browser LocalStorage
- Responsive layout for desktop, tablet and mobile

## Run locally
1. Download or extract this project folder.
2. Open `index.html` in Chrome, Edge or Firefox.
3. Add a transaction using the form. Your entries are saved in that browser.

No server or database is required. The chart uses Chart.js from a CDN, so an internet connection is needed for the chart to load. The rest of the tracker works locally.

## GitHub upload
1. Create a new repository on GitHub, for example `income-expense-tracker`.
2. Extract this ZIP file.
3. Upload `index.html`, `style.css`, `script.js` and `README.md` to the repository root.
4. Commit the files.
5. To publish with GitHub Pages: open **Settings → Pages**, choose **Deploy from a branch**, select **main** and **/(root)**, then save.

## Project structure
```text
Income_Expense_Tracker/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Note
This is a front-end learning project. Data is stored only in the current browser using LocalStorage; it is not synced across devices.
