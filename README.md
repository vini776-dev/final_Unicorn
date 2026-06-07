# 🦄 Unicorn Vista Realty — Full Project

**Owner:** Vinit Singh | **Phone:** +91 93214 84558
**Company:** Unicorn Vista Realty | **Area:** Vasai-Virar, Maharashtra

---

## 📁 Project Structure

```
unicorn-vista-realty/
├── frontend/                 ← Open index.html in browser
│   ├── index.html            ← Homepage
│   ├── css/style.css         ← Purple + Gold theme
│   ├── js/
│   │   ├── api.js            ← All API calls
│   │   └── main.js           ← UI interactions
│   ├── images/               ← Put logo.png here
│   └── pages/
│       ├── listings.html          ← Property listings
│       ├── property-detail.html   ← Property detail
│       ├── login.html             ← 3-role login
│       ├── signup.html            ← Visitor / Agent signup
│       ├── about.html             ← About page
│       ├── contact.html           ← Contact + enquiry form
│       ├── dashboard-visitor.html ← Visitor dashboard
│       ├── dashboard-agent.html   ← Agent dashboard
│       └── dashboard-admin.html   ← Admin dashboard
│
└── backend/                  ← Node.js + Express server
    ├── server.js             ← Entry point
    ├── seed.js               ← Create sample data (run once)
    ├── .env.example          ← Copy to .env
    ├── package.json
    ├── config/
    │   ├── db.js             ← MongoDB connection
    │   └── cloudinary.js     ← Image upload
    ├── models/
    │   ├── User.js           ← Visitor / Agent / Admin
    │   ├── Property.js       ← Property schema
    │   └── Enquiry.js        ← Contact enquiries
    ├── routes/
    │   ├── auth.js           ← Register, Login, Profile
    │   ├── properties.js     ← CRUD + Search + Filter
    │   ├── enquiries.js      ← Contact form submissions
    │   ├── admin.js          ← Admin management
    │   └── upload.js         ← Image upload (Cloudinary)
    └── middleware/
        ├── auth.js           ← JWT protect + role check
        └── errorHandler.js   ← Global error handling
```

---

## 🚀 Quick Start

### Step 1 — Frontend (instant, no setup needed)
Just open `frontend/index.html` in your browser. Done!

> Add your logo: Put `logo.png` in `frontend/images/` folder.

### Step 2 — Backend Setup

```bash
# Go to backend folder
cd backend

# Install packages
npm install

# Copy .env file
cp .env.example .env
```

### Step 3 — Fill .env file
Open `.env` and fill in:
- `MONGO_URI` — from MongoDB Atlas
- `JWT_SECRET` — any random long string
- `CLOUDINARY_*` — from cloudinary.com

### Step 4 — Seed database (ONCE only)
```bash
node seed.js
```
Creates: Admin, 1 Agent, 1 Visitor, 5 sample properties.

### Step 5 — Start server
```bash
npm run dev   # Development (auto-restart)
npm start     # Production
```
Server: **http://localhost:5000**

---

## 🔐 Login Credentials (after seed)

| Role    | Email                              | Password      |
|---------|------------------------------------|---------------|
| Admin   | vinit@unicornvistarealty.com       | Admin@UVR2025 |
| Agent   | ramesh@unicornvistarealty.com      | Agent@123     |
| Visitor | rahul@example.com                  | Visitor@123   |

---

## 📡 API Base URL
```
http://localhost:5000/api
```

### Key Endpoints
| Method | URL | Description |
|--------|-----|-------------|
| POST | /api/auth/register | Register |
| POST | /api/auth/login | Login |
| GET | /api/properties | Get all properties |
| GET | /api/properties?listingType=buy&locality=Vasai West | With filters |
| POST | /api/enquiries | Submit enquiry |
| GET | /api/admin/stats | Admin dashboard stats |

---

## 🌐 Deployment (Free)

### Frontend → Netlify
1. Go to netlify.com
2. Drag & drop the `frontend/` folder
3. Done! Live in 30 seconds.

### Backend → Render.com
1. Push backend to GitHub
2. New Web Service on render.com
3. Build: `npm install` | Start: `npm start`
4. Add your .env variables in Render dashboard

---

## 🎨 Tech Stack
- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas (free 500MB)
- **Images:** Cloudinary (free tier)
- **Auth:** JWT (JSON Web Tokens)
- **Deploy:** Netlify + Render (both free)

---

## 📞 Contact
**Vinit Singh** — Unicorn Vista Realty
📞 +91 93214 84558
📍 Vasai-Nalasopara East, Maharashtra

*Built with ❤️ for Vasai-Virar's real estate market*
