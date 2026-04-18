# Job Tracker — Production Upgrade Design
**Date:** 2026-04-18
**Status:** Approved

## Overview

Upgrade a working but bare-bones React/Firebase job tracker into a production-ready SaaS-style app. The Firebase layer (auth + Firestore) stays untouched. Everything else gets rebuilt cleanly.

---

## Visual Design

- **Theme:** Dark (slate/indigo) as default, with a light mode toggle persisted to localStorage
- **Accent color:** Indigo (`#6366f1`)
- **Styling:** Tailwind CSS (utility-first, handles dark: prefix natively)
- **Typography:** System font stack — clean, no custom font load needed
- **Layout:** Top navigation bar (logo left, theme toggle + user email + logout right)
- **Job display:** Compact list rows (company avatar letter, company, role, status badge, date)

---

## File Structure

```
src/
  components/
    layout/
      Navbar.jsx          ← top nav with logo, theme toggle, user info, logout
    ui/
      Button.jsx          ← primary / ghost / danger variants
      Input.jsx           ← label + error message support
      Badge.jsx           ← status pill: Applied / Interview / Offer / Rejected
      Toast.jsx           ← non-blocking notification, replaces all alert()
      EmptyState.jsx      ← empty job list placeholder
      Spinner.jsx         ← loading indicator
    jobs/
      JobForm.jsx         ← add job form (company, role, status dropdown)
      JobList.jsx         ← renders table header + JobRow list
      JobRow.jsx          ← single row: avatar, company, role, badge, date
  context/
    AuthContext.jsx       ← KEEP + add loading state to prevent auth flicker
    ThemeContext.jsx      ← NEW: dark/light toggle, persists to localStorage
  hooks/
    useJobs.js            ← all Firestore read/write logic (fetchJobs, addJob)
  pages/
    Login.jsx             ← rebuilt with Input/Button/Toast
    Signup.jsx            ← rebuilt, redirects to VerifyEmail after signup
    ForgotPassword.jsx    ← NEW: sends Firebase password reset email
    VerifyEmail.jsx       ← NEW: shown post-signup, polls for verification
    Dashboard.jsx         ← thin shell: Navbar + stats + JobForm + JobList
  routes/
    ProtectedRoute.jsx    ← blocks unauthed OR unverified users
  services/
    firebase.js           ← KEEP as-is (no changes)
  App.jsx                 ← updated routing with ProtectedRoute
  main.jsx                ← KEEP
  index.css               ← Tailwind directives only
```

---

## Auth Flow

### Signup
1. User fills email + password → `createUserWithEmailAndPassword`
2. Immediately call `sendEmailVerification(user)`
3. Redirect to `/verify-email` page
4. `/verify-email` page shows instructions + a "Resend email" button + "Check again" button
5. "Check again" calls `user.reload()` then checks `emailVerified` — if true, redirects to `/dashboard`

### Login
1. User fills email + password → `signInWithEmailAndPassword`
2. If `user.emailVerified === false` → show Toast error, sign out immediately, block access
3. If verified → navigate to `/dashboard`

### Forgot Password
1. `/forgot-password` page with email input
2. Calls `sendPasswordResetEmail(auth, email)`
3. Shows success Toast: "Reset link sent — check your inbox"
4. Link back to Login

### Protected Route
- Wraps `/dashboard`
- If `loading` (auth not resolved yet) → show full-page Spinner
- If no `user` → redirect to `/login`
- If `user.emailVerified === false` → redirect to `/verify-email`

### AuthContext changes
- Add `loading` state (true until `onAuthStateChanged` fires once)
- Expose: `{ user, loading }`

---

## Dashboard Layout

```
┌─────────────────────────────────────────────────────┐
│  [J] JobTracker        [☀/🌙]  user@email  [Logout] │  ← Navbar
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐          │
│  │ Applied  │  │Interviews│  │  Offers  │          │  ← Stats row
│  │    12    │  │    4     │  │    1     │          │
│  └──────────┘  └──────────┘  └──────────┘          │
│                                                     │
│  ┌─────────────────────────────────────────────┐   │
│  │ Company  │  Role  │  Status  │  [Add Job]   │   │  ← JobForm
│  └─────────────────────────────────────────────┘   │
│                                                     │
│  ┌─────────────────────────────────────────────┐   │
│  │ [G] Google    Software Engineer  Applied Apr10│  │  ← JobList
│  │ [A] Amazon    Frontend Dev      Interview Apr8│  │
│  │ [M] Meta      React Developer   Offer    Apr5 │  │
│  └─────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
```

