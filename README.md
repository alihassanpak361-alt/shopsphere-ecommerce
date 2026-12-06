# ShopSphere – Full stack (React frontend + Node.js/Express backend)

## Run
```
cd backend
npm install
npm start
```
Open http://localhost:3000 (Express serves the frontend too, so no CORS setup is needed).
Needs Node 18+ and internet (React is loaded from a CDN).

Admin: http://localhost:3000/#admin-login  ·  admin@shopsphere.com / admin123
Change these for real use with environment variables: ADMIN_EMAIL, ADMIN_PASSWORD, TOKEN_SECRET, PORT.

## Structure
- frontend/  index.html, css/style.css, js/app.js  (all 16 screens)
- backend/   server.js (API), db.js (JSON-file database, auto-created in backend/data/)

## API
| Method | Route | Who |
|---|---|---|
| POST | /api/auth/login | public (5 tries / 10 min) |
| GET | /api/products, /api/products/:id | public |
| POST / PUT / DELETE | /api/products, /api/products/:id | admin |
| POST | /api/orders | public (price and stock checked on the server) |
| GET | /api/my-orders | public (demo customer) |
| GET | /api/orders | admin |
| PATCH | /api/orders/:id/status | admin |
| GET / PUT | /api/settings | public / admin |

## Not done yet
Customer accounts (all customers share one demo account), real payments (card details never leave the browser; only the payment method name is sent), and a real database (db.js is the one file to replace).
