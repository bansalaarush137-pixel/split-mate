# Deploy SplitMate (Firebase Hosting, free Spark plan)

Do SETUP.md first (project, Auth, Firestore, config in js/firebase.js, admin account).

1. Install the Firebase CLI once (it needs Node.js only as a deploy tool; the app has no Node backend):
   `npm install -g firebase-tools` then `firebase login`
2. In this folder: `firebase init hosting firestore` > choose your project > public directory `.` > single-page app **No** > do NOT overwrite existing files (firebase.json and firestore.rules are already set up).
3. Deploy: `firebase deploy` (publishes the site and the security rules).
4. Authentication > Settings > Authorized domains: confirm `your-project.web.app` is listed.
5. On Android Chrome open the site > menu > Install app.

## First-use order
1. Sign in as admin > Admin: add the five members.
2. Groups > "Create starter groups" (The Four Friends and Armaan's Group), or build your own.
3. Add expenses, events and tasks.

## Test checklist (do this before sharing logins)
- Sign in as Armaan in a private window: he must see only Armaan's Group and none of Group 1's expenses, events, tasks or activity.
- As a member, open `admin.html`: you are sent back to the dashboard. Try the Firestore Rules Playground (console) with a member reading another group's expense: it must be denied.
- Add an expense of ₹600 paid by Aarush, equal split across 6 people: each share ₹100.00. Try custom amounts that do not add up: the form blocks it.
- Settle up: the suggested payments clear the balances; "Mark paid" moves them to history.
- Turn on airplane mode: the offline banner shows and saving is blocked.
- Reports > Print or save as PDF.
- Unit tests for the money maths: `node tests/money.test.mjs`
