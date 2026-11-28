# Requirements – Expense & Budget Visualizer

## Introduction
A mobile-friendly web app that helps users track daily spending: total balance, transaction history, and a pie chart of spending by category.

## Requirement 1: Input Form
**User story:** As a user, I want to add a transaction so I can track my spending.
- WHEN the user submits the form with Item Name, Amount, and Category THEN the system SHALL add the transaction to the list.
- IF any field is empty THEN the system SHALL show a validation message and SHALL NOT add the transaction.
- IF the amount is not greater than 0 THEN the system SHALL reject it.

## Requirement 2: Transaction List
**User story:** As a user, I want to see and manage all my transactions.
- The system SHALL show a scrollable list with name, amount, and category.
- WHEN the user clicks delete THEN the system SHALL remove that transaction.

## Requirement 3: Total Balance
- The system SHALL display the total at the top.
- WHEN a transaction is added or deleted THEN the total SHALL update automatically.

## Requirement 4: Visual Chart
- The system SHALL display a pie chart of spending per category (Chart.js).
- WHEN transactions change THEN the chart SHALL update automatically.

## Requirement 5: Persistence
- The system SHALL save transactions, categories, and theme in Local Storage and restore them on reload.

## Optional Challenges (3 chosen)
- **Custom categories:** user can add new categories (no empty / duplicate names).
- **Sort transactions:** by newest, oldest, amount (high/low), or category.
- **Dark/light mode toggle:** preference saved in Local Storage.
