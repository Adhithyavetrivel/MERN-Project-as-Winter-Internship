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
/tasks/new	Create task	Admin or Manager
/tasks/:id/edit	Edit task	Signed in


API overview
All API routes use the /api prefix. Protected endpoints require the HttpOnly session cookie issued by login or registration.
Authentication — /api/auth
Method	Path	Access	Purpose
POST	/register	Public	Register and set the session cookie
POST	/login	Public	Authenticate and set the session cookie
POST	/logout	Public	Clear the session cookie
GET	/me	Signed in	Return the current account


POST /signup is also retained as a registration alias.
Tasks — /api/tasks
Method	Path	Access	Purpose
GET	/	Signed in	List tasks
GET	/:id	Signed in	Get one task
POST	/	Admin or Manager	Create a task; accepts task fields and an optional validated attachment
PUT	/:id	Signed in	Update a task
DELETE	/:id	Admin	Delete a task


Task status values are Pending, In Progress, In Review, and Completed; priority values are Low, Medium, and High. A task assignee must be an existing user.
Users — /api/users
Method	Path	Access	Purpose
GET	/	Admin	List users
GET	/:id	Admin	Get one user
POST	/	Admin	Create a user
PUT	/:id	Admin	Update a user
DELETE	/:id	Admin	Delete a non-admin user
POST	/me/profile-image	Signed in	Upload or replace the current user's profile image
DELETE	/me/profile-image	Signed in	Delete the current user's profile image


Other routes
- /api/employees provides admin-only legacy employee CRUD using in-memory data; records reset when the backend restarts.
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
## Cookie sessions and task summaries

Use `backend/.env.example` to configure the API. Keep the MongoDB URI, JWT
secret, and Gemini API key in the backend environment. The frontend needs only
`VITE_API_BASE_URL`. Requests from the React app include cookies. Set
`FRONTEND_ORIGIN` to the exact frontend origin without a trailing slash.
Sign in again after upgrading from bearer-token sessions.

Admins can list and manage user accounts. Managers can create tasks and
manage tasks they created or were assigned. Employees can view and change the
status of their assigned tasks. Existing `member` accounts have employee
permissions. Existing tasks without a creator remain accessible to the admin
and their assignee.

`POST /api/ai/summarize` takes a JSON object with a `description` string and
returns a `summary`. It requires a session and accepts five requests per minute
per user on each API instance. To enable it, set `GEMINI_API_KEY` and
`GEMINI_MODEL` to a Gemini model available to your account.

### Hosting configuration

Use the Render Blueprint at the repository root and set `MONGO_URI` to the
Atlas connection URI. Use `frontend` as the Vercel project root and set
`VITE_API_BASE_URL` to the HTTPS API URL ending in `/api`. Set Render's
`FRONTEND_ORIGIN` to the HTTPS Vercel origin. Production cookies are Secure.
For a Vercel origin and a Render origin on different sites, the browser must
permit cross-site cookies for login to persist. Frontend and backend custom
domains under the same site avoid that dependency and can use
`COOKIE_CROSS_SITE=false`.

After deployment, verify login and logout, check the cookie flags in browser
developer tools, and confirm that an unrelated origin receives a 403.

### Workspace APIs

The dashboard uses `/api/teams` and `/api/projects` for workspace management.
Teams have a leader and distinct members. Projects have one team and manager,
and their completion percentage uses the status of linked tasks. An employee
can post an update to a task they can access through `POST /api/tasks/:id/comments`.

The user and task listing endpoints support `search`, `page`, and `limit`.
Users support `role` and `active` filters. Tasks support `status` and
`priority` filters. Supplying pagination returns
`{ records, total, page, limit }`.

`GET /api/activities` returns recent updates visible to the authenticated user.
`GET /api/notifications` returns updates addressed to that user. The dashboard
also receives these updates through the cookie-authenticated Socket.IO connection.

### Testing

Run `npm ci` in `backend`, then `npm test`. The Jest suite starts an
isolated MongoDB instance with MongoDB Memory Server. The first run may
download a MongoDB binary. Cloudinary is mocked and the Gemini tests stub
the upstream HTTP call.

Import `backend/tests/workspace.postman_collection.json` for manual testing
against an isolated workspace. Provide the role credentials in a local Postman
environment and keep the cookie jar enabled.

### Dependency audit

The frontend audit and the backend production-only audit reported zero
vulnerabilities after the dependency fixes. The full backend audit still
reports moderate advisories rooted in the development-only `glob` and
`minimatch` dependency trees under Jest and Nodemon. The npm remediation
requires forced changes to those development tools. See the
[glob advisory](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) and
[minimatch advisory](https://github.com/advisories/GHSA-g3hv-75wg-m249).
