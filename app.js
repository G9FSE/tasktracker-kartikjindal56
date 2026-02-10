#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const tasksFile = path.join(__dirname, 'tasks.json');

// Initialize tasks.json if it doesn't exist
function initializeTasks() {
  if (!fs.existsSync(tasksFile)) {
    fs.writeFileSync(tasksFile, JSON.stringify([], null, 2));
  }
}

// Read all tasks
function readTasks() {
  initializeTasks();
  const data = fs.readFileSync(tasksFile, 'utf-8');
  return JSON.parse(data);
}

// Write tasks to file
function writeTasks(tasks) {
  fs.writeFileSync(tasksFile, JSON.stringify(tasks, null, 2));
}

// Generate unique ID
function generateId() {
  return Math.max(0, ...readTasks().map(t => t.id || 0)) + 1;
}

// Add a new task
function addTask(title) {
  if (!title) {
    console.error('Error: Task title is required');
    process.exit(1);
  }
  
  const tasks = readTasks();
  const newTask = {
    id: generateId(),
    title,
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  tasks.push(newTask);
  writeTasks(tasks);
  console.log(`✓ Task added: "${title}" (ID: ${newTask.id})`);
}

// Update a task
function updateTask(id, newTitle) {
  if (!id || !newTitle) {
    console.error('Error: Task ID and new title are required');
    process.exit(1);
  }

  const tasks = readTasks();
  const task = tasks.find(t => t.id === parseInt(id));
  
  if (!task) {
    console.error(`Error: Task with ID ${id} not found`);
    process.exit(1);
  }

  task.title = newTitle;
  task.updatedAt = new Date().toISOString();
  writeTasks(tasks);
  console.log(`✓ Task updated: "${newTitle}" (ID: ${id})`);
}

// Delete a task
function deleteTask(id) {
  if (!id) {
    console.error('Error: Task ID is required');
    process.exit(1);
  }

  const tasks = readTasks();
  const index = tasks.findIndex(t => t.id === parseInt(id));
  
  if (index === -1) {
    console.error(`Error: Task with ID ${id} not found`);
    process.exit(1);
  }

  const deletedTask = tasks.splice(index, 1);
  writeTasks(tasks);
  console.log(`✓ Task deleted: "${deletedTask[0].title}" (ID: ${id})`);
}

// Mark task status
function markTask(id, status) {
  if (!id || !status) {
    console.error('Error: Task ID and status are required');
    process.exit(1);
  }

  const validStatuses = ['pending', 'inprogress', 'done'];
  if (!validStatuses.includes(status.toLowerCase())) {
    console.error(`Error: Invalid status. Must be one of: ${validStatuses.join(', ')}`);
    process.exit(1);
  }

  const tasks = readTasks();
  const task = tasks.find(t => t.id === parseInt(id));
  
  if (!task) {
    console.error(`Error: Task with ID ${id} not found`);
    process.exit(1);
  }

  const oldStatus = task.status;
  task.status = status.toLowerCase();
  task.updatedAt = new Date().toISOString();
  writeTasks(tasks);
  console.log(`✓ Task status updated: "${task.title}" (${oldStatus} → ${task.status})`);
}

// List tasks
function listTasks(filter = null) {
  const tasks = readTasks();
  
  let filteredTasks = tasks;
  if (filter) {
    filteredTasks = tasks.filter(t => t.status === filter.toLowerCase());
  }

  if (filteredTasks.length === 0) {
    console.log('No tasks found');
    return;
  }

  console.log('\n' + '='.repeat(80));
  console.log(
    'ID'.padEnd(5) + 
    'Title'.padEnd(40) + 
    'Status'.padEnd(15) + 
    'Created'
  );
  console.log('='.repeat(80));

  filteredTasks.forEach(task => {
    const createdDate = new Date(task.createdAt).toLocaleString('en-US', {
      year: '2-digit',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
    
    console.log(
      String(task.id).padEnd(5) +
      (task.title.length > 38 ? task.title.substring(0, 35) + '...' : task.title).padEnd(40) +
      task.status.padEnd(15) +
      createdDate
    );
  });
  console.log('='.repeat(80) + '\n');
}

// Display help
function showHelp() {
  console.log(`
Task Manager CLI - Usage Guide

Commands:
  add <title>              Add a new task
  update <id> <title>     Update an existing task
  delete <id>             Delete a task
  mark <id> <status>      Mark task status (pending, inprogress, done)
  list [filter]           List tasks (optional filter: done, pending, inprogress)
  help                    Show this help message

Examples:
  node app.js add "Buy groceries"
  node app.js update 1 "Buy groceries and cook"
  node app.js delete 1
  node app.js mark 1 inprogress
  node app.js mark 2 done
  node app.js list
  node app.js list done
  node app.js list pending
  node app.js list inprogress
  `);
}

// Parse and execute commands
function main() {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    showHelp();
    return;
  }

  const command = args[0].toLowerCase();

  switch (command) {
    case 'add':
      addTask(args.slice(1).join(' '));
      break;
    case 'update':
      updateTask(args[1], args.slice(2).join(' '));
      break;
    case 'delete':
      deleteTask(args[1]);
      break;
    case 'mark':
      markTask(args[1], args[2]);
      break;
    case 'list':
      listTasks(args[1] || null);
      break;
    case 'help':
    case '--help':
    case '-h':
      showHelp();
      break;
    default:
      console.error(`Error: Unknown command "${command}"`);
      console.log('Run "node app.js help" for usage information');
      process.exit(1);
  }
}

main();
