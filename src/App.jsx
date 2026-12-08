import { Suspense, lazy } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'

// ─── Code Splitting with React.lazy ──────────────────────────────────────────
// Each page is split into its own JS chunk. Vite emits them as separate files
// that are only fetched when the user navigates to that route.
// This dramatically reduces the initial bundle (TTI / TBT improvement):
//   Before: all ~14 pages bundled into one chunk loaded upfront
//   After:  only HomePage + shared vendor libs loaded on first visit
//
// The <Suspense fallback={null}> wrapper is required by React when using lazy().
// `fallback={null}` means no loading spinner between route transitions
// (the existing page stays visible until the new one is ready).

const HomePage           = lazy(() => import('./pages/HomePage'))
const MovieDetailsPage   = lazy(() => import('./pages/MovieDetailsPage'))
const SearchPage         = lazy(() => import('./pages/SearchPage'))
const BlurayPage         = lazy(() => import('./pages/BlurayPage'))
const LoginPage          = lazy(() => import('./pages/LoginPage'))
const SignInPage         = lazy(() => import('./pages/SignInPage'))
const AdminPage          = lazy(() => import('./pages/AdminPage'))
const QualityBadgesPage  = lazy(() => import('./pages/QualityBadgesPage'))
const ThemeCustomizer    = lazy(() => import('./pages/ThemeCustomizer'))
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'))
const ResetPasswordPage  = lazy(() => import('./pages/ResetPasswordPage'))
const ProfilePage        = lazy(() => import('./pages/ProfilePage'))
const WatchlistPage      = lazy(() => import('./pages/WatchlistPage'))
const NotFoundPage       = lazy(() => import('./pages/NotFoundPage'))

const RootRedirect = () => {
  const token = localStorage.getItem('token')
  const skipRegister = sessionStorage.getItem('skipRegister')

  if (token || skipRegister) {
    return <Navigate to="/home" replace />
  }
  return <Navigate to="/signin" replace />
}

function App() {
  return (
    <Router>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/"                  element={<RootRedirect />} />
          <Route path="/home"              element={<HomePage />} />
          <Route path="/movie/:id"         element={<MovieDetailsPage />} />
          <Route path="/search"            element={<SearchPage />} />
          <Route path="/bluray"            element={<BlurayPage />} />
          <Route path="/login"             element={<LoginPage />} />
          <Route path="/signin"            element={<SignInPage />} />
          <Route path="/admin"             element={<AdminPage />} />
          <Route path="/badges"            element={<QualityBadgesPage />} />
          <Route path="/theme"             element={<ThemeCustomizer />} />
          <Route path="/forgot-password"   element={<ForgotPasswordPage />} />
          <Route path="/reset-password"    element={<ResetPasswordPage />} />
          <Route path="/profile/edit"      element={<ProfilePage />} />
          <Route path="/watchlist"         element={<WatchlistPage />} />
          <Route path="*"                  element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </Router>
  )
}

export default App
