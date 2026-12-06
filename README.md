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
Every file has one job and starts with a comment that explains it.

```
frontend/
  index.html            loads all the files below (the ORDER of the files matters)
  css/                  one file per part of the site, one property per line
    01-variables.css    colors (change the look of the whole site here)
    02-base.css         plain tags: body, headings, links
    03-layout.css       container and grid columns
    04-header.css       top bar (logo, search, menu, cart button)
    05-buttons.css      buttons
    06-home.css         home page banner, perks, categories
    07-product-card.css product box
    08-shop.css         shop page filters
    09-product-detail.css  single product page
    10-widgets.css      quantity box and tabs
    11-cart.css         cart page
    12-common.css       empty message, toast, footer
    13-checkout-steps.css  1-2-3 progress bar
    14-forms-panels.css    white boxes and form fields
    15-confirmation.css    order placed page
    16-orders.css       my orders
    17-dashboard.css    customer dashboard
    18-admin.css        admin panel
  js/                   one file per page / part
    01-setup.js         React tools, api() helper, page router
    02-data.js          categories, products, delivery, money()
    03-shared-components.js  Stars, ProductCard, Pill
    04..11-page-*.js    store pages (home, categories, shop, product, cart, checkout, orders, dashboard)
    12..14-admin-*.js   admin login, admin layout, admin pages
    15-app.js           main component: cart, orders, header, footer, page switching
    16-start.js         loads products and starts the app
backend/
  server.js             starts the server and connects everything
  config.js             port, admin email/password, secret
  auth.js               admin login tokens
  helpers.js            small shared functions
  db.js                 JSON-file database (auto-created in backend/data/)
  routes/               auth.js, products.js, orders.js, settings.js
```

## Where do I change what?
| I want to change... | Open |
|---|---|
| a color | frontend/css/01-variables.css |
| the look of buttons | frontend/css/05-buttons.css |
| text on the home page | frontend/js/04-page-home.js |
| the product list shown before the server answers | frontend/js/02-data.js |
| the checkout form | frontend/js/09-page-checkout.js |
| admin screens | frontend/js/14-admin-pages.js |
| admin email / password / port | backend/config.js (or environment variables) |
| delivery price or payment methods (server rules) | backend/routes/orders.js |
| starting products in the database | backend/db.js |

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
