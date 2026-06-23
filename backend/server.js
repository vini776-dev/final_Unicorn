const express = require('express');
const dotenv  = require('dotenv');
const cors    = require('cors');
const path    = require('path');
const connectDB       = require('./config/db');
const { errorHandler, notFound } = require('./middleware/errorHandler');

// ── Load env vars ──
dotenv.config();

// ── Connect to MongoDB ──
connectDB();

const app = express();

// ── Middleware ──
app.use(cors({
  origin: [
    process.env.FRONTEND_URL || 'http://localhost:3000',
    'http://127.0.0.1:5500',  // Live Server (VS Code)
    'http://localhost:5500',
  ],
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ── Health check ──
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: '✅ Unicorn Vista Realty API is running!',
    version: '1.0.0',
    company: 'Unicorn Vista Realty — Vasai-Virar',
    owner: 'Vinit Singh',
    contact: '+91 93214 84558',
  });
});

// ── Routes ──
app.use('/api/auth',       require('./routes/auth'));
app.use('/api/properties', require('./routes/properties'));
app.use('/api/enquiries',  require('./routes/enquiries'));
app.use('/api/admin',      require('./routes/admin'));
app.use('/api/upload',     require('./routes/upload'));
app.use('/api/settings',   require('./routes/settings'));

// ── Serve Frontend Statically ──
app.use(express.static(path.join(__dirname, '../frontend')));

// For any other route, send the index.html (useful if we had client-side routing, but harmless here)
app.get('*', (req, res, next) => {
  if (req.originalUrl.startsWith('/api')) {
    return next(); // let the 404 handler catch API routes
  }
  res.sendFile(path.join(__dirname, '../frontend', 'index.html'));
});

// ── 404 + Error Handler ──
app.use(notFound);
app.use(errorHandler);

// ── Start Server ──
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log('');
  console.log('🦄 ════════════════════════════════════════');
  console.log('   UNICORN VISTA REALTY — Backend Server');
  console.log('🦄 ════════════════════════════════════════');
  console.log(`✅  Server running on: http://localhost:${PORT}`);
  console.log(`📡  API Base URL:      http://localhost:${PORT}/api`);
  console.log(`🏠  Health Check:      http://localhost:${PORT}/api/health`);
  console.log(`🌍  Environment:       ${process.env.NODE_ENV || 'development'}`);
  console.log('🦄 ════════════════════════════════════════');
  console.log('');
});
