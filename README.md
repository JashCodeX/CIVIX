# CIVIX — Report. Prioritize. Resolve.

Citizen-facing urban infrastructure issue reporting and prioritization platform (problem statement **SE-04**).
Citizens report potholes, dead streetlights, leaks, drainage and sanitation problems; municipal administrators
review, prioritize (with an explainable rule-based engine), de-duplicate, track and resolve them.

**Stack:** React · Vite · Tailwind CSS · React Router · Firebase (Auth, Firestore, Storage) · Leaflet + OpenStreetMap · Recharts · Lucide.
No paid services or APIs.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
```

With no `.env`, CIVIX starts in **Demo mode** (no Firebase needed): sample data and accounts live in your browser's `localStorage`.

| Role | Email | Password |
|---|---|---|
| Citizen | `citizen@civix.demo` | `Citizen@123` |
| Administrator | `admin@civix.demo` | `Admin@123` |

The login page has one-click buttons for both. New sign-ups are always citizens. Profile → *Reset demo data* restores the sample dataset.
Sample reports are tagged **Sample** and sit in a fictional "Demo Ward" area; reports you create are untagged.

## Demo script (hackathon)

1. Landing page → *Explore Issues* (public map, filters, legend).
2. Log in as **citizen** → Report an Issue (photo, pin on map, live priority preview) → submit → see the ID and score.
3. Log out → log in as **admin** → dashboard (stats, charts, management table) → set the new report *In Progress* and override its priority.
4. Admin → *Duplicates* → confirm a suggested duplicate (priority rises because report frequency rises).
5. Log back in as citizen → My Reports shows the new status; Issue Details shows the history and priority explanation.

## Priority engine (rule-based, not AI)

`src/utils/priority.js` — every input normalised to 0–100:

```
Score = Severity×0.35 + Safety×0.35 + Frequency×0.20 + Age×0.10
```
- **Severity**: Minor 25 / Moderate 50 / Serious 75 / Severe 100
- **Safety**: none 0 / minor 30 / injury risk 70 / immediate danger 100
- **Frequency**: +25 per additional *admin-confirmed* linked report (5 reports = 100)
- **Age**: days open ÷ 30, capped at 100 (frozen at resolution)
- **Bands**: 75–100 Critical · 50–74 High · 25–49 Medium · 0–24 Low

The calculated priority and the administrator's override are stored separately (`calculatedPriority`, `priorityOverride`); the UI always shows both. Note the maths: a *brand-new single report* tops out at 70 (High). Critical is reached through linked reports, waiting time, or an administrator decision — by design of the weights.

## Duplicate detection (rule-based, not AI)

`src/utils/duplicates.js` — open reports with valid coordinates are paired when they are the same/related category, within 200 m, and (weighted) share description keywords (Jaccard). Admins confirm or reject each suggestion; nothing is merged or deleted automatically. Confirming creates/extends a `duplicateGroups` entry and raises `reportCount`. Rejections are remembered.

## Firebase mode (optional)

1. Create a Firebase project → add a **Web app** → copy the config.
2. Enable **Authentication → Email/Password**, **Firestore**, and **Storage**.
3. `cp .env.example .env` and fill in the six `VITE_FIREBASE_*` values, then restart `npm run dev`.
4. Deploy the rules: `npm i -g firebase-tools && firebase login && firebase use <project-id> && firebase deploy --only firestore:rules,storage`.
5. **Create the first administrator** (cannot be done from the app, by design): register a normal account, then in the Firebase console open `users/<uid>` and change `role` from `citizen` to `admin`.

Set `VITE_FORCE_DEMO=true` to use demo mode even when keys are present.

### Data model

`users`, `reports` (private), `publicIssues` (privacy-safe mirror used by the map/public stats — no user id, name, description or photo), `statusHistory` (status, priority and duplicate events), `duplicateGroups`, `duplicateRejections`.

### Security

- Roles come only from `users/{uid}.role`; rules reject any client trying to create a user as non-citizen or edit a role.
- Citizens can only create reports (status `pending`, no override, count 1) and read their own; only admins update reports.
- Image uploads: JPG/PNG/WebP ≤ 5 MB, validated in the UI and in Storage rules; only the owner/admin can read them.
- Protected routes + role guards in the UI; the rules are the real enforcement.

## Project structure

```
src/
  components/{layout,common,reports,maps,charts}
  pages/            Landing, Login, Register, CitizenDashboard, ReportIssue, MyReports,
                    IssueDetails, IssueMap, Analytics, Profile, AdminDashboard, AdminDuplicates
  context/          Auth, Data (live subscriptions + derived priority), Toast
  services/         demoAuth/demoData (localStorage) and firebaseAuth/firebaseData — same interface
  utils/            priority, duplicates, geo, stats, validation, image, format
  config/           constants, firebase
firestore.rules  storage.rules  firebase.json  .env.example
```

## Feature status

**Works in demo mode (tested end-to-end in a headless browser):** landing page; register/login with validation and role guards; citizen dashboard; report submission with photo validation/preview, address search, map picking, opt-in geolocation; My Reports with filters and search; issue details with progress tracker, history and priority explanation; public/authenticated issue map with category, priority and status filters; analytics; admin dashboard with search, filters, sorting, inline status and priority override; duplicate review; profile.

**Requires Firebase configuration:** real authentication and persistence across devices, photo storage in Firebase Storage, Firestore security rules, admin role assignment.

## Known limitations

- **Firebase mode has not been run against a live project** (no credentials were available while building). The code compiles and boots in Firebase mode, and rules are written for the data model, but they have not been exercised with the Firebase emulator — test before relying on them.
- Demo mode is a local simulation: passwords are hashed client-side only and anyone with browser access can edit `localStorage`. It is not a security boundary.
- Map tiles and address search (OpenStreetMap / Nominatim) need an internet connection and fair-use limits apply.
- Stored `priorityScore` is a snapshot at the last write; the UI recomputes it live so *Age* keeps growing.
- No email verification, password reset, notifications or pagination (fine for hundreds of reports).
- The production bundle is not code-split (~1.8 MB, ~430 KB gzipped).
