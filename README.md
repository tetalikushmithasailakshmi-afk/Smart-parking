# SmartPark – Smart Parking Management System

SmartPark is a web-based parking reservation and management application designed to make it easier for drivers to find parking, reserve a parking slot, and manage their parking tickets. It also provides an administrator portal for managing parking locations, slots, bookings, users, and QR-based entry and exit verification.

The project includes demonstration parking locations in **Bhimavaram, Andhra Pradesh**, including Vishnu Institute of Technology Parking, Bhimavaram Shopping Centre Parking, City Hospital Parking, and Bhimavaram Public Parking.

## Key Features

### User features
- User registration and login.
- User dashboard and profile management.
- Browse and view parking locations.
- View parking details, facilities, operating hours, and hourly rates.
- Select an available parking slot and make a reservation.
- View booking details and QR tickets.
- View and manage personal bookings.

### Administrator features
- Admin dashboard.
- Add, edit, activate/deactivate, and manage parking locations.
- Manage parking slots and their availability.
- View and manage bookings.
- View and manage registered users.
- Scan QR tickets using a camera or enter a ticket code manually.
- View active parking sessions.
- Upload parking-location cover images (Firebase Storage configuration required).

### Booking and QR workflow
- The application checks parking-slot availability for the selected time window.
- With Firebase configured, booking confirmation uses a Firestore transaction and slot/date lock documents to prevent overlapping reservations for the same slot.
- A QR ticket is generated for a confirmed booking.
- The QR scanner validates the ticket against booking information stored in Firestore; it does not rely only on the contents of the QR code.
- Entry verification creates an active parking session. Exit verification completes the session and booking and releases the slot when appropriate.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React 18, TypeScript, Vite |
| Styling | Tailwind CSS, PostCSS |
| Routing | React Router |
| Icons | Lucide React |
| Backend services | Firebase Authentication, Cloud Firestore, Firebase Storage |
| QR functionality | QR code generation and `html5-qrcode` scanning |
| Utilities | `clsx`, `tailwind-merge` |

> SmartPark is implemented as a React frontend that connects directly to Firebase services. This repository does not contain a separate Express, Node.js, or Python API server.

## Project Structure

```text
project/
├── public/                  # Static assets
├── src/
│   ├── components/          # Shared UI, layout, authentication and parking components
│   ├── context/             # Application and authentication state
│   ├── data/                # Demo users, parking locations, slots and bookings
│   ├── hooks/               # Reusable application hooks
│   ├── lib/                 # Firebase initialization and utilities
│   ├── pages/
│   │   ├── admin/           # Admin dashboard and management pages
│   │   └── user/            # User dashboard, search, booking and ticket pages
│   ├── services/            # Booking, parking, demo seeding and image upload logic
│   ├── types/               # TypeScript application types
│   ├── App.tsx              # Application routes
│   └── main.tsx             # Application entry point
├── .env.example             # Firebase environment variable template
├── firestore.rules          # Cloud Firestore security rules
├── storage.rules            # Firebase Storage security rules
├── package.json
├── package-lock.json
└── vite.config.ts
```

## Prerequisites

Install the following before running the project:

