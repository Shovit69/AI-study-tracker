AI Study Tracker

Simple local web app to track daily study hours.

Features
- Track daily study hours (add/update per date)
- Progress graph (last 14 days)
- Goal setting (daily goal in hours)
- Streak counter (consecutive days with >0 hours)
- Stores data in browser `localStorage`

Files
- `index.html` — UI
- `styles.css` — styles
- `app.js` — logic

Run
- Open `index.html` in your browser, or run a simple HTTP server:

```bash
# from project directory
python -m http.server 8000
# then open http://localhost:8000
```

Upgrade path
- Add AI suggestion service: send anonymized weak-area patterns to a back-end inference model and surface targeted study tips.
- Integrate CSV export/import and user accounts.

Notes
- Alt+click on a bar in the chart to delete that day's entry.