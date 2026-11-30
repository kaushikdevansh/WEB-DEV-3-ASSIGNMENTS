# Inventory and Data Management System

Node.js + Express + MongoDB (Mongoose) + dotenv.

## Setup
```
npm install
cp .env.example .env     # set MONGO_URI
npm run seed             # optional: 12 sample products
npm start
```

## Folder -> Rubric mapping
| Rubric criterion (marks) | Where |
|---|---|
| Schema design & validation (0.5) | `src/models/Product.js` |
| CRUD (0.75) | `src/controllers/productController.js` (create, getById, update, delete, adjustStock) |
| Filtering, sorting, pagination (0.5) | `getProducts` in the controller |
| Aggregation: low-stock + category summary (0.5) | `getLowStock`, `getCategorySummary` |
| API design & clean code (0.25) | `src/routes`, `src/middleware`, `server.js` |

## Endpoints
| Method | URL | Purpose |
|---|---|---|
| POST | /api/products | Create product |
| GET | /api/products | List (filter/sort/paginate) |
| GET | /api/products/:id | Single product |
| PUT | /api/products/:id | Update details |
| PATCH | /api/products/:id/stock | `{ "change": 10 }` restock, `{ "change": -3 }` sale |
| DELETE | /api/products/:id | Delete |
| GET | /api/products/low-stock | quantity <= reorderLevel |
| GET | /api/products/summary | Category-wise aggregation |

### Query params for GET /api/products
`category`, `supplier`, `search`, `minPrice`, `maxPrice`, `inStock=true|false`,
`sort=price,-quantity`, `page=1`, `limit=10`
