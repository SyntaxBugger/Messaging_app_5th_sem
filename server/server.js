const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const authRoutes = require('./routes/auth');
const User = require('./models/User');
const setupSocketIO = require('./socket');

const app = express();
const httpServer = http.createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: true,
    credentials: true
  }
});

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/pingspace';

// Middleware
app.use(cors({
  origin: true,
  credentials: true
}));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);

// Root health check endpoint
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    service: 'PingSpace API',
    version: '1.1.0',
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    socketio: 'enabled'
  });
});

// Setup Socket.IO matchmaking & real-time messaging
setupSocketIO(io);

// Seed demo accounts for evaluation / presentation
const seedDemoAccounts = async () => {
  try {
    const alexExists = await User.findOne({ email: 'alex@example.com' });
    if (!alexExists) {
      await User.create({
        username: 'alex_rivers',
        email: 'alex@example.com',
        password: 'password123',
        displayName: 'Alex Rivers',
        interests: ['Gaming', 'Technology', 'Music', 'Anime'],
        avatarInitials: 'AR',
        avatarColor: '#7566F5'
      });
      console.log('[Seed] Pre-seeded demo account: alex@example.com');
    }

    const sarahExists = await User.findOne({ email: 'sarah@example.com' });
    if (!sarahExists) {
      await User.create({
        username: 'sarah_m',
        email: 'sarah@example.com',
        password: 'pingspace2026',
        displayName: 'Sarah Miller',
        interests: ['Movies', 'Books', 'Music', 'Art'],
        avatarInitials: 'SM',
        avatarColor: '#10B981'
      });
      console.log('[Seed] Pre-seeded demo account: sarah@example.com');
    }
  } catch (err) {
    console.debug('[Seed] Demo accounts check notice:', err.message);
  }
};

// Connect to MongoDB
mongoose
  .connect(MONGO_URI)
  .then(async () => {
    console.log(`[MongoDB] Connected successfully to ${MONGO_URI}`);
    await seedDemoAccounts();
  })
  .catch((err) => {
    console.warn(`[MongoDB] Connection warning: ${err.message}`);
    console.warn(`[MongoDB] Ensure MongoDB is running locally or MONGO_URI is set in .env`);
  });

// Start HTTP + Socket.IO Server
httpServer.listen(PORT, () => {
  console.log(`[PingSpace Server] Running on http://localhost:${PORT} (HTTP + Socket.IO)`);
});

module.exports = { app, httpServer, io };
