# CampusFind – Campus Lost and Found Portal

## Project Overview

CampusFind is a web-based Campus Lost and Found Portal that helps students report lost and found items within the campus. It provides a centralized platform where students can search for items and administrators can manage item reports.

## Features

- Student registration and login
- Secure authentication using JWT
- Report lost and found items
- View and search reported items
- Filter items by type and category
- Admin dashboard
- Admin item management
- View registered students
- Update item status and delete reports

## Technologies Used

**Frontend**
- HTML5
- CSS3
- JavaScript

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcryptjs

## Folder Structure

```text
CampusFind/
├── backend/
│   ├── admin/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   ├── package.json
│   ├── package-lock.json
│   └── .env.example
├── frontend/
│   ├── index.html
│   ├── admin.html
│   ├── login.html
│   ├── register.html
│   ├── *.css
│   └── *.js
└── .gitignore
```

## Installation and Setup (Windows PowerShell)

### 1. Clone the repository

```powershell
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Open the project folder

Open the CampusFind folder in VS Code.

### 3. Install dependencies

Open the terminal and run:

```powershell
cd backend
npm install
```

### 4. Configure environment variables

Create a new `.env` file inside the backend folder using `.env.example` as a template.

Add your own MongoDB connection URI and a new JWT secret.

**Never upload your `.env` file or share your secret credentials.**

### 5. Start the server

```powershell
npm start
```

### 6. Open the application

Open the following URL in your browser:

http://localhost:3000

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a student |
| POST | `/api/auth/login` | Login |
| GET | `/api/items/all` | View all items |
| POST | `/api/items/report` | Report an item |
| GET | `/api/admin/stats` | View admin statistics |
| GET | `/api/admin/items` | Manage item reports |
| PATCH | `/api/admin/items/:id` | Update item status |
| DELETE | `/api/admin/items/:id` | Delete an item |
| GET | `/api/admin/students` | View registered students |

## Admin Utility Scripts

Run these commands from the backend folder when required:

```powershell
npm run create-admin
npm run reset-admin-password
```

## Important Notes

- The `frontend` folder contains the static website files.
- Express serves the frontend from the sibling `frontend` folder.
- API endpoints are organized under `/api/auth`, `/api/items`, and `/api/admin`.
- The middleware filename is `authMiddleware.js` to match imports on case-sensitive systems.
- `.env` and `node_modules` are intentionally excluded from GitHub.

## Author

CampusFind – Campus Lost and Found Portal

Developed as a Web Technology and Internet Programming project.