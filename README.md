# Project Management Tool

A full-featured Project Management tool built with Node.js, Express, and SQLite. Track projects, manage tasks, monitor timelines, and stay organized.

## Features

- ✅ Create and manage multiple projects
- ✅ Create tasks within projects
- ✅ Track task status (Pending, In Progress, Completed)
- ✅ Add notes to tasks
- ✅ Set start dates and due dates for tasks
- ✅ Complete tasks
- ✅ Visual timeline tracking for all tasks
- ✅ Filter tasks by status
- ✅ Beautiful, modern UI with responsive design

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start the server:
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

3. Open your browser and navigate to:
```
http://localhost:3000
```

## Usage

1. **Create a Project**: Click the "+ New Project" button and fill in the project details
2. **Select a Project**: Click on any project in the sidebar to view its tasks
3. **Create Tasks**: Click "+ New Task" to add tasks to the selected project
4. **Manage Tasks**: 
   - Edit tasks to update status, dates, or notes
   - Mark tasks as completed
   - Delete tasks when no longer needed
5. **Filter Tasks**: Use the filter buttons to view tasks by status
6. **Monitor Timeline**: View the timeline section to see how tasks are tracking against their due dates

## Technology Stack

- **Backend**: Node.js, Express.js
- **Database**: SQLite (better-sqlite3)
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Styling**: Modern CSS with gradients and animations

## Project Structure

```
.
├── server.js          # Express server and API routes
├── package.json       # Dependencies and scripts
├── public/           # Frontend files
│   ├── index.html    # Main HTML page
│   ├── styles.css    # Styling
│   └── app.js        # Frontend JavaScript
└── README.md         # This file
```

## API Endpoints

### Projects
- `GET /api/projects` - Get all projects
- `GET /api/projects/:id` - Get a specific project
- `POST /api/projects` - Create a new project
- `PUT /api/projects/:id` - Update a project
- `DELETE /api/projects/:id` - Delete a project

### Tasks
- `GET /api/projects/:projectId/tasks` - Get all tasks for a project
- `GET /api/tasks/:id` - Get a specific task
- `POST /api/projects/:projectId/tasks` - Create a new task
- `PUT /api/tasks/:id` - Update a task
- `DELETE /api/tasks/:id` - Delete a task

## Database Schema

The application uses SQLite with two main tables:

- **projects**: Stores project information
- **tasks**: Stores task information with foreign key to projects
