# Fresh Sips — Firebase Backend

Firebase configuration and server-side starter for the Fresh Sips non-alcoholic beverage storefront.

## Requirements
- Node.js 20+
- Firebase CLI (`npm install -g firebase-tools`)
- A Firebase project with Firestore enabled

## Deploy
1. Run `firebase login`.
2. Run `firebase use --add` and select your project.
3. From this folder, run `cd functions && npm install && cd ..`.
4. Deploy rules and functions: `firebase deploy`.
5. Create a `products` collection in Firestore using the sample documents. Use each JSON `id` as its document ID.

## Collections
- `products/{productId}` — public active catalog items.
- `orders/{orderId}` — demo order records.

## Security / production notes
- The included browser checkout writes a `demo_pending` order. The rules constrain its shape but this is a learning/demo setup, not production order processing.
- The callable `createDemoOrder` function demonstrates authoritative server-side price lookup. Before using it, update the frontend to call this function instead of writing directly to `orders`.
- For a real commerce system, require authenticated customers, enable App Check, add abuse/rate limiting, validate delivery addresses and inventory on the server, and integrate a compliant payment provider.
- Never ship Firebase Admin service-account keys to the browser or commit them to source control.
- This starter is for non-alcoholic beverages only.
