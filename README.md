# ScholarTrack — Full-stack Scholarship Application Tracking System

A responsive full-stack web app built with **Node.js, Express, HTML, CSS, and JavaScript**. It uses a local JSON data store so you can run it without configuring a database server.

## Features

### Student
- Register and sign in with a student account
- Browse scholarship opportunities and search listings
- Submit applications with course, year level, GPA/grade, and supporting files
- Upload up to 5 PDF/JPG/PNG files (5 MB each)
- Track application statuses: Pending, Under Review, Approved, Rejected
- Read administrator feedback

### Administrator
- Dedicated administrator login and dashboard
- View student/application counts and review queue
- Open submitted documents
- Update application status and leave feedback
- Add and remove scholarship listings

## Requirements
- Node.js 18 or newer
- npm

## Run locally
1. Open the extracted `ScholarTrack` folder in VS Code.
2. Open Terminal in that folder.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the website:
   ```bash
   npm start
   ```
5. Open **http://localhost:3000** in your browser.

For automatic restart while developing, run `npm run dev`.

## Demo accounts
| Role | Email | Password |
|---|---|---|
| Administrator | `admin@scholartrack.com` | `Admin@123` |
| Student | `student@example.com` | `Student@123` |

You can also register a new student account from the website.

## Data and uploads
- `data/store.json` stores users, scholarship listings, and applications.
- `uploads/` stores uploaded supporting documents.
- Both folders are created automatically when the server starts.
- Back up these folders before moving or resetting the project.

## Important before deployment
This is a local/demo-ready school project starter, not a production deployment. Before putting real student data online:
- Replace the default administrator password.
- Set a long random `SESSION_SECRET` environment variable.
- Use HTTPS and secure cookie settings.
- Replace the JSON file store with PostgreSQL/MySQL/SQLite and add database migrations/backups.
- Add CSRF protection, login rate limiting, audit logs, malware scanning for uploaded files, and stricter document access controls.
- Configure persistent file storage and a production session store.
- Review applicable privacy/data-protection requirements.

## Main project structure
```text
ScholarTrack/
├── data/                 # created automatically; JSON data
├── uploads/              # uploaded requirements
├── public/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── package.json
├── server.js
└── README.md
```
