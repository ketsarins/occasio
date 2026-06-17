# Occasio

A booking manager for birthdays, anniversaries, graduations, and every other celebration in between. Built as a portfolio project to demonstrate a production-shaped Angular front end talking to a real cloud database (Firebase Firestore) — full CRUD, filtering, sorting, pagination, form validation, and a small analytics dashboard.

> Portfolio project. Built with Angular 21 (standalone components, signals, the new `@if`/`@for` control flow), Angular Material, and Firebase Firestore.

## Features

**Bookings (Phase 1)**
- Create, read, update, and delete bookings through a Material dialog form
- Live data straight from Firestore (`collectionData` under the hood — the table updates in real time if the underlying collection changes)
- Search by celebrant, contact, or venue; filter by occasion type and status
- Sortable, paginated table (`MatSort` + `MatPaginator`)
- Reactive forms with real validation: required fields, email format, a phone pattern, a minimum guest count, and a "no booking events in the past" rule on creation
- A reusable confirm dialog guards the delete action

**Dashboard (Phase 2)**
- Stat cards: total bookings, upcoming, confirmed, pending
- Bookings-by-occasion bar chart and bookings-by-status doughnut chart (Chart.js via ng2-charts)
- "Upcoming celebrations" list, soonest first

## Tech stack

| Layer       | Choice                                              |
|-------------|------------------------------------------------------|
| Framework   | Angular 21 (standalone, signals, esbuild builder)    |
| UI          | Angular Material (custom M3 theme) + hand-rolled SCSS|
| Data        | Firebase Firestore via `@angular/fire`               |
| Charts      | Chart.js + ng2-charts                                |
| Testing     | Jasmine + Karma                                      |

## Getting started

### 1. Install dependencies

```bash
npm install
npm install firebase @angular/fire
```

`@angular/fire` is installed separately from `package.json`'s pinned dependencies so npm always resolves a version compatible with whatever's current when you set this up — `app.config.ts` already wires up its providers, so no schematic/`ng add` step is needed.

### 2. Create a Firebase project

1. Go to the [Firebase console](https://console.firebase.google.com/) and click **Add project** (the free Spark plan is all you need).
2. Once the project is created, click the **web** icon (`</>`) to register a web app. You don't need Firebase Hosting at this step.
3. Firebase will show you a config object that looks like this:

   ```js
   const firebaseConfig = {
     apiKey: "...",
     authDomain: "...",
     projectId: "...",
     storageBucket: "...",
     messagingSenderId: "...",
     appId: "...",
   };
   ```

4. Copy those values into `src/environments/environment.ts` (and `environment.prod.ts` if you'll build for production).

   > Firebase's web `apiKey` isn't a secret credential — it only identifies your project. Real access control comes from Firestore Security Rules, not from hiding this object, so it's fine to commit this file once filled in.

### 3. Create the Firestore database

1. In the Firebase console, open **Build → Firestore Database** and click **Create database**.
2. Choose **Start in test mode** for the quickest setup, *or* start in production mode and paste in the contents of [`firestore.rules`](./firestore.rules) from this repo (Firestore Database → Rules tab → publish).
3. Pick any region close to you.

That's it — the app creates the `bookings` collection automatically the first time you save a booking.

### 4. Run it

```bash
npm start
```

Visit `http://localhost:4200`. Create a booking from the **Bookings** page, then check the **Dashboard** page — the stats and charts update from the same live data.

## Available scripts

| Command            | What it does                                  |
|---------------------|------------------------------------------------|
| `npm start`          | Runs the dev server (`ng serve`)               |
| `npm run build`      | Production build to `dist/occasio`             |
| `npm run watch`      | Dev-mode build that rebuilds on file changes   |
| `npm test`           | Runs the unit test suite with Karma/Jasmine    |

## Testing

```bash
npm test
```

Coverage focuses on what's reliably testable without a live database:
- **Pure logic** (`booking.utils.spec.ts`) — filtering, sorting, the future-date and phone validators, and the dashboard stats calculation.
- **Components** (`booking-list`, `booking-form-dialog`, `dashboard`, `confirm-dialog`) — each is tested with `BookingService` mocked out via a Jasmine spy, so the suite runs instantly and doesn't depend on network access or a real Firebase project.
- `BookingService` itself has a smoke test confirming it wires up through Angular's DI; full read/write behavior against Firestore is best verified manually or with the [Firebase Local Emulator Suite](https://firebase.google.com/docs/emulator-suite), which isn't set up here to keep the project lean.

## Project structure

```
src/app/
├── core/
│   ├── models/booking.model.ts        # Booking, BookingFilters, shared constants
│   ├── services/booking.service.ts    # All Firestore reads/writes live here
│   └── utils/booking.utils.ts         # Pure filter/sort/validator/stat functions
├── shared/
│   └── confirm-dialog/                # Generic reusable confirm/cancel dialog
├── features/
│   ├── bookings/
│   │   ├── booking-list/              # Table page: search, filters, sort, paginate
│   │   └── booking-form-dialog/       # Create/edit reactive form
│   └── dashboard/                     # Stat cards, charts, upcoming list
├── app.component.*                    # Toolbar shell + router outlet
├── app.config.ts                      # Providers: router, animations, charts, Firebase
└── app.routes.ts                      # /bookings and /dashboard, lazy-loaded
```

## Data model

```ts
interface Booking {
  id?: string;
  celebrantName: string;
  occasionType: 'Kids Birthday' | 'Teen Birthday' | 'Adult Birthday'
              | 'Anniversary' | 'Graduation' | 'Baby Shower' | 'Other';
  eventDate: string;   // ISO date, e.g. "2026-08-14"
  eventTime: string;   // 24h time, e.g. "15:30"
  venue: string;
  guestCount: number;
  theme?: string;
  budget?: number;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  status: 'Pending' | 'Confirmed' | 'Cancelled' | 'Completed';
  notes?: string;
  createdAt?: Timestamp;
}
```

## Possible next steps

- Firebase Authentication so bookings can be tied to a logged-in organizer
- Email confirmations on booking creation (Cloud Functions + an email API)
- A calendar view as an alternative to the table
- Optimistic UI updates instead of waiting on the Firestore round-trip
- E2E tests with Playwright or Cypress

## License

MIT — use this however you'd like.
