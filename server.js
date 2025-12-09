require("dotenv").config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');   // FIXED
const connectDB = require('./server/config/db');  // NEW
const quizzesRouter = require('./server/routes/quizzes');
const scoresRouter = require('./server/routes/scores');
const authRouter = require('./server/routes/auth');
const requireAuth = require('./server/middlewares/auth');
const requireAdmin = require('./server/middlewares/admin');

const app = express();

// Middlewares
app.use(express.json());
app.use(morgan('dev'));

// CORS
const allowedOrigin = process.env.CORS_ORIGIN || '*';
app.use(cors({ origin: allowedOrigin }));

// Rate Limiting
const limiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 100
});
app.use(limiter);

// Database connection
connectDB(process.env.MONGO_URI);

// Routes
app.use('/api/quizzes', quizzesRouter);
app.use('/api/scores', scoresRouter);
app.use('/api/auth', authRouter);

// Serve static assets from /public
app.use(express.static(path.join(__dirname, 'public')));

// Admin dashboard landing page (protected)
app.get('/admin', requireAuth, requireAdmin, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin-dashboard.html'));
});

// Health check
app.get('/health', (req, res) => res.json({ ok: true }));

// Server start
const port = process.env.PORT || 5000;
app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
});
