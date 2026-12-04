# TeamFlow

TeamFlow is a task management app with a React frontend and an Express/MongoDB API.

## Features

- Register and log in with email and password
- Create, view, update, and delete personal tasks
- Set task priority, status, and due date
- Search tasks and filter them by status
- Protect task routes with JWT authentication

## Project structure

```text
client/   React, Vite, and React Router frontend
server/   Express API, MongoDB models, and authentication
```

## Requirements

- Node.js and npm
- A MongoDB database (local MongoDB or MongoDB Atlas)

## Configure the backend

1. Copy `server/.env.example` to `server/.env`.
2. Set `MONGODB_URI` to your MongoDB connection string.
3. Set `JWT_SECRET` to a long, random secret. Keep this value private.
4. Install dependencies and start the API:

   ```sh
   cd server
   npm install
   npm run dev
   ```

The API listens on port `5000` by default. Its health endpoint is `http://localhost:5000/`.

## Run the frontend

In another terminal:

```sh
cd client
npm install
npm run dev
```

Open `http://localhost:5173`. The frontend sends API requests to `http://localhost:5000/api`.

## API overview

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Register an account |
| `POST` | `/api/auth/login` | Log in and receive a JWT |
| `GET` | `/api/tasks` | List the authenticated user's tasks |
| `POST` | `/api/tasks` | Create a task |
| `PUT` | `/api/tasks/:id` | Update a task |
| `DELETE` | `/api/tasks/:id` | Delete a task |

Task endpoints require the JWT in the `Authorization: Bearer <token>` header.

## Keep credentials private

Do not commit `server/.env`. The repository ignores environment files and includes `server/.env.example` as a template. Never put database credentials or JWT secrets in frontend code.
