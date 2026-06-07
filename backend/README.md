# 🦄 Unicorn Vista Realty — Backend Setup Guide

**Owner:** Vinit Singh | **Phone:** +91 93214 84558
**Area:** Vasai-Virar, Maharashtra

---

## 📁 Backend Folder Structure

```
backend/
├── server.js          ← Entry point
├── seed.js            ← Run once to create admin + sample data
├── .env.example       ← Copy to .env and fill values
├── .gitignore
├── package.json
├── config/
│   ├── db.js          ← MongoDB connection
│   └── cloudinary.js  ← Image upload config
├── models/
│   ├── User.js        ← Visitor / Agent / Admin schema
│   ├── Property.js    ← Property schema
│   └── Enquiry.js     ← Enquiry/Contact schema
├── routes/
│   ├── auth.js        ← Register, Login, Profile
│   ├── properties.js  ← CRUD + Search/Filter
│   ├── enquiries.js   ← Contact form submissions
│   └── admin.js       ← Admin management APIs
└── middleware/
    ├── auth.js        ← JWT protect + role authorize
    └── errorHandler.js← Global error handling
```

---

## 🚀 Step-by-Step Setup

### Step 1 — Install Node.js
Download from: https://nodejs.org (LTS version)

### Step 2 — Install dependencies
```bash
cd backend
npm install
```

### Step 3 — Setup MongoDB Atlas
1. Go to https://mongodb.com/cloud/atlas
2. Create free cluster (M0 — 500MB free)
3. Click **Connect** → **Drivers**
4. Copy the connection string
5. Replace `<password>` with your DB password

### Step 4 — Create .env file
```bash
cp .env.example .env
```
Then open `.env` and fill in:
- `MONGO_URI` — your MongoDB connection string
- `JWT_SECRET` — any long random string
- `CLOUDINARY_*` — from cloudinary.com dashboard

### Step 5 — Seed database (run once!)
```bash
node seed.js
```
This creates:
- 👑 Admin: vinit@unicornvistarealty.com / Admin@UVR2025
- 🏢 Agent: ramesh@unicornvistarealty.com / Agent@123
- 👤 Visitor: rahul@example.com / Visitor@123
- 5 sample properties

### Step 6 — Start server
```bash
# Development (auto-restart)
npm run dev

# Production
npm start
```

Server runs at: **http://localhost:5000**

---

## 📡 API Endpoints

### Auth
| Method | URL | Description |
|--------|-----|-------------|
| POST | /api/auth/register | Register visitor or agent |
| POST | /api/auth/login | Login (all roles) |
| GET  | /api/auth/me | Get profile (protected) |
| PUT  | /api/auth/profile | Update profile (protected) |

### Properties
| Method | URL | Description |
|--------|-----|-------------|
| GET  | /api/properties | Get all active properties (with filters) |
| GET  | /api/properties/featured | Get featured properties |
| GET  | /api/properties/:id | Get single property |
| POST | /api/properties | Add property (agent/admin) |
| PUT  | /api/properties/:id | Update property |
| DELETE | /api/properties/:id | Delete property |
| PATCH | /api/properties/:id/approve | Approve/reject (admin) |

### Enquiries
| Method | URL | Description |
|--------|-----|-------------|
| POST | /api/enquiries | Submit enquiry (public) |
| GET  | /api/enquiries | All enquiries (admin/agent) |
| GET  | /api/enquiries/my | My enquiries (visitor) |
| PATCH | /api/enquiries/:id/status | Update status |

### Admin
| Method | URL | Description |
|--------|-----|-------------|
| GET  | /api/admin/stats | Dashboard stats |
| GET  | /api/admin/users | All users |
| PATCH | /api/admin/users/:id/approve | Approve agent |
| DELETE | /api/admin/users/:id | Delete user |
| GET  | /api/admin/properties | All properties |

---

## 🔍 Property Filter Query Params

```
GET /api/properties?listingType=buy&locality=Vasai West&bhk=2&minPrice=2000000&maxPrice=5000000&sort=price-low&page=1&limit=12
```

---

## 🌐 Deployment

### Backend → Render.com (Free)
1. Push code to GitHub
2. Go to render.com → New Web Service
3. Connect GitHub repo
4. Build command: `npm install`
5. Start command: `npm start`
6. Add environment variables from .env

### Frontend → Netlify (Free)
1. Drag & drop frontend folder to netlify.com
2. Done!

---

*Built for Unicorn Vista Realty — Vasai-Virar | Vinit Singh +91 93214 84558*
