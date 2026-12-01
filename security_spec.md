# Security Specification — Marketing Dias

## 1. Data Invariants
1. **Default Deny**: Any collection not explicitly matched is denied for both read and write.
2. **PII Isolation (`users/{userId}`)**: User documents containing `email` are strictly private (`request.auth.uid == userId`). No blanket reads or list queries are permitted on `users`.
3. **Public Marketplace Read**: Visitors without an account can `get` and `list` `businesses` and `products` freely (`allow read: if true`).
4. **Business Ownership (`businesses/{businessId}`)**: Only signed-in users can create a business, and `ownerId` must equal `request.auth.uid`. Only the owning user (`existing().ownerId == request.auth.uid`) can update or delete their business. `ownerId` and `createdAt` are immutable.
5. **Product Master Gate (`products/{productId}`)**: On `create`, the parent business document `/businesses/$(incoming().businessId)` must exist AND have `ownerId == request.auth.uid`. On `update`/`delete`, both `existing().ownerId == request.auth.uid` and the parent business ownership must hold. `businessId`, `ownerId`, and `createdAt` are immutable.
6. **Temporal & Size Bounds**: All strings have explicit `.size()` bounds; `price > 0` and `stock >= 0`; `createdAt == request.time` on create; `updatedAt == request.time` on update.

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated `create` on `/businesses/biz_1` -> Denied (not signed in).
2. Unauthenticated `create` on `/products/prod_1` -> Denied (not signed in).
3. Signed-in user `uid_a` reading `/users/uid_b` -> Denied (PII isolation).
4. Signed-in user listing `/users` -> Denied (no list rule on `/users`).
5. User `uid_a` creating `/businesses/biz_x` with `ownerId: "uid_b"` -> Denied (identity spoofing).
6. User `uid_a` creating `/businesses/biz_x` with shadow field `isVerified: true` -> Denied (`keys().hasOnly(...)`).
7. User `uid_a` creating `/products/prod_x` referencing `businessId: "biz_owned_by_b"` -> Denied (Master Gate parent ownership check).
8. User `uid_a` updating `/products/prod_owned_by_a` with `ownerId: "uid_b"` -> Denied (immutable `ownerId`).
9. User `uid_a` updating `/products/prod_owned_by_a` with `price: -500` -> Denied (`price > 0` check).
10. User `uid_a` creating `/businesses/biz_long_id_...` (> 128 chars or invalid chars) -> Denied (`isValidId`).
11. User `uid_a` creating `/products/prod_x` with spoofed past `createdAt` -> Denied (`createdAt == request.time`).
12. User `uid_b` deleting `/products/prod_owned_by_a` -> Denied (not owner).
