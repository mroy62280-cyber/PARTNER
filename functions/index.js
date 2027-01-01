const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");

initializeApp();
const db = getFirestore();

/**
 * Callable server-side order creator.
 * Production checklist: require Firebase Auth, App Check, inventory checks,
 * authoritative price lookup, rate limits, and a trusted payment provider.
 */
exports.createDemoOrder = onCall({ enforceAppCheck: true }, async (request) => {
  const items = request.data?.items;
  if (!Array.isArray(items) || items.length < 1 || items.length > 20) {
    throw new HttpsError("invalid-argument", "Cart must contain 1–20 items.");
  }

  const normalized = [];
  let total = 0;
  for (const item of items) {
    if (typeof item.productId !== "string" || !Number.isInteger(item.quantity) ||
        item.quantity < 1 || item.quantity > 20) {
      throw new HttpsError("invalid-argument", "Invalid cart item.");
    }
    const productDoc = await db.collection("products").doc(item.productId).get();
    if (!productDoc.exists || productDoc.data().active !== true) {
      throw new HttpsError("failed-precondition", "A selected product is unavailable.");
    }
    const product = productDoc.data();
    const price = Number(product.price);
    if (!Number.isFinite(price) || price < 0) {
      throw new HttpsError("internal", "Product price is invalid.");
    }
    normalized.push({ productId: item.productId, name: product.name, quantity: item.quantity, unitPrice: price });
    total += price * item.quantity;
  }

  const ref = await db.collection("orders").add({
    items: normalized,
    total,
    status: "demo_pending",
    createdAt: FieldValue.serverTimestamp()
  });
  return { orderId: ref.id, total, status: "demo_pending" };
});
