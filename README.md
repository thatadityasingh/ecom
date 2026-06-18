# ShopSphere

ShopSphere is a complete e-commerce application built with HTML, CSS, vanilla JavaScript, Express.js, MongoDB, and Mongoose. It includes product browsing, search, filtering, cart, checkout, JWT authentication, user dashboards, reviews, wishlist, and an admin dashboard.

## Tech Stack

- Frontend: HTML5, CSS3, vanilla JavaScript, Fetch API
- Backend: Node.js, Express.js
- Database: MongoDB Atlas with Mongoose
- Security: bcrypt, JWT, secure cookies, Helmet, rate limiting, validation

## Quick Start

```bash
npm install
cp .env.example .env
npm run seed
npm run dev
```

Open [http://localhost:5000](http://localhost:5000).

## Environment

Create `.env` from `.env.example` and set:

- `MONGODB_URI`: MongoDB Atlas connection string
- `JWT_SECRET`: long random signing secret
- `CLIENT_ORIGIN`: deployed frontend origin
- `COOKIE_SECURE`: `true` in production HTTPS

## Demo Accounts After Seeding

- Admin: `admin@shopsphere.dev` / `Admin@12345`
- User: `user@shopsphere.dev` / `User@12345`

## Main Scripts

- `npm run dev`: start Express with nodemon
- `npm start`: production server
- `npm run seed`: seed users, products, and reviews
- `npm test`: static smoke checks for required files and scripts

## Deployment

### Render

1. Create a Web Service from this repository.
2. Build command: `npm install`
3. Start command: `npm start`
4. Add environment variables from `.env.example`.
5. Set `NODE_ENV=production` and `COOKIE_SECURE=true`.

### Vercel

This project is optimized for a single Express deployment. For Vercel, deploy as a Node serverless app only after adapting `backend/server.js` to export the Express app. Render is the recommended target for the current structure.

## API Summary

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/profile`
- `GET /api/products`
- `GET /api/products/:id`
- `POST /api/products`
- `PUT /api/products/:id`
- `DELETE /api/products/:id`
- `POST /api/cart/add`
- `GET /api/cart`
- `PUT /api/cart/update`
- `DELETE /api/cart/remove`
- `POST /api/orders`
- `GET /api/orders`
- `GET /api/orders/:id`
- `PUT /api/orders/status`
- `POST /api/reviews`
- `GET /api/reviews/:productId`
- `PUT /api/reviews/:id`
- `DELETE /api/reviews/:id`

## Production Notes

- Use MongoDB Atlas IP allow-listing and strong database credentials.
- Keep `.env` out of git.
- Serve only over HTTPS in production.
- Rotate `JWT_SECRET` if exposed.
- Use object storage for uploaded product/review images at scale.
