# Campus360 — Smart Campus Service Management Portal

One portal to **raise, track, resolve and analyse** every campus service request, plus facility booking, notices & events, and lost & found.
MERN stack · MCA, SGT University · Jatin (261347052)

---

## Quick start (no database install needed)

Requires **Node.js 20+**.

```powershell
cd server
npm install
npm run dev
```

In a second terminal:

```powershell
cd client
npm install
npm run dev
```

Open **http://localhost:5173**.

When `MONGO_URI` is empty, the API starts a temporary **in-memory MongoDB** and fills it with demo data. That data resets every time the server restarts. To keep data, put a MongoDB Atlas connection string in `server/.env` (copy `server/.env.example`).

### Demo accounts

All demo accounts use the password `password123`. The login page has one-click buttons for the first four.

| Role | Name | Email |
|---|---|---|
| Student | Jatin | student@campus360.edu |
| Faculty | Faculty Demo | faculty@campus360.edu |
| Service team (Maintenance) | Ravi Kumar | maintenance@campus360.edu |
| Service team (IT) | Neha IT | it@campus360.edu |
| Admin | Priya Admin | admin@campus360.edu |

Students can use the app as soon as they sign up. Faculty sign-ups wait for an admin: **Admin → Users → Waiting approval → Approve**.

Login is limited to 30 **failed** attempts per 15 minutes per network, so a whole class on one college Wi-Fi can use the demo accounts at the same time. Sign-up is limited to 20 accounts per hour per network.

---

## Features

| Module | What it does |
|---|---|
| **Service Requests** | Raise a request with category, priority, location and up to 3 photos. Each category is auto-routed to a department. Timeline of every status change. Filters and pagination. |
| **Status workflow** | `Raised → Assigned → In Progress → Resolved → Closed` (and Resolved → In Progress to reopen). The API enforces who can make each move; anything else returns 403. |
| **SLA tracking** | Deadline by priority: High 24 h, Medium 3 days, Low 7 days. An hourly `node-cron` job flags overdue requests; overdue high-priority requests are escalated to the department head. |
| **Facility Booking** | Book labs, halls and courts by time slot. A visual day schedule shows free and booked slots. Overlapping bookings return 409 Conflict. |
| **Notices & Events** | Faculty and admins post announcements targeted by role, department or year. Admins can pin. Notices hide after their expiry date. |
| **Lost & Found** | Post lost or found items with a photo, search, claim, and mark returned. |
| **Feedback** | 1–5 stars and a comment when the student closes a request. Ratings of 2★ or less are flagged for the admin. |
| **Notifications** | Live in-app alerts through Socket.io (each user has a private room), plus emails through Nodemailer. |
| **Role dashboards** | A separate home screen for Student, Faculty, Service Team and Admin. Each one's code loads only when that role opens it. |
| **Analytics** | Open requests, average resolution time, SLA breaches, average rating, weekly trend, requests by category, department load and ratings by department, built with Recharts on MongoDB aggregation pipelines. |
| **Admin** | Manage users (including service staff), departments (category routing, head) and facilities. |

## Tech stack

- **Frontend:** React 18 + Vite, Tailwind CSS v4, React Router, Axios, Recharts, socket.io-client
- **Backend:** Node.js, Express 5, JWT + bcrypt, express-validator, Multer, Socket.io, Nodemailer, node-cron, helmet, compression
- **Database:** MongoDB (Atlas) + Mongoose. Optional Cloudinary for images.
- **Testing:** Jest + Supertest + mongodb-memory-server

## Project structure

```
Campus360/
├── server/                  Express API
│   ├── src/
│   │   ├── app.js           Express app (routes, middleware)
│   │   ├── server.js        HTTP + Socket.io + DB + cron
│   │   ├── seed.js          Demo data
│   │   ├── config/          constants, db connection
│   │   ├── models/          User, Department, ServiceRequest, Facility,
│   │   │                    Booking, Notice, LostFound, Notification
│   │   ├── middleware/      auth (JWT + role guard), validate, upload, error
│   │   ├── routes/          auth, requests, bookings, facilities, notices,
│   │   │                    lostfound, departments, users, notifications, analytics
│   │   ├── services/        storage (Cloudinary/local), mailer, socket, notify
│   │   ├── jobs/slaJob.js   Hourly SLA check
│   │   └── utils/           workflow rules, SLA, slot overlap
│   └── tests/               unit + API tests
└── client/                  React app
    └── src/
        ├── pages/           dashboards, requests, bookings, notices,
        │                    lost & found, admin (analytics, users, ...)
        ├── components/      Layout, UI kit, RequestCard, icons
        ├── context/         Auth, Notifications (Socket.io)
        └── lib/             api client, constants
```

## Key API endpoints

