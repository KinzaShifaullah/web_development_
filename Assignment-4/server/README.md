# VELORA backend (Node.js, Express, PostgreSQL)
Name : KINZA
Reg.No: FA24-BCS-136
## Database expected
PostgreSQL 14 or newer. The server creates the `velora` database, its tables
(users, products, orders, order_items) and the 23 products on the first run.

## How to run
1. Install Node.js and PostgreSQL (remember the postgres password).
2. In this `server` folder, copy `.env.example` to `.env`.
3. In `.env`, set `DB_PASSWORD` and a long random `JWT_SECRET`.
4. Run `npm install`, then `npm start`.
5. Open http://localhost:3000

## API
| Method | Route | Success | Errors |
|---|---|---|---|
| GET | /api/products | 200 | 500 |
| GET | /api/products/:id | 200 | 400, 404 |
| POST | /api/auth/register `{name,email,password}` | 201 | 400, 409 |
| POST | /api/auth/login `{email,password}` | 200 | 400, 401 |
| POST | /api/orders `{items:[{id,quantity}],phone,address}` | 201 | 400, 401 |

`/api/orders` needs the header `Authorization: Bearer <token>`.
Passwords need 8+ characters with a small letter, capital letter, digit and symbol. They are hashed with bcrypt. Tokens (JWT) last 2 hours.