---

## Data Model

Firestore collection: `jobs`

```js
{
  userId: string,           // auth.currentUser.uid
  company: string,
  role: string,
  status: 'Applied' | 'Interview' | 'Offer' | 'Rejected' | 'Ghosted',
  platform: 'LinkedIn' | 'Seek' | 'Indeed' | 'Company Website' | 'Referral' | 'Other',
  appliedDate: string,      // ISO date string e.g. "2026-04-18"
  followUpDate: string | null,  // date to follow up — drives visual reminder indicator
  notes: string,            // optional free-text notes
  createdAt: Timestamp
}
```

Backward compatibility: existing docs without `status`, `platform`, `appliedDate`, `followUpDate`, or `notes` render safely — missing fields fall back to display defaults (`'Applied'`, `'Other'`, `createdAt` date, `null`, `''`).

---

## useJobs Hook

```
useJobs(user) returns: { jobs, loading, error, addJob, updateJobStatus }
```

- Fetches jobs once on mount (or when user changes)
- `addJob` optimistically updates local state, then writes to Firestore
- `updateJobStatus(jobId, newStatus)` updates status in Firestore + local state
- No re-fetch after mutations — local state update only
- Error state exposed for display

---

## Follow-Up Reminder System

- No push/email notifications — visual indicators only (no backend required)
- Jobs where `followUpDate <= today` AND status is `Applied` or `Interview` show a **"Follow up"** amber highlight on the row
- Dashboard stats bar gains a **"Follow ups due"** count badge in amber
- Clicking a row (future: modal) — for now, status can be changed inline via a dropdown on the row

## Platform Options

`LinkedIn` | `Seek` | `Indeed` | `Company Website` | `Referral` | `Other`

Shown as a select dropdown in JobForm. Displayed as a small text label in JobRow.

## JobForm Fields

| Field | Type | Required |
|---|---|---|
| Company | text input | yes |
| Role | text input | yes |
| Platform | select dropdown | yes |
| Status | select dropdown | yes (default: Applied) |
| Applied Date | date input | yes (default: today) |
| Follow-up Date | date input | no |
| Notes | textarea | no |

## Dashboard Stats Bar

```
[ Applied: 12 ]  [ Interviews: 4 ]  [ Offers: 1 ]  [ Follow-ups due: 3 ]
```

## Status Badge Colors

| Status | Dark bg | Dark text | Light bg | Light text |
|---|---|---|---|---|
| Applied | `#1e3a5f` | `#60a5fa` | `#dbeafe` | `#1d4ed8` |
| Interview | `#14532d` | `#4ade80` | `#dcfce7` | `#15803d` |
| Offer | `#44155b` | `#e879f9` | `#fae8ff` | `#a21caf` |
| Rejected | `#450a0a` | `#f87171` | `#fee2e2` | `#b91c1c` |
| Ghosted | `#292524` | `#a8a29e` | `#f5f5f4` | `#78716c` |

---

## Toast System

- Single `ToastContext` with `showToast(message, type)` — types: `success`, `error`, `info`
- Toast renders in top-right, auto-dismisses after 3s
- Replaces every `alert()` call in the app

---

## Deployment Readiness

- Firebase config keys moved to `.env` file as `VITE_FIREBASE_*` variables
- Backend upload URL moved to `VITE_UPLOAD_URL` env var
- `vite.config.js` gets `base: '/job-app/'` for subpath hosting at `manickavasan.com/job-app`
- `.gitignore` already has `.env` — confirm before deploy

---

## Job List Display (Updated)

Each row shows:
```
[Avatar] Company     Role            Platform   Status Badge   Follow-up date   Applied date
[G]      Google      Software Eng.   LinkedIn   [Applied]      ⚠ Apr 20         Apr 10
[A]      Amazon      Frontend Dev    Seek       [Interview]    —                Apr 8
```

- Avatar = first letter of company, colored by status
- Follow-up date shows ⚠ amber icon if overdue
- Status badge is a clickable dropdown to change status inline

## Out of Scope

- File upload backend (keep existing localhost reference, just env-var the URL)
- Delete job (can be added as next iteration)
- Push/email notifications for follow-ups
- Kanban board view
- Redux or complex state management