| Endpoint | Who | Purpose |
|---|---|---|
| `POST /api/auth/register` | Public | Sign up (student or faculty) |
| `POST /api/auth/login` | Public | Log in, get a JWT |
| `POST /api/requests` | Student, Faculty | Raise a request (multipart, `images[]`) |
| `GET /api/requests/my` | Any | Own requests |
| `GET /api/requests/assigned` | Staff | Requests assigned to me |
| `GET /api/requests` | Admin, Staff | All / department requests |
| `PATCH /api/requests/:id/assign` | Admin | Assign to department + staff |
| `PATCH /api/requests/:id/status` | Staff, Student | Move status (with note / rating) |
| `POST /api/bookings` | Student, Faculty | Book a slot (409 on clash) |
| `GET /api/facilities/:id/schedule?date=` | Any | Bookings for a day |
| `POST /api/notices` | Faculty, Admin | Post a notice |
| `POST /api/lostfound` | Everyone | Post an item |
| `POST /api/lostfound/:id/claim` | Everyone | Claim / respond |
| `GET /api/notifications` | Any | Latest notifications |
| `GET /api/analytics/overview` | Admin | Dashboard data |

Every protected route passes four checks: JWT verification, the `authorize()` role guard, express-validator input checks, and safe uploads (images only, 5 MB each, max 3).

## Tests

```powershell
cd server
npm test
```

There are 29 tests:
- **Unit:** slot overlap, SLA deadlines, workflow rules.
- **API:** wrong password → 401, student on an admin route → 403, missing category → 400, 10 MB PDF rejected, the full request lifecycle, double booking → 409, SLA job escalation, analytics.

## Environment variables

See `server/.env.example` and `client/.env.example`.

| Variable | Purpose |
|---|---|
| `MONGO_URI` | MongoDB Atlas connection string. When empty in development, an in-memory database is used. |
| `JWT_SECRET` | Long random string. **Required in production.** |
| `CLIENT_URL` | Frontend origin. Used by CORS and in email links. |
| `CLOUDINARY_URL` | Optional. Without it, uploads are saved to `server/uploads`. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | Optional. Without them, emails are printed to the console. |
| `VITE_API_URL` (client) | API origin in production, e.g. `https://<your-api>.onrender.com` |

To load demo data into a real database:

```powershell
cd server
npm run seed
```

`npm run seed -- --reset` **wipes** all Campus360 collections first.

## Deployment (GitHub → Vercel + Render + Atlas)

1. **MongoDB Atlas:** create a free cluster and copy its connection string.
2. **Render (API):** create a new Web Service from the repo.
   - Root directory: `server`
   - Build command: `npm install`
   - Start command: `npm start`
   - Environment variables: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL=https://<your-app>.vercel.app`, plus optional Cloudinary and SMTP settings.
3. **Vercel (frontend):** import the repo.
   - Root directory: `client`
   - Framework: Vite
   - Environment variable: `VITE_API_URL=https://<your-api>.onrender.com`
   - `client/vercel.json` already rewrites all routes to `index.html` for the SPA.
4. Run `npm run seed` once against Atlas (from your machine with `MONGO_URI` set) if you want the demo data.

Pushing to `main` redeploys both services automatically.

## Design

- **Direction:** a campus service desk that is dependable, exact and a little warm. Its world is the noticeboard, the work ticket and the brick-and-lawn campus.
- **Palette:** light only, with no black anywhere.
  - Pine (`#0f5c4f`) is used for ink and the main action.
  - Lawn (`#5fa38a`), sun (`#e9a72b`) and brick (`#c9512b`) are the accents.
  - The ground is warm paper (`#f6f3ec`).
- **Colour themes:** Pine (default), Orange (cream and orange) and Blue (cobalt). Visitors pick one with the swatches in the nav, the footer, the app header or the Profile page. The choice is saved on the device and applied before the first paint. Every text pair passes 4.5:1 contrast in all three themes.
- **Public pages:** Home (`/`), Features (`/features`), How it works (`/how-it-works`) and Roles (`/roles`), each with its own route instead of one long scrolling page.
- **Logo:** a ring in four segments, one for each stage a request passes through (raised, assigned, resolved, rated), closing the full 360. anime.js draws it on load, and it turns one stage on hover.
- **Type:** Geist for the interface, Geist Mono for figures, Instrument Serif for landing headlines.
- **Signature:** every request carries a ticket number (`C360-XXXXX`) and a route from Raised to Closed.
- **Tokens:** semantic roles (`text-primary`, `bg-surface`, `border-line`) and timing tokens, borrowed from Meta's Astryx design system.
- **Landing page (`/` for visitors):** full-width layout, written in plain words.
  - Hero with a working copy of the request screen: click a request to open it.
  - The four steps (raise, assign, track, rate), each with a small live screen.
  - A bento of the features with working mini demos: book a free hour in a lab, claim a found item, and watch an alert pass from admin to staff to student.
  - A home screen for each role, and a table of who can do what.
  - Every card visual animates on hover (chips pop, stars fill, bells ring, booked hours stripe), and restarts each time.
- **Colour picker:** 5 backgrounds (cream, white, stone, sand, dark) and 5 accents (pine, orange, blue, red, gold), saved in the browser and applied before the first paint, across the landing page and the app.
- **Log in and sign up** fit on one screen with no scrolling.
- **Motion libraries:** Motion (`motion/react`), GSAP (the ticket journey), anime.js (the logo and the ticket route) and Lenis (smooth scrolling). All respect `prefers-reduced-motion`.
- **Skills used:** [unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky ([@heydamir](https://x.com/heydamir), CC BY 4.0) and [taste-skill](https://github.com/Leonxlnx/taste-skill) (MIT).

## Future scope

React Native app on the same API · QR codes in rooms for one-scan requests · AI-based category and priority detection · ERP single sign-on.
