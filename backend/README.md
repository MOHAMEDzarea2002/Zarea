# Zarea API

Backend for the Zarea store: Node.js + Express 5 + MongoDB (Mongoose) + Cloudinary, JWT auth with Google sign-in.

## Endpoints

- `GET /api/products` — products (category, price and sort filters)
- `GET /api/categories`
- `POST /api/auth/*` — Google sign-in, session
- `GET|POST /api/orders`
- `GET /api/users`

## Environment variables

| Key | What it is |
| --- | --- |
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | signs the auth cookie |
| `JWT_EXPIRES_IN` | token lifetime, e.g. `7d` |
| `GOOGLE_CLIENT_ID` | Google OAuth client used by the storefront |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | image uploads |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | new-order notifications |
| `FRONTEND_URL` | comma-separated allowed origins for CORS |

## Run locally

```bash
npm install
node server.js
```

## Deploy

Runs on Vercel as a serverless function (`api/index.js`). The Express app is exported from `server.js` and does not call `app.listen` when `VERCEL` is set.
