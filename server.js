const path = require('path');
const http = require('http');
const express = require('express');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const cookieParser = require('cookie-parser');
const { Server } = require('socket.io');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// MongoDB connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/laushs';
mongoose.connect(MONGO_URI).then(() => {
  console.log('MongoDB connected');
}).catch((err) => {
  console.error('Mongo connection error', err);
});

// Session
const SESSION_SECRET = process.env.SESSION_SECRET || 'supersecretlaushs';
app.use(cookieParser());
app.use(session({
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: MONGO_URI }),
  cookie: { maxAge: 1000 * 60 * 60 * 24 * 7 }
}));

// Body parsing
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Static
app.use('/public', express.static(path.join(__dirname, 'public')));

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Models
const User = require('./src/models/User');
const Message = require('./src/models/Message');

// Middleware to expose user
app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  next();
});

// Routes
const authRoutes = require('./src/routes/auth');
const uiRoutes = require('./src/routes/ui');
const chatRoutes = require('./src/routes/chat');

app.use('/', uiRoutes);
app.use('/auth', authRoutes);
app.use('/chat', chatRoutes);

// Socket.IO chat
io.on('connection', (socket) => {
  socket.on('joinRoom', (roomId) => {
    socket.join(roomId);
  });

  socket.on('message', async (payload) => {
    const { roomId, fromUserId, toUserId, content } = payload;
    try {
      const message = await Message.create({
        roomId,
        fromUser: fromUserId,
        toUser: toUserId,
        content
      });
      io.to(roomId).emit('message', {
        _id: message._id,
        roomId,
        fromUser: fromUserId,
        toUser: toUserId,
        content: message.content,
        createdAt: message.createdAt
      });
    } catch (e) {
      console.error('Socket message error', e);
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Laushs running on http://localhost:${PORT}`);
});

