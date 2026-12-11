# TaskFlow — MERN Kanban & Sprint Tracker

An intermediate-level MERN stack project management application featuring JWT authentication, role-based board access, multi-column Kanban workflows, priority/tag filtering, and optimistic drag-and-drop position updates.

## Tech Stack
- **MongoDB & Mongoose**: `User`, `Board`, and `Task` schemas with compound indexes.
- **Express & Node.js**: Modular REST API, JWT auth middleware, input validation, centralized error handling.
- **React (Vite)**: Context-based authentication, Kanban board UI, task editor modal, and Axios API client.

## Setup
1. **Backend**:
   ```bash
   cd server
   cp .env.example .env
   npm install
   npm run dev
   ```
2. **Frontend**:
   ```bash
   cd client
   npm install
   npm run dev
   ```