- [Node.js](https://nodejs.org/) (Node.js 20.19+ or 22.12+ is recommended for the Vite version used by this project).
- npm (included with Node.js).
- A Firebase project if you want persistent authentication, bookings, parking data, and image uploads.

Check your installations:

```bash
node --version
npm --version
```

## Run Locally

1. Clone the repository:

   ```bash
   git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
   ```

2. Open the project directory (the directory containing `package.json`):

   ```bash
   cd YOUR_REPOSITORY
   ```

   If the application is inside a subfolder named `project`, enter it first:

   ```bash
   cd project
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Configure Firebase as described below, or leave the Firebase environment variables unset to use the application's demo mode.

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open the local URL printed by Vite in your terminal (usually `http://localhost:5173`).

## Firebase Configuration

Firebase is optional for exploring the local demo experience. To enable real authentication and persistent application data, connect the project to your own Firebase project.

### 1. Create a Firebase project

1. Open the [Firebase Console](https://console.firebase.google.com/).
2. Create a Firebase project.
3. Add a Web App to the project.
4. Copy the Firebase web app configuration values.

### 2. Enable Firebase services

In the Firebase Console:

- Enable **Authentication** and turn on the **Email/Password** sign-in provider.
- Create a **Cloud Firestore** database.
- Enable **Firebase Storage** if administrators need to upload parking-location cover images.

### 3. Add environment variables

Copy `.env.example` to a new file named `.env` in the same directory as `package.json` and fill in the values from your Firebase Web App configuration:

```env
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_firebase_app_id
```

Use the exact values displayed in your Firebase project settings; the example values above are placeholders. Restart the Vite development server after changing environment variables.

**Security note:** Vite exposes variables prefixed with `VITE_` in the browser bundle. Firebase web configuration identifies your project and is not a substitute for security. Protect your data with correctly configured Firebase Authentication, Firestore rules, and Storage rules. Never put service-account private keys or other server secrets in frontend environment variables.

### 4. Deploy Firebase security rules

The repository includes:

- `firestore.rules` – access rules for user profiles, parking locations, parking slots, bookings, slot booking locks, and parking sessions.
- `storage.rules` – access rules for parking-location cover images.

Review the rules for your deployment and publish them to the matching Firebase services using the Firebase Console or Firebase CLI. Do not deploy permissive rules for a public production application.

Example using the Firebase CLI (after installing and configuring the CLI for your Firebase project):

```bash
firebase deploy --only firestore:rules,storage
```

### 5. Set up an administrator account

Newly registered Firebase accounts are assigned the `user` role. To grant administrator access:

1. Register an account through the application.
2. Open Firebase Console → Firestore Database → `users` collection.
3. Find the document whose ID matches the account's Firebase Authentication UID.
4. Change its `role` field to `admin`.
5. Keep the account's `status` field set to `active`.
6. Sign out and sign in again, then open the admin area.

Only grant the admin role to trusted accounts. The provided Firestore rules prevent a user from changing their own role through the normal client update path.

## Demo Mode

When the required Firebase environment variables are not configured, the application uses local demonstration data instead of saving records to Firebase.

The demo data includes sample users, bookings, parking slots, and the following Bhimavaram locations:

| Demonstration location | Category | Sample hourly rate | Sample total slots |
|---|---|---:|---:|
| Vishnu Institute of Technology Parking | College | ₹20 | 60 |
| Bhimavaram Shopping Centre Parking | Shopping | ₹30 | 50 |
| City Hospital Parking | Hospital | ₹25 | 40 |
| Bhimavaram Public Parking | Public Parking | ₹20 | 30 |

These are project demonstration values, not verified live parking availability, official facility details, or actual tariffs.

In demo mode, the login flow treats an email address beginning with `admin` as an administrator login; other email addresses enter the regular user experience. This is a convenience for local demonstration only and is **not secure authentication**. Demo changes are generally in-memory and are not persisted. QR scanning against real Firestore bookings requires Firebase configuration.

## Available Scripts

Run these commands from the directory containing `package.json`:

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Build the production frontend into `dist/`. |
| `npm run preview` | Preview the production build locally. |
| `npm run lint` | Run ESLint. |
| `npm run typecheck` | Run the TypeScript application type check. |

## Production Build

Create and preview a production build:

```bash
npm run build
npm run preview
```

The generated static site is placed in the `dist/` directory. Deploy that directory to a static hosting provider such as Firebase Hosting, Vercel, or Netlify. Configure the hosting provider's environment variables with the same Firebase `VITE_` values and configure SPA fallback/rewrite behavior so client-side routes resolve to `index.html`.

## Important Notes

- The included Bhimavaram parking locations and availability figures are sample data for demonstration purposes.
- Firebase must be configured for persistent user accounts, bookings, QR entry/exit processing, and Storage uploads.
- Camera-based QR scanning requires browser camera permission and a secure context (HTTPS or localhost).
- Before real-world use, review Firebase security rules, test booking and cancellation edge cases, validate pricing and operating information, and configure production hosting.
- Do not commit your `.env` file, Firebase service-account credentials, or other secrets to GitHub. Keep `.env.example` with placeholder values only.

## Contributing

Contributions and suggestions are welcome. For significant changes, create a branch, make your changes, and open a pull request describing the update.

## License

No license has been specified in this repository yet. Add a `LICENSE` file before presenting the project as open source or allowing reuse under specific terms.

---

**SmartPark – Find. Reserve. Park.**
