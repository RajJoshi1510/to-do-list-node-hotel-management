async function loadTasks() {
    try {
        const response = await fetch('/tasks');
        const tasks = await response.json();
        const list = document.getElementById('taskList');
        list.innerHTML = '';

        tasks.forEach(task => {
            const li = document.createElement('li');
            if (task.completed) li.classList.add('completed');

            li.innerHTML = `
                <div class="task-content">
                    <span class="task-text">${task.text}</span>
                    <span class="task-category">${task.category}</span>
                </div>
                <div class="actions">
                    <button class="btn-icon edit-btn" onclick="toggleTask(${task.id}, ${!task.completed})" title="Mark as ${task.completed ? 'Pending' : 'Complete'}">
                        <i class="fas ${task.completed ? 'fa-undo' : 'fa-check'}"></i>
                    </button>
                    <button class="btn-icon edit-btn" onclick="editTask(${task.id}, '${task.text.replace(/'/g, "\\'")}')" title="Edit Task">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon delete-btn" onclick="deleteTask(${task.id})" title="Delete Task">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            list.appendChild(li);
        });
    } catch (error) {
        console.error('Error loading tasks:', error);
    }
}

async function addTask() {
    const input = document.getElementById('taskInput');
    const category = document.getElementById('taskCategory');
    
    if (!input.value.trim()) return;

    try {
        const response = await fetch('/tasks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                text: input.value,
                category: category.value 
            })
        });

        if (response.ok) {
            input.value = '';
            loadTasks();
        }
    } catch (error) {
        console.error('Error adding task:', error);
    }
}

async function editTask(id, currentText) {
    const newText = prompt('Update task description:', currentText);
    if (newText === null || newText.trim() === '' || newText === currentText) return;

    try {
        await fetch(`/tasks/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: newText.trim() })
        });
        loadTasks();
    } catch (error) {
        console.error('Error editing task:', error);
    }
}

async function toggleTask(id, completed) {
    try {
        await fetch(`/tasks/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ completed })
        });
        loadTasks();
    } catch (error) {
        console.error('Error toggling task:', error);
    }
}

async function deleteTask(id) {
    if (!confirm('Are you sure you want to delete this task?')) return;
    
    try {
        await fetch(`/tasks/${id}`, { method: 'DELETE' });
        loadTasks();
    } catch (error) {
        console.error('Error deleting task:', error);
    }
}

// Initial load
loadTasks();
