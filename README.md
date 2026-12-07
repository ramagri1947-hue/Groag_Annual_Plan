# Groag Annual Sales Plan (Firebase, free Spark plan)
1. console.firebase.google.com → create project. Build → Authentication → enable Email/Password.
2. Build → Firestore Database → create (production mode).
3. Authentication → Users → add 1 admin + 6 members (email + password). Name shown = part before @ (e.g. gautam@x.com → Gautam).
4. Project settings → Web app → copy config into config.js; set ADMIN_EMAIL in config.js AND firestore.rules (same, lowercase).
5. `npm i -g firebase-tools && firebase login && firebase init` (use existing firebase.json) then `firebase deploy`.
6. Log in as admin → set Financial year + "closes on" date → Open editing. Members can edit until that date or until you press Close.
7. To pre-load Gautam: he logs in once, then Admin → "Import starting plan" → pick Gautam + gautam_plan_seed.json (goes into the FY set above). Keep that json private; do not put it in this folder.
Each member adds their own dealers (Add dealer) and enters numbers dealer by dealer; totals roll up automatically.
Prices/pack factors: edit the P list in config.js and redeploy. Privacy and open/close are enforced by firestore.rules, not just the screen.
