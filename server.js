const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = 5000;
const dataPath = path.join(__dirname, 'data', 'tasks.json');

// Middleware
app.use(express.json());
app.use('/public', express.static(path.join(__dirname, 'public')));

// Helper functions to read/write data
const readTasks = () => {
    try {
        const data = fs.readFileSync(dataPath, 'utf-8');
        return JSON.parse(data || '[]');
    } catch (error) {
        return [];
    }
};

const writeTasks = (tasks) => {
    fs.writeFileSync(dataPath, JSON.stringify(tasks, null, 2));
};

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

// Get all tasks
app.get('/tasks', (req, res) => {
    const tasks = readTasks();
    res.json(tasks);
});

// Add new task
app.post('/tasks', (req, res) => {
    const tasks = readTasks();
    const newTask = {
        id: Date.now(),
        text: req.body.text,
        category: req.body.category || 'General',
        completed: false
    };
    tasks.push(newTask);
    writeTasks(tasks);
    res.status(201).json(newTask);
});

// Update task
app.put('/tasks/:id', (req, res) => {
    const tasks = readTasks();
    const taskId = parseInt(req.params.id);
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    
    if (taskIndex !== -1) {
        tasks[taskIndex] = { ...tasks[taskIndex], ...req.body };
        writeTasks(tasks);
        res.json(tasks[taskIndex]);
    } else {
        res.status(404).json({ message: 'Task not found' });
    }
});

// Delete task
app.delete('/tasks/:id', (req, res) => {
    let tasks = readTasks();
    const taskId = parseInt(req.params.id);
    tasks = tasks.filter(t => t.id !== taskId);
    writeTasks(tasks);
    res.status(200).send();
});

app.listen(PORT, () => {
    console.log(`Hotel Management Server running at http://localhost:${PORT}`);
});
