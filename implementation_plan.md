# Implementation Plan - Smooth Auth Redirect from Home to Sign In

This plan details how we will implement a smooth authentication routing check on the MovieRanger home page. When a user opens the application (`/` or `/home`), the home page will load and display first. If the system detects that the user is not logged in (no active session in `localStorage`), it will smoothly and quickly transition them to the Sign In page (`/signin`) after a short delay.

## Proposed Changes

---

### Home Page Routing

#### [MODIFY] [HomePage.jsx](file:///d:/Projects/MovieRanger/src/pages/HomePage.jsx)
- Import `useNavigate` from `react-router-dom`.
- Add a routing check inside a `useEffect` hook:
  - Check if the user is authenticated (checks `user` key in `localStorage`).
  - If the user is **not** logged in, schedule a redirection to `/signin` after a brief, smooth delay (e.g., 2000ms), giving the home page time to load its skeleton states and show the initial layout first.
  - If the user is logged in, they remain on the home page as normal.

---

## Verification Plan

### Automated Tests
- Run `npm run build` to confirm production bundle compiles cleanly.

### Manual Verification
- Clear `localStorage` (simulating a guest user) and navigate to `/`.
- Verify that the home page loading skeleton shows first, and then it smoothly and quickly redirects to `/signin`.
- Log in, navigate to `/`, and verify that you stay on the home page without any redirects.
