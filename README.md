PulseWorks AI
PulseWorks AI is a full-stack workspace application for managing tasks and team members. The React dashboard displays live task and team data from an Express API backed by MongoDB. Authentication uses hashed passwords and JWTs, with administrator-only user management.

AI assistance, notifications, and a live activity feed are planned features; they are not implemented in the current application.
Features
- Account registration and login with bcrypt password hashing and JWT authentication.
- Protected dashboard and task routes.
- Task creation, listing, editing, and deletion, with title, description, assignee, priority, due date, status, and optional attachment.
- Dashboard metrics and task summaries by status and priority, calculated from API data.
- Team member listing and administrator-only user creation, editing, and deletion.
- Profile image upload and deletion through Cloudinary. Uploads are limited to JPG, JPEG, PNG, or WEBP images up to 2 MB.
- Validated task attachments: PDF, PNG, JPG/JPEG, DOCX, or XLSX, up to 10 MB.
- Helmet security headers, origin-restricted CORS, request validation, and centralized API error handling.
Tech stack
Area	Technologies
Frontend	React, Vite, Tailwind CSS, React Router, Axios, Recharts, React Hook Form, Zod, Lucide React
Backend	Node.js, Express, Mongoose, MongoDB Atlas, bcryptjs, JSON Web Token, Helmet, CORS, Multer, Cloudinary


Project structure
pulsework-ai/
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/       # Auth layout, protected route, upload controls
│       ├── pages/            # Home, login, signup, dashboard, task form
│       ├── schemas/          # Task form validation
│       ├── services/         # Axios API client
│       └── utils/            # Authentication helpers
└── backend/
    ├── config/               # MongoDB, CORS, Helmet, Cloudinary
    ├── controllers/          # Auth, tasks, users, uploads, employees
    ├── middleware/           # Authentication, validation, upload handling
    ├── model/                # Mongoose models
    ├── routes/               # Express API routes
    ├── scripts/              # Administrator setup
    └── server.js
Requirements
- Node.js and npm
- MongoDB Atlas or another MongoDB connection string
- Cloudinary credentials for profile image upload and deletion
Local setup
Clone the assigned repository, then open two terminals from the project root.
1. Configure and start the backend
cd backend
npm install
Create backend/.env with your local values:
PORT=5000
MONGO_URI=mongodb+srv://<database-user>:<database-password>@<cluster-host>/?retryWrites=true&w=majority
JWT_SECRET=<long-random-secret>
FRONTEND_ORIGIN=http://localhost:5173

# Needed for profile image uploads
CLOUDINARY_CLOUD_NAME=<cloud-name>
CLOUDINARY_API_KEY=<api-key>
CLOUDINARY_API_SECRET=<api-secret>
The database name is configured as pulseworksDB. In MongoDB Atlas, create a database user and allow connections from your development machine. URL-encode special characters in the database password before placing it in MONGO_URI. Keep .env private; it is excluded from Git.

Start the API:
npm run dev
The backend listens on http://localhost:5000 by default. It connects to MongoDB before starting to listen; if the connection fails, check the database URI and Atlas network access.
2. Configure and start the frontend
In a second terminal from the project root:
cd frontend
npm install
The Axios client defaults to http://localhost:5000/api. To change it, copy frontend/.env.example to frontend/.env.local and set:
VITE_API_BASE_URL=http://localhost:5000/api
Start Vite:
npm run dev
Open http://localhost:5173. If you use a different frontend origin, set FRONTEND_ORIGIN in backend/.env to that exact origin and restart the backend.
Application pages
Route	Page	Access
/	Home	Public
/signup	Create account	Public
/login	Sign in	Public
/dashboard	Workspace dashboard	Signed in
/tasks/new	Create task	Signed in
/tasks/:id/edit	Edit task	Signed in


API overview
All API routes use the /api prefix. Protected endpoints require Authorization: Bearer <token>.
Authentication — /api/auth
Method	Path	Access	Purpose
POST	/register	Public	Register and return a JWT session
POST	/login	Public	Authenticate and return a JWT session
GET	/me	Signed in	Return the current account


POST /signup is also retained as a registration alias.
Tasks — /api/tasks
Method	Path	Access	Purpose
GET	/	Signed in	List tasks
GET	/:id	Signed in	Get one task
POST	/	Signed in	Create a task; accepts task fields and an optional validated attachment
PUT	/:id	Signed in	Update a task
DELETE	/:id	Signed in	Delete a task


Task status values are Pending, In Progress, and Completed; priority values are Low, Medium, and High. A task assignee must be an existing user.
Users — /api/users
Method	Path	Access	Purpose
GET	/	Signed in	List users
GET	/:id	Signed in	Get one user
POST	/	Admin	Create a user
PUT	/:id	Admin	Update a user
DELETE	/:id	Admin	Delete a non-admin user
POST	/me/profile-image	Signed in	Upload or replace the current user's profile image
DELETE	/me/profile-image	Signed in	Delete the current user's profile image


Other routes
- /api/employees provides employee CRUD using in-memory data; records reset when the backend restarts.
- POST /api/upload accepts an authenticated, validated task attachment.
- GET /api/hello returns a simple API response for connectivity checks.
Administrator setup
Register an account first, then promote it from the backend directory:
npm run promote-admin -- admin@example.com
This command requires the backend environment variables and an existing account with that email address.
Useful scripts
Run these from their respective directories:
Directory	Command	Purpose
frontend	npm run dev	Start the Vite development server
frontend	npm run build	Build the frontend for production
frontend	npm run lint	Run ESLint
backend	npm run dev	Start the API with Nodemon
backend	npm start	Start the API with Node.js
backend	npm run promote-admin -- <email>	Promote a registered account to administrator


Security notes
- Never commit .env files, database credentials, JWT secrets, or Cloudinary secrets.
- Passwords are hashed before storage and omitted from user API responses.
- User and task endpoints validate input and MongoDB IDs; user updates accept only approved fields.
- CORS allows the configured frontend origin. Use the exact scheme, host, and port in FRONTEND_ORIGIN.
- Profile image uploads check file extensions, MIME types, and file contents before sending images to Cloudinary.
Planned work
- AI task summaries and AI document assistance.
- Projects beyond the current task management flows.
- Notifications and real-time activity feeds.
- Analytics and audit logs.s