const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const Task = require('../models/Task');
const Comment = require('../models/Comment');

// Create task
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, status, project, assignee } = req.body;
    const task = new Task({
      title,
      description,
      status: status || 'Todo',
      project,
      assignee
    });
    await task.save();
    
    // Fetch with populated fields to send back
    const populatedTask = await Task.findById(task._id).populate('assignee', 'username');
    
    res.status(201).json(populatedTask);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Get tasks for a project
router.get('/project/:projectId', auth, async (req, res) => {
  try {
    const tasks = await Task.find({ project: req.params.projectId }).populate('assignee', 'username');
    res.json(tasks);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Update task status
router.put('/:id', auth, async (req, res) => {
  try {
    const { status, assignee } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    
    if (status) task.status = status;
    if (assignee !== undefined) task.assignee = assignee;
    
    await task.save();
    const updatedTask = await Task.findById(task._id).populate('assignee', 'username');
    res.json(updatedTask);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Delete task
router.delete('/:id', auth, async (req, res) => {
  try {
    await Task.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Task removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Comments routes
router.post('/:taskId/comments', auth, async (req, res) => {
  try {
    const { text } = req.body;
    const comment = new Comment({
      text,
      task: req.params.taskId,
      author: req.user.id
    });
    await comment.save();
    const populatedComment = await Comment.findById(comment._id).populate('author', 'username');
    res.status(201).json(populatedComment);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

router.get('/:taskId/comments', auth, async (req, res) => {
  try {
    const comments = await Comment.find({ task: req.params.taskId })
      .populate('author', 'username')
      .sort({ createdAt: 1 });
    res.json(comments);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
