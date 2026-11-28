# Product Review Sentiment Dashboard: Frontend

React dashboard that turns customer reviews into sentiment insights: overall sentiment, per-product analysis, aspect-level breakdown, product comparison and downloadable reports.

**Related repository:** [Backend (Spring Boot + MySQL)](https://github.com/hargunbir002/sentiment-dashboard-backend). The backend must be running for this app to work.

## Features

- Registration and login (JWT)
- Dashboard with key figures and a rotating sentiment donut chart
- Charts: sentiment distribution, monthly trend, product-wise sentiment, rating vs sentiment
- Reviews page: debounced search, sentiment filters with live counts, cards/table view, sorting, pagination
- Product analysis and aspect-based analysis (battery, price, delivery, ...)
- Product comparison
- Bulk CSV upload with per-row error report
- PDF and CSV report export
- Add product and add review forms
- Three themes (Midnight, Daylight, Executive) and three live cursor styles, saved in the browser

## Tech stack

| Tool | Purpose |
|---|---|
| React + Vite | UI and fast dev server |
| Tailwind CSS v4 | Styling, theme colours through CSS variables |
| Recharts | Charts |
| Axios | API calls, JWT attached by an interceptor |
| Lucide React | Icons |

## Getting started

Requirements: Node.js (LTS) and the running backend.

```bash
git clone https://github.com/hargunbir002/sentiment-dashboard-frontend.git
cd sentiment-dashboard-frontend
npm install
npm run dev
```

Open http://localhost:5173.

The API address is set in `src/services/api.js` (`baseURL`, default `http://localhost:8080/api`). Change it if your backend runs elsewhere.

## Using the app

1. Start the backend first (see its README for the MySQL setup).
2. Create an account on the sign-in screen and log in.
3. Add products and reviews, or upload a CSV with the columns `product`, `review_text`, `rating`, `reviewer_name`.

## Project structure

```
src/
  components/   Dashboard, ReviewsTable, ProductAnalysis, CsvUpload, Reports, ...
  services/     api.js (Axios client), auth.js (token handling)
  App.jsx       Layout, navigation, theme and cursor state
  index.css     Theme variables and global styles
```

## Troubleshooting

- **"Could not reach the server":** the backend is not running, or the frontend started on a different port (for example 5174) than the one the backend allows through CORS. Close old `npm run dev` terminals and start it once.
- **Blank charts:** add some reviews first.

## Screenshots

## Screenshots

| Dashboard | Reviews |
|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Reviews](docs/screenshots/reviews.png) |

| Products |
|---|
| ![Products](docs/screenshots/products.png) |
