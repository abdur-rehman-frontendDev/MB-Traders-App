# MB Traders — App (integrated with backend)

This is your React Native app, now wired up to the real backend
(`mb-traders-backend-mongo`) instead of local mock data. Accounts, products,
cart, and orders are all real now.

## What changed from the static version

- **New Login / Sign Up screens** — the app now requires an account. Splash
  screen checks if you're already logged in (saved token) and routes to
  either the home screen or login.
- **`src/config.js`** — set `API_BASE_URL` to your deployed backend URL.
  **You must edit this before running the app**, or every screen will show a
  "could not reach the server" error.
- **Products & Categories** — Home, Categories, and Product Detail screens
  now fetch live data from `/api/products` and `/api/categories` instead of
  the old `mockData.js` (which has been removed).
- **Cart** — `CartContext` now syncs with `/api/cart` on the backend instead
  of keeping items only in memory. Log in on two devices and you'll see the
  same cart on both.
- **Checkout** — collects your name, phone, and delivery address, then calls
  `POST /api/orders`, which creates a real order and empties your cart.
- **Orders** — the My Orders screen fetches your real order history from
  `/api/orders` (refetches every time you open the tab).
- **Profile** — shows your actual logged-in name/phone, and Logout now
  actually clears your session.

## 1. Point the app at your backend

Open `src/config.js` and replace the placeholder with your real Vercel URL:

```js
export const API_BASE_URL = 'https://your-project-name.vercel.app/api';
```

If you haven't deployed to Vercel yet and want to test against your backend
running locally on your PC instead, see the commented-out example in that
same file (uses your PC's LAN IP, same one you needed for Expo itself).

## 2. Install and run

```bash
cd mb-traders-app-integrated
npm install
npx expo start
```

Scan the QR code with Expo Go, same as before.

## 3. Try it out

1. On first launch you'll land on the **Sign Up** screen (tap "Sign Up" from
   Login if it opens there first) — create an account with any name, phone
   number, and a password (6+ characters).
2. You'll be taken straight to the Home screen — browse categories, add
   items to your cart, and check out. Every step now hits your real backend.
3. Check your MongoDB Atlas dashboard (Collections tab) — you'll see your
   new user, and after placing an order, a document in the `orders`
   collection.
4. Force-close and reopen the app — you should stay logged in (the token is
   saved on-device) and your cart should still be there, since it now lives
   on the server.

## Troubleshooting

- **"Could not reach the server"** on every screen → double check
  `API_BASE_URL` in `src/config.js` is your real deployed URL (not the
  placeholder), and that `https://your-url.vercel.app/api/health` loads in a
  browser.
- **Login/Register works but products don't load** → make sure you ran
  `npm run seed` against your backend's database at least once (see the
  backend's README) — an empty database has no categories or products to show.
- **"Invalid or expired token" errors after a while** → tokens expire after
  `JWT_EXPIRES_IN` (30 days by default) — just log in again.

## What's still not wired up

- **JazzCash / Easypaisa** — selecting them at checkout is recorded as the
  payment method, but no real payment happens. That needs merchant
  integration on the backend, which is a separate step.
- **My Addresses / Payment Methods / Wishlist / Refer & Earn / Help &
  Support** in the Profile menu are still placeholders (they show a demo
  alert) — the backend has `/api/addresses` ready to go, but a full address
  book UI (add/edit/delete/pick multiple addresses) wasn't built into this
  pass to keep things focused. Say the word and we can build that screen next.
- **Push notifications, order status updates in real time, admin app** —
  none of these exist yet.

## Next steps

- Build out a proper "My Addresses" screen using the `/api/addresses`
  endpoints that already exist on the backend
- Add pull-to-refresh and better offline handling
- When you're ready for the Play Store, revisit the deployment steps from
  the very first README — nothing there has changed, this is just about
  what the app *does*, not how you ship it.
