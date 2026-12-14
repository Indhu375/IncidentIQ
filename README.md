# IncidentIQ – Incident Management & Postmortem Tracker

IncidentIQ is a MERN stack web application designed to help engineering teams record, track, and analyze production incidents. It provides a centralized platform to manage incident lifecycles, document root causes, maintain investigation timelines, and track corrective action items.

## Features

- **Incident Management:** Create, view, update, and delete incidents.
- **Dashboard Analytics:** View incident statistics, severity distribution, status distribution, and average resolution time.
- **Search and Filtering:** Search incidents and filter them by severity and status.
- **Incident Timeline:** Record investigation events and updates.
- **Root Cause Analysis:** Document the underlying cause and resolution of incidents.
- **Action Item Tracking:** Create and update corrective action items with owners, priorities, due dates, and completion status.
- **Responsive Interface:** Dark-themed dashboard with responsive navigation and reusable UI components.
- **Input Validation and Error Handling:** Handle invalid requests and provide appropriate API responses.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| API Communication | Axios, REST API |
| Charts | Recharts |
| Testing | Jest, Supertest |
| Development Tools | VS Code, Code0 |

## Project Structure

```text
IncidentIQ/
├── client/
│   └── src/
│       ├── api/
│       ├── components/
│       ├── constants/
│       ├── context/
│       ├── pages/
│       └── utils/
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

## Application Architecture

1. The React frontend provides the user interface for incident management.
2. Axios sends HTTP requests to the Express REST API.
3. Express routes direct requests to the appropriate controller functions.
4. Controllers perform operations using Mongoose models.
5. MongoDB stores incident records, timelines, and action items.
6. API responses are returned to the frontend and displayed in the application.

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or a local MongoDB instance
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Indhu375/IncidentIQ.git
cd IncidentIQ
```

### 2. Configure the backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` folder using `.env.example` as a reference.

Configure:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

### 3. Start the backend

```bash
npm run dev
```

The backend runs at:

`http://localhost:5000`

### 4. Configure and start the frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

The frontend runs at:

`http://localhost:5173`

## API Endpoints

Base URL: `http://localhost:5000/api/incidents`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Retrieve all incidents |
| POST | `/` | Create an incident |
| GET | `/:id` | Retrieve an incident by ID |
| PUT | `/:id` | Update an incident |
| DELETE | `/:id` | Delete an incident |
| POST | `/:id/timeline` | Add a timeline event |
| POST | `/:id/action-items` | Add an action item |
| PUT | `/:id/action-items/:actionItemId` | Update an action item |
| GET | `/dashboard/stats` | Retrieve dashboard statistics |

## Testing

Backend API tests are implemented using Jest and Supertest.

Run the test suite:

```bash
cd server
npm test
```

**Current verified result:** 10 backend API tests passing.

## AI-Assisted Development – Code0

Code0 was used as a development assistance tool during the project. Its suggestions were reviewed and independently verified before being accepted.

Development activities completed so far:

1. **Architecture Analysis:** Used Code0 to examine the frontend and backend project structure and understand the application data flow. Independently verified the actual database configuration path.
2. **Backend Controller Review:** Used Code0 to review incident controller logic and identify potential validation and error-handling improvements. Independently checked its suggestions, including verifying Mongoose subdocument lookup behavior, and corrected the action-item update validation.

Additional Code0 development activities will be documented here after they are completed and independently verified.

## Current Limitations

- The application uses request-based data fetching; it does not currently provide WebSocket-based live updates.
- User authentication and role-based access control are not currently implemented.

## Repository

[GitHub – IncidentIQ](https://github.com/Indhu375/IncidentIQ)

---

Developed as part of a MERN Stack Software Developer Intern assessment.