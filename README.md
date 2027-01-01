# Fresh Sips — Frontend

A responsive HTML/CSS/JavaScript storefront for **non-alcoholic sparkling drinks**. It connects to Firebase Firestore for product reads and demo-order writes.

## Setup
1. Create a Firebase project and register a Web app.
2. Enable Cloud Firestore.
3. Copy `js/firebase-config.example.js` to `js/firebase-config.js` and paste your Firebase web config.
4. Apply the Firestore rules from the backend ZIP.
5. Seed the `products` collection using the sample documents in `products.json`.
6. Serve this folder with a local static server (for example VS Code Live Server). ES modules generally do not work from `file://`.

## Notes
- The checkout writes a demo order only; it does not collect payment.
- Do not put service-account credentials in frontend code.
- The Firebase config is public client configuration; secure data with Firestore rules and App Check.
