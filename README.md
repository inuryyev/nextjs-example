# Node E-Commerce (Next.js + MongoDB)

Full-stack e-commerce web application built with Next.js App Router, HeroUI, Tailwind CSS, and MongoDB.

The project includes:
- User storefront (`/products`, `/products/[id]`, `/cart`)
- Admin area (`/admin/dashboard`, `/admin/products`)
- Custom backend API with MongoDB (products, categories, cart, seed)



## Project Goals (Course Rubric Alignment)

This project was designed to satisfy the core term project requirements :
- Core e-commerce functionality
- Responsive UI
- Deployment
- Custom backend/API integration with MongoDB
- Clear documentation and deployment notes

## Features

### User Storefront
- Product listing page
- Search, category filter, and sorting
- Product details page
- Shopping cart
- Add/remove items
- Quantity updates
- Total price calculation

### Admin
- Admin dashboard (`/admin/dashboard`)
- Dynamic MongoDB product count card
- Product management (`/admin/products`)
- Create product
- Edit product
- Delete product
- Seed sample products from Fake Store API

### Backend / API
- Custom API routes built with Next.js route handlers
- MongoDB collections for products, categories, carts
- Seed endpoint for demo data import

## Tech Stack

- Next.js 15 (App Router)
- React 19
- TypeScript
- HeroUI
- Tailwind CSS
- MongoDB (local or Atlas)

## Route Map

### User Routes
- `/` -> redirects to `/products`
- `/products`
- `/products/[id]`
- `/cart`

### Admin Routes
- `/admin`
- `/admin/dashboard`
- `/admin/products`

### Legacy Redirects (Compatibility)
- `/dashboard` -> `/admin/dashboard`
- `/dashboard/products` -> `/admin/products`

## API Endpoints

- `GET /api/products`
- `POST /api/products`
- `GET /api/products/[id]`
- `PUT /api/products/[id]`
- `DELETE /api/products/[id]`
- `GET /api/categories`
- `POST /api/categories`
- `GET /api/cart?sessionId=...`
- `POST /api/cart`
- `PUT /api/cart`
- `DELETE /api/cart`
- `GET /api/seed`
- `POST /api/seed`

## Local Development Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create environment file

```bash
cp .env.example .env.local
```

Default local environment values:

```env
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB=csc600_ecommerce
```

### 3. Start MongoDB (local)

Make sure a local MongoDB server is running on:

`mongodb://localhost:27017`

### 4. Run the app

```bash
npm run dev
```

Open:
- `http://localhost:3000/`

### 5. Seed demo products

Use the admin UI:
- `/admin/products` -> `Seed MongoDB`

Or call:
- `POST /api/seed`

## MongoDB Atlas Setup (Production / Cloud)

This app can use MongoDB Atlas by changing `MONGODB_URI`.

### Required Atlas Steps
- Create a cluster
- Create a database user (`Database Access`)
- Whitelist your server IP (`Network Access`)
- Copy the `mongodb+srv://...` connection string

### Environment Variables (Atlas Example)

```env
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
MONGODB_DB=csc600_ecommerce
```

## Plesk VPS Deployment Notes (Node.js)

This project is deployed on a VPS with Plesk and runs as a Node.js app.

### Important Plesk Settings
- `Application Root`: project folder containing `package.json`
- `Document Root`: a subdirectory such as `httpdocs` (not project root, not `.next`)
- `Application Startup File`: `server.js`
- `Application Mode`: `production`

### Environment Variables in Plesk
Set in `Custom environment variables`:
- `MONGODB_URI`
- `MONGODB_DB`
- `NODE_ENV=production`

### Deployment Steps

```bash
npm install
npm run build
```

Then restart the Node.js app in Plesk.

## Production Startup (Plesk)

This repository includes:
- `server.js`

It starts the Next.js production server for Plesk Node.js hosting.

## Quality / Testing Checklist (Before Submission)

- `npm run build` completes successfully
- `/` redirects to `/products`
- `/products` loads products
- Search/filter/sort work
- Product details page opens
- Add to cart works
- Cart quantity updates work
- Cart total updates correctly
- `/admin/products` create/edit/delete works
- Seed button imports products when needed
- Deployed app is accessible from the live URL

## Known Limitations


- Cart is demo session-based (stored by generated local session ID)
- Some images use standard `<img>` tags instead of `next/image`
- Seed endpoint is intended for demo/admin use



## Project Structure (Key Folders)

- `app/` App Router pages and components
- `app/api/` backend API routes
- `lib/` MongoDB connection and shared backend helpers
- `public/` static assets

