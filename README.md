# TastyBuddy Frontend

React + Vite rebuild of the original `index.html`, keeping the Netflix-style dark identity
(#E50914 red, Bebas Neue + DM Sans).

## Run

```bash
npm install
cp .env.example .env     # then set values (a .env is already included for local dev)
npm run dev              # http://localhost:5173
npm run build            # production build into dist/
```

Environment variables:

| Variable | Purpose |
|---|---|
| `VITE_API_BASE_URL` | Spring Boot base URL (default `http://localhost:8080`) |
| `VITE_RAZORPAY_KEY_ID` | Razorpay **publishable** key id only. Never the secret. |

Your Spring Boot app must allow CORS from `http://localhost:5173`.

## Backend contract used

The backend source was not available, so the integration follows exactly what the original
`index.html` calls. Nothing else is invented.

| Call | Request | Response used |
|---|---|---|
| `POST /api/auth/login` | JSON `{ email, password }` | `token` |
| `POST /api/orders/place` | `Authorization: Bearer <token>`, **no body** | `id` |
| `POST /api/payment/create?amount=<rupees>` | none | `id`, `amount` |
| `POST /api/payment/verify` | form-urlencoded `razorpayOrderId, razorpayPaymentId, razorpaySignature, orderId` | HTTP status only |

## Assumptions to confirm against your controllers

1. **Register** (`POST /api/auth/register`): the DTO was not visible. It sends JSON `{ name, email, password, phone? }`. Edit `src/services/authService.js` if your field names differ.
2. **Place order**: the original sent no body, so cart items never reached the server. If your DTO needs items or an address, return it from `buildOrderPayload()` in `src/services/orderService.js`.
3. **Login response**: only `token` is read. The user's name/email for the UI comes from JWT claims when present, otherwise the email typed at login.
4. **Auth storage**: the backend uses bearer JWTs, so the token lives in `localStorage` under `token` (same key as before). HttpOnly cookies would be safer but need backend support.

## Gaps the backend currently has (handled honestly in the UI)

- **No food or restaurant endpoints**: browsing uses `src/data/catalog.js` (the items from your HTML plus a few extras). `foodService` / `restaurantService` are the only files to change when real endpoints exist.
- **No order history or status endpoint**: *My Orders* lists orders paid from this browser only, and *Order Tracking* shows only "Order confirmed" (reached after verified payment). Later stages read "Not reported yet" rather than being faked.
- **No address endpoint**: the checkout address form is validated and stored with the local order only.
- **Coupon `TASTY50`** is applied client-side (50%, max ₹150, first local order). The backend neither knows nor validates it.

## Security notes worth fixing server-side

- `/api/payment/create` takes `amount` from the client. A malicious user can pay less. Compute the amount from the order on the server.
- The order is created **before** payment, so a cancelled or failed payment leaves an unpaid order on the server. The frontend reuses the same order on retry, but the backend should expire or mark such orders.
- `/api/payment/create` and `/verify` were called without auth in the original. The frontend now sends the bearer token when logged in, which is harmless if they stay public.

## Structure

```
src/
  components/  reusable UI (Navbar, FoodCard, CartDrawer, ...)
  pages/       route screens
  context/     AuthContext, CartContext, UIContext
  services/    api.js (single fetch wrapper) + per-domain services
  hooks/       useAuth, useCart, useUI, useAsync
  data/        local catalog
  utils/       constants, validators, formatCurrency
  styles/      variables.css, global.css, responsive.css
```

## Bugs from the original index.html that are fixed

- `loginUser()` and `getToken()` were nested inside `showToast()`, so Login never worked and `getToken()` threw on load.
- A stray HTML comment inside the JS headers object was a syntax error.
- The cart badge counted line entries and every add created a duplicate row. It now counts total quantity and merges duplicates.
- The cart was lost on refresh, and the cart button only showed a toast.
- Order/payment responses were never checked for errors, and the cart was cleared even if verification failed.
- Login relied on `prompt()` dialogs.
