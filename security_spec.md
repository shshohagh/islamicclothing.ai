# Security Specification — Islamic Clothing Store.com Firestore

## 1. Data Invariants
1. **Owner-Only Profile & Wishlist**: `/users/{userId}` and `/users/{userId}/wishlist/{productId}` can only be read or written by the verified authenticated user (`request.auth.uid == userId`). Users may never self-assign elevated roles (`role` must remain `'customer'`).
2. **Order Integrity & PII Isolation**: `/orders/{orderNumber}` contains `email`, `phone`, and `shippingAddress`. Only the creating owner (`ownerId == request.auth.uid`) or a verified admin (`isAdmin()`) may `get` or `list` orders. Line items live in `/orders/{orderNumber}/items/{itemId}` and require `existsAfter` / `getAfter` match to the parent order on create.
3. **Terminal Order Locking**: Once an order reaches `status == 'Delivered'`, non-admin updates are permanently blocked.
4. **Support Ticket Isolation**: `/contactMessages/{ticketId}` is readable only by its creator (`ownerId == request.auth.uid`) or a verified admin. Clients can create tickets only with `status == 'open'`.
5. **Admin Verification**: Admin privilege is granted only if `/admins/$(request.auth.uid)` exists OR `request.auth.token.email == 'shshohagh4@gmail.com' && request.auth.token.email_verified == true`.
6. **Public Catalog Read-Only**: `/products/{productId}` is readable by anyone but writable only by verified admins.
7. **Strict Server Timestamps & IDs**: All `createdAt` and `updatedAt` fields must equal `request.time`; all IDs must pass `isValidId()` (`^[a-zA-Z0-9_\-]+$`, `<= 128` chars).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on User Profile**: `{ displayName: "Ali", role: "customer", isAdmin: true, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }` -> DENIED by `hasOnly(...)`.
2. **Self-Assigned Admin Role**: `{ displayName: "Ali", role: "admin", createdAt: serverTimestamp(), updatedAt: serverTimestamp() }` -> DENIED by `role == 'customer'`.
3. **Unverified Admin Email Spoof**: Auth token `{ email: "shshohagh4@gmail.com", email_verified: false }` reading `/orders` -> DENIED by `email_verified == true`.
4. **Order Owner Spoofing**: Creating `/orders/ICS-9001` with `ownerId: "victim_uid"` while authenticated as `"attacker_uid"` -> DENIED by `ownerId == request.auth.uid`.
5. **Malformed Order ID Poisoning**: Creating `/orders/../../etc/passwd` or 200-char ID -> DENIED by `isValidOrderId()`.
6. **Orphaned Order Item**: Creating `/orders/ICS-9999/items/item-1` without parent order in same batch -> DENIED by `getAfter` Master Gate.
7. **Negative Total Manipulation**: Creating an order with `total: -50` or `subtotal: -10` -> DENIED by `>= 0` numeric check.
8. **Blanket Order List Scraping**: Authenticated user running `collection('orders')` without `where('ownerId', '==', uid)` -> DENIED by `resource.data.ownerId == request.auth.uid`.
9. **Post-Delivery Status Tampering**: Non-admin updating `status` on an order where `existing().status == 'Delivered'` -> DENIED by terminal state lock.
10. **Forged Client Timestamp**: Creating a contact message with `createdAt: "2020-01-01T00:00:00Z"` -> DENIED by `createdAt == request.time`.
11. **Oversized Support Message DoS**: Creating a contact message with 10,000-char `message` -> DENIED by `message.size() <= 2000`.
12. **Non-Admin Product Price Tampering**: Customer updating `/products/prod-white-thobe` price to `0.01` -> DENIED by `isAdmin()`.
