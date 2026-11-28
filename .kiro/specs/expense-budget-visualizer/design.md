# Design – Expense & Budget Visualizer

## Structure
```
index.html       # layout: header, balance card, form, chart, list
css/style.css    # single stylesheet, CSS variables for light/dark theme
js/script.js     # single script: state, storage, render, events
```

## Data model (Local Storage)
- `ebv_transactions`: `[{ id, name, amount, category, createdAt }]`
- `ebv_categories`: `["Food", "Transport", "Fun", ...custom]`
- `ebv_theme`: `"light" | "dark"`

## Flow
1. On load: read storage → render category options → apply theme → renderAll().
2. Any change (add/delete/add category/sort/theme) → update state → save → re-render the affected parts.
3. `renderAll()` = `renderTotal()` + `renderList()` + `renderChart()`.
4. Chart is created once and then updated with `chart.update()` for no lag.

## UI
- Mobile-first, max width 480px, card layout.
- Amounts formatted as Rupiah (`id-ID`).
- User text rendered with `textContent` to avoid HTML injection.
