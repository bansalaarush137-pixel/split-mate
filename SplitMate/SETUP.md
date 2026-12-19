# SplitMate: Firebase setup (Phase 2, free Spark plan)

1. console.firebase.google.com > Add project (turn Google Analytics off).
2. Build > Authentication > Get started > enable **Email/Password** only.
3. Build > Firestore Database > Create database (production mode, any nearby region).
4. Project settings > Your apps > Web (</>) > register app > copy the config into `js/firebase.js`.
5. Firestore > Rules: paste `firestore.rules` > Publish.
6. Create the admin (one time):
   - Authentication > Users > Add user: email `aarush@splitmate.app` (or your username + `@splitmate.app`), choose a strong password. Copy the **User UID**.
   - Firestore > Start collection `users` > Document ID = that UID, fields:
     `name` (string) "Aarush Bansal", `username` "aarush", `role` "admin", `active` true (boolean), `groupIds` (array) empty.
7. Serve the folder locally (e.g. `npx serve` or VS Code Live Server; ES modules do not run from file://), open `login.html`, sign in with `aarush`.
Authentication > Settings > Authorized domains must include `localhost` (default) and, later, your `*.web.app` domain.
