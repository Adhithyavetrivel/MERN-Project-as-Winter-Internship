# PulseWorks AI – Secure Enterprise Workspace

**PulseWorks AI** is an AI-powered enterprise workspace platform designed to improve team collaboration, task management, productivity, and workplace security.

The project follows a MERN-based architecture with a React frontend and a Node.js/Express backend.

## 🚀 Project Overview

PulseWorks AI aims to provide a centralized digital workspace where teams can:

- Manage and track tasks.
- Collaborate with team members.
- Monitor workplace activities.
- Access productivity analytics.
- Use AI-powered assistance.
- Maintain a secure working environment.

## 🛠️ Tech Stack

### Frontend
- React.js
- JavaScript
- Tailwind CSS
- Axios
- React Router
- Lucide React
- Vite

### Backend
- Node.js
- Express.js
- CORS
- dotenv
- Nodemon

### Planned Technologies
- MongoDB
- Mongoose
- JWT Authentication
- Role-Based Access Control
- AI integration

## 📁 Project Structure

```text
pulsework-ai/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── BackendTest.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   └── TaskForm.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── server.js
│   ├── package.json
│   └── .env
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Adhithyavetrivel/MERN-Project-as-Winter-Internship
cd MERN-Project-as-Winter-Internship
```

### 2. Setup the Backend

```bash
cd backend
npm install
```

Copy `backend/.env.example` to `backend/.env` and fill in the environment values.
Create a MongoDB Atlas database user with read/write access to `pulseworksDB` and allow traffic from the backend host in Atlas Network Access. Set `MONGO_URI` to the Atlas connection string and set `JWT_SECRET` to a fresh random secret. Set `FRONTEND_ORIGIN` to the exact frontend origin. For profile images, set the three `CLOUDINARY_*` credentials with values from your Cloudinary account.

Start the backend:

```bash
node server.js
```

Alternatively, use Nodemon during development:

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

### 3. Setup the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend development URL:

```text
http://localhost:5173
```

## 🔗 Frontend and Backend Communication

The React frontend communicates with the Express backend using REST APIs and Axios.

### Frontend configuration

The Axios client defaults to `http://localhost:5000/api`. Copy `frontend/.env.example` to `frontend/.env` to override `VITE_API_BASE_URL`. Sign up and sign in to manage tasks and your profile image. User management requires an administrator. Grant that role to a registered account from the backend directory:

```bash
npm run promote-admin -- admin@example.com
```

### API verification

Import `postman/PulseWorks.postman_collection.json` and set `baseUrl`, `frontendOrigin`, and the test administrator credentials. Use an isolated database. Run the folders in order, including Cleanup. Run the Cloudinary folder with a valid PNG, valid replacement WEBP, unsupported TXT, and a PNG larger than 2 MB in the Postman working directory. Verify the public ID and URL in MongoDB and confirm the previous asset is removed from Cloudinary on replacement and deletion.

For browser CORS verification, open the React app at the configured origin and confirm its API requests succeed in DevTools. From an HTTP page on a different origin, confirm that an API fetch is blocked. Employee records use in-memory storage and reset when the API process restarts.

## 🧭 Application Routes

| Route | Page | Access |
|---|---|---|
| `/` | Home | Public |
| `/login` | Login | Public |
| `/signup` | Signup | Public |
| `/dashboard` | Dashboard | Protected |
| `/tasks/new` | Task Form | Protected |

## 🎨 UI Theme

PulseWorks AI uses a modern dark SaaS interface with warm accent colors.

| Color | Hex Code | Purpose |
|---|---|---|
| Orange | `#FF9808` | Primary accent |
| Beige | `#ECCEA8` | Secondary accent |
| Rose | `#A98585` | Supporting accent |
| Charcoal | `#494848` | UI elements |

## 📌 Planned Features

- User registration and authentication.
- Secure JWT-based login.
- Role-based access for administrators and employees.
- Task creation, assignment, and tracking.
- Workspace dashboard and analytics.
- File management.
- AI-powered task summaries.
- AI document question answering.
- Real-time activity feed.
- Notifications and team collaboration.
- Audit logs and security monitoring.

## 🔐 Security Considerations

Planned security implementations:

- Password hashing.
- JWT-based authentication.
- Role-based authorization.
- Environment variable management.
- API validation and error handling.
- Secure CORS configuration.
- Rate limiting.

## 📈 Development Progress

### Completed
- [x] React frontend initialized.
- [x] Home landing page developed.
- [x] Login and Signup interfaces developed.
- [x] React Router navigation configured.
- [x] Express backend initialized.
- [x] Basic REST API created.
- [x] Axios installed and configured.
- [x] React-to-Express API communication tested.
- [x] Frontend and backend separated into independent directories.

### Upcoming
- [ ] MongoDB integration.
- [ ] User registration API.
- [ ] User login API.
- [ ] JWT authentication.
- [ ] Role-based access control.
- [ ] Task management APIs.
- [ ] Dashboard data integration.
- [ ] AI-powered features.

---

## 👨‍💻 Development

PulseWorks AI is being developed as a full-stack enterprise workspace project.

**Project:** PulseWorks AI  
**Architecture:** MERN Stack  
**Status:** Active Development

*Building a smarter, more secure, and productive digital workspace.*