const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Connect DB
mongoose.connect('mongodb+srv://adityaupadhyay7777777_db_user:F0SDRmJr558A0M9a@cluster0.n2sxvxz.mongodb.net/?appName=Cluster0')
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.log(err));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/tasks', require('./routes/tasks'));

// Socket.io for Real-time
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  socket.on('joinProject', (projectId) => {
    socket.join(projectId);
    console.log(`User joined project room: ${projectId}`);
  });

  socket.on('taskUpdated', ({ projectId, task }) => {
    // Broadcast task update to project room
    io.to(projectId).emit('taskUpdated', task);
  });

  socket.on('taskCreated', ({ projectId, task }) => {
    io.to(projectId).emit('taskCreated', task);
  });

  socket.on('commentAdded', ({ projectId, comment, taskId }) => {
    io.to(projectId).emit('commentAdded', { comment, taskId });
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
