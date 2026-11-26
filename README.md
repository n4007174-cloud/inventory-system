# Inventory Management System

A simple REST API to manage products and stock levels.

## Features
- Add, view and delete products
- Stock in/out transactions with history
- Low-stock alerts when quantity falls to the set limit

## Tech
Node.js, Express, MongoDB (Mongoose)

## Setup
1. Clone the repo and run `npm install`
2. Copy `.env.example` to `.env` and add your MongoDB connection string
3. Run `npm run dev`

## API
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/products | Add product |
| GET | /api/products | List products |
| DELETE | /api/products/:id | Delete product |
| POST | /api/products/:id/stock | Stock in/out (body: `{ "type": "IN" or "OUT", "quantity": 5 }`) |
| GET | /api/products/low-stock | List low-stock products |
| GET | /api/transactions | Stock history |
- Web dashboard with summary cards, search and low-stock badges

After `npm run dev`, open http://localhost:5055
