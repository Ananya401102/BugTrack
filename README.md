# BugTrack – Bug Tracking and Issue Management System

## Project Overview
BugTrack is a MERN stack web application that helps users report, track, manage, and resolve software bugs through a centralized platform.

## Features
- User registration and login.
- JWT-based authentication and protected routes.
- Dashboard with bug statistics.
- Create, view, update, and delete bugs.
- Search bugs by title or description.
- Filter bugs by status and priority.
- Responsive user interface.
- Input validation and error handling.

## Technologies Used
- **Frontend:** React.js, Vite, Axios, React Router, CSS.
- **Backend:** Node.js, Express.js.
- **Database:** MongoDB Atlas, Mongoose.
- **Authentication:** JWT and bcryptjs.
- **Tools:** VS Code, Git, GitHub, Code0.

## Project Structure
```text
BugTrack/
├── client/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── api/
│       └── App.jsx
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
└── .gitignore
```

## Installation and Setup

**1. Clone the repository**
```bash
git clone https://github.com/Ananya401102/BugTrack.git
cd BugTrack
```

**2. Install backend dependencies**
```bash
cd server
npm install
```

Create `server/.env` with:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_secret
CLIENT_URL=http://localhost:5173
```

**3. Start the backend**
```bash
npm run dev
```

**4. Install and start frontend**

Open another terminal:
```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173`.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Current user |
| GET | `/api/bugs` | List bugs |
| POST | `/api/bugs` | Create bug |
| GET | `/api/bugs/:id` | Bug details |
| PUT | `/api/bugs/:id` | Update bug |
| DELETE | `/api/bugs/:id` | Delete bug |
| GET | `/api/bugs/stats` | Bug statistics |

All bug endpoints and `/api/auth/me` require authentication.

## Testing
- Registration and login tested.
- Protected routes and session persistence tested.
- Bug CRUD operations tested.
- Search and filters tested.
- ESLint and production build passed.

## AI-Assisted Development
Code0 was used during development for:
1. MERN project architecture and backend setup.
2. Authentication and JWT implementation.
3. Dashboard development and API integration.
4. Bug management, CRUD, search, and filters.

The generated code was independently reviewed, and functionality was verified through API tests, browser testing, ESLint, and production builds.

## Security and Limitations
- Passwords are hashed using bcryptjs.
- JWT protects authenticated routes.
- Keep database credentials and JWT secrets private.
- JWT is currently stored in local storage, which has an XSS exposure risk.
- Bug search is performed on the frontend.

## Screenshots

###Registration
![Registration](screenshots/Registration.png)

###Login
![Login](screenshots/Login.png)

###Dasboard
![Dashboard](screenshots/Dashboard.png)

###Bug Management
![Bug Management](screenshots/Bugs.png)
## GitHub Repository
[BugTrack – GitHub](https://github.com/Ananya401102/BugTrack)