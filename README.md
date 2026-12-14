# IncidentIQ – Incident Management & Postmortem Tracker

IncidentIQ is a MERN stack web application designed to help engineering teams record, track, investigate, and resolve production incidents. It provides a centralized platform for managing incident details, monitoring severity and status, maintaining investigation timelines, and tracking post-incident action items.

## Features

### Dashboard
- View total incidents and incident counts by status.
- Visualize incident severity distribution.
- View recent incidents.
- Monitor average incident resolution time.

### Incident Management
- Create, view, update, and delete incidents.
- Assign severity levels: P1, P2, P3, and P4.
- Track incident statuses: Open, Investigating, Resolved, and Closed.
- Record affected environments: Production, Staging, and Development.
- Assign incidents to team members.
- Search incidents and filter by severity and status.

### Incident Investigation
- Maintain a chronological incident timeline.
- Record investigation updates and responsible team members.
- Document root causes and resolutions.

### Action Item Tracking
- Create action items for incidents.
- Assign owners and priorities.
- Set due dates.
- Track action-item completion status.

### User Experience
- Responsive dashboard and navigation.
- Reusable UI components.
- Form validation and error handling.
- Loading, empty, and error states.
- Toast notifications and confirmation dialogs.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Routing | React Router |
| API Communication | Axios |
| Charts | Recharts |
| Icons | Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Testing | Jest, Supertest |
| AI Development Tool | Frigga CodeZero |

## Project Architecture

```text
IncidentIQ/
│
├── client/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── controllers/
│   │   │   └── incidentController.js
│   │   ├── middleware/
│   │   ├── models/
│   │   │   └── Incident.js
│   │   ├── routes/
│   │   │   └── incidentRoutes.js
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   │   └── incident.test.js
│   └── package.json
│
├── screenshots/
├── .gitignore
└── README.md
```

## Application Architecture

IncidentIQ follows a client-server architecture.

1. The React frontend provides the dashboard and incident management interface.
2. Axios sends HTTP requests to the Express REST API.
3. Express routes direct requests to the appropriate controller functions.
4. Controllers perform business logic and interact with MongoDB through Mongoose.
5. MongoDB stores incident information, investigation timelines, and action items.
6. The API returns responses to the frontend, which updates the interface.

## Database Model

The Incident model stores:

- Incident title and description
- Severity and status
- Assigned team member
- Environment
- Start and resolution dates
- Investigation timeline entries
- Root cause and resolution details
- Action items, including owner, priority, due date, and completion status

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or a MongoDB instance
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Indhu375/IncidentIQ.git
cd IncidentIQ
```

### 2. Set up the backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

Start the backend:

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

### 3. Set up the frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

The frontend runs at:

```text
http://localhost:5173
```

## API Endpoints

Base URL: `http://localhost:5000/api/incidents`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Retrieve incidents |
| GET | `/dashboard/stats` | Retrieve dashboard statistics |
| GET | `/:id` | Retrieve a specific incident |
| POST | `/` | Create an incident |
| PUT | `/:id` | Update an incident |
| DELETE | `/:id` | Delete an incident |
| POST | `/:id/timeline` | Add a timeline entry |
| POST | `/:id/action-items` | Add an action item |
| PUT | `/:id/action-items/:actionItemId` | Update an action item |

The incident listing endpoint supports search, severity filtering, and status filtering.

## Testing

The backend uses Jest and Supertest for API testing.

Run the tests:

```bash
cd server
npm test
```

The test suite contains 10 tests covering:

- Health endpoint
- Incident creation
- Incident retrieval
- Incident updates
- Incident deletion
- Invalid incident ID handling
- Timeline entry creation
- Action-item creation
- Action-item updates
- Dashboard statistics

**Verified result:** All 10 backend tests passed.

The frontend was also checked using ESLint and a production build.

## Screenshots

The following screenshots demonstrate the application's main workflows.

### Dashboard

![IncidentIQ Dashboard](screenshots/dashboard.png)

### Incident List

![Incident List](screenshots/incidents1.png)

![Incident List](screenshots/incidents2.png)

### Create Incident

![Create Incident](screenshots/create-incident.png)

### Searching

![Incident Details](screenshots/find1.png)

![Incident Details](screenshots/find2.png)

### Incident Timeline and Action Items

![Incident Timeline and Action Items](screenshots/timeline-action.png)


## AI-Assisted Development – CodeZero

Frigga CodeZero was used as an AI-assisted development tool during repository analysis and code review. Its suggestions were independently checked against the actual implementation.

### Activity 1 – Project Architecture Analysis
- Used CodeZero to inspect the IncidentIQ repository structure and understand the frontend, backend, and database architecture.
- Independently verified the source file locations and MongoDB connection configuration.

### Activity 2 – Backend Controller Review
- Used CodeZero to review backend controller functions and identify potential validation and error-handling improvements.
- Independently verified the findings against the Mongoose model.
- Corrected the action-item update validation allowlist to support the `completed` field.
- Ran the Jest/Supertest suite and verified that all 10 tests passed.

### Activity 3 – Frontend Code Review
- Used CodeZero to review frontend API integration, component structure, state handling, and error handling.
- Evaluated suggestions concerning pagination, error boundaries, and dashboard data-fetching optimization.
- Independently reviewed the relevant frontend implementation and distinguished future improvements from confirmed issues.

## Current Limitations

- Authentication and role-based access control are not implemented.
- Live updates using WebSockets or Server-Sent Events are not implemented.
- Incident listing does not currently include pagination.

## Future Enhancements

- User authentication and role-based permissions.
- Pagination for large incident collections.
- Real-time incident updates.
- Advanced analytics and reporting.
- Incident notification integration.

## Repository

GitHub: https://github.com/Indhu375/IncidentIQ

---

**IncidentIQ** – Making incident investigation and postmortem tracking more organized.