# Job Tracker Production Upgrade — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform a bare-bones React/Firebase job tracker into a production-ready SaaS-style app with email verification, dark/light theming, modern Tailwind UI, platform tracking, follow-up reminders, and deployment readiness.

**Architecture:** Keep `firebase.js` and the existing Firestore structure untouched. Rebuild all UI using Tailwind CSS v4. Add `ThemeContext` and `ToastContext` for global state. Extract Firestore logic into a `useJobs` hook. Decompose Dashboard into focused components under `components/layout`, `components/ui`, and `components/jobs`.

**Tech Stack:** React 19, Vite 8, Firebase 12, Tailwind CSS v4 (`@tailwindcss/vite`), react-router-dom 7

---

## File Map

| Status | File | Responsibility |
|---|---|---|
| MODIFY | `src/services/firebase.js` | Switch to env vars |
| MODIFY | `src/context/AuthContext.jsx` | Add `loading` state |
| MODIFY | `src/App.jsx` | Full route update |
| MODIFY | `src/main.jsx` | Add ThemeContext + ToastContext providers |
| MODIFY | `src/index.css` | Tailwind directives only |
| MODIFY | `vite.config.js` | Add Tailwind plugin + base path |
| CREATE | `.env` | Firebase env vars |
| CREATE | `.env.example` | Template for deployment |
| CREATE | `src/context/ThemeContext.jsx` | Dark/light toggle, persists to localStorage |
| CREATE | `src/context/ToastContext.jsx` | Global toast notifications |
| CREATE | `src/components/ui/Toast.jsx` | Toast renderer |
| CREATE | `src/components/ui/Button.jsx` | Reusable button variants |
| CREATE | `src/components/ui/Input.jsx` | Reusable input with label + error |
| CREATE | `src/components/ui/Badge.jsx` | Status pill component |
| CREATE | `src/components/ui/Spinner.jsx` | Loading spinner |
| CREATE | `src/components/ui/EmptyState.jsx` | Empty list placeholder |
| CREATE | `src/routes/ProtectedRoute.jsx` | Auth + verification guard |
| CREATE | `src/hooks/useJobs.js` | All Firestore job logic |
| CREATE | `src/components/layout/Navbar.jsx` | Top nav bar |
| CREATE | `src/components/jobs/JobForm.jsx` | Add job form |
| CREATE | `src/components/jobs/JobRow.jsx` | Single job table row |
| CREATE | `src/components/jobs/JobList.jsx` | Job table with header |
| REBUILD | `src/pages/Login.jsx` | Full rebuild with new UI |
| REBUILD | `src/pages/Signup.jsx` | Full rebuild + email verification |
| REBUILD | `src/pages/Dashboard.jsx` | Thin shell composing components |
| CREATE | `src/pages/ForgotPassword.jsx` | Password reset flow |
| CREATE | `src/pages/VerifyEmail.jsx` | Post-signup verification gate |

---

## Task 1: Install Tailwind CSS v4 + configure Vite + env vars

**Files:**
- Modify: `vite.config.js`
- Modify: `src/index.css`
- Create: `.env`
- Create: `.env.example`

- [ ] **Step 1: Install Tailwind CSS v4**

```bash
cd D:/job-app
npm install tailwindcss @tailwindcss/vite
```

Expected: packages added to node_modules, no errors.

- [ ] **Step 2: Update vite.config.js**

Replace the entire file with:

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: '/job-app/',
})
```

- [ ] **Step 3: Replace index.css with Tailwind directives**

Replace entire `src/index.css` with:

```css
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));
```

- [ ] **Step 4: Create .env file**

```
VITE_FIREBASE_API_KEY=AIzaSyBHglHr0OBTth9rQnoR99d0cpGKYiYgLDU
VITE_FIREBASE_AUTH_DOMAIN=job-app-95e76.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=job-app-95e76
VITE_FIREBASE_STORAGE_BUCKET=job-app-95e76.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=33333082055
VITE_FIREBASE_APP_ID=1:33333082055:web:31f079d972ad773790cbe2
VITE_UPLOAD_URL=http://localhost:5000/upload
```

- [ ] **Step 5: Create .env.example**

```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_UPLOAD_URL=
```

- [ ] **Step 6: Update firebase.js to use env vars**

Replace `src/services/firebase.js` with:

```js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
```

- [ ] **Step 7: Verify app still starts**

```bash
npm run dev
```

Expected: dev server starts, no console errors, blank page is fine at this point.

- [ ] **Step 8: Commit**

```bash
git add vite.config.js src/index.css src/services/firebase.js .env.example
git commit -m "feat: install Tailwind v4, add env vars, set /job-app base path"
```

---

## Task 2: ThemeContext — dark/light mode toggle

**Files:**
- Create: `src/context/ThemeContext.jsx`

- [ ] **Step 1: Create ThemeContext.jsx**

```jsx
import { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

export default function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(() => {
    const stored = localStorage.getItem("theme");
    return stored ? stored === "dark" : true;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("theme", isDark ? "dark" : "light");
  }, [isDark]);

  const toggleTheme = () => setIsDark((prev) => !prev);

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/context/ThemeContext.jsx
git commit -m "feat: add ThemeContext with dark/light toggle and localStorage persistence"
```

---

## Task 3: ToastContext + Toast component

**Files:**
- Create: `src/context/ToastContext.jsx`
- Create: `src/components/ui/Toast.jsx`

- [ ] **Step 1: Create ToastContext.jsx**

```jsx
import { createContext, useCallback, useContext, useState } from "react";

const ToastContext = createContext();

export const useToast = () => useContext(ToastContext);

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = "info") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <ToastContainer toasts={toasts} />
    </ToastContext.Provider>
  );
}

function ToastContainer({ toasts }) {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map((t) => (
        <Toast key={t.id} message={t.message} type={t.type} />
      ))}
    </div>
  );
}
```

- [ ] **Step 2: Create src/components/ui/Toast.jsx**

```jsx
const styles = {
  success: "bg-green-600 text-white",
  error: "bg-red-600 text-white",
  info: "bg-indigo-600 text-white",
};

const icons = {
  success: "✓",
  error: "✕",
  info: "i",
};

export default function Toast({ message, type = "info" }) {
  return (
    <div
      className={`flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg text-sm font-medium min-w-64 max-w-sm animate-in ${styles[type]}`}
    >
      <span className="flex-shrink-0 w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold">
        {icons[type]}
      </span>
      <span>{message}</span>
    </div>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add src/context/ToastContext.jsx src/components/ui/Toast.jsx
git commit -m "feat: add ToastContext and Toast component, replaces all alert() calls"
```

---

## Task 4: Reusable UI primitives

**Files:**
- Create: `src/components/ui/Button.jsx`
- Create: `src/components/ui/Input.jsx`
- Create: `src/components/ui/Badge.jsx`
- Create: `src/components/ui/Spinner.jsx`
- Create: `src/components/ui/EmptyState.jsx`

- [ ] **Step 1: Create Button.jsx**

```jsx
const variants = {
  primary:
    "bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm",
  ghost:
    "bg-transparent hover:bg-slate-700 dark:hover:bg-slate-700 hover:bg-slate-100 text-slate-300 dark:text-slate-300 text-slate-700",
  danger:
    "bg-red-600 hover:bg-red-500 text-white shadow-sm",
  outline:
    "border border-slate-600 dark:border-slate-600 border-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300",
};

export default function Button({
  children,
  variant = "primary",
  className = "",
  disabled = false,
  type = "button",
  onClick,
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-900 ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
}
```

- [ ] **Step 2: Create Input.jsx**

```jsx
export default function Input({
  label,
  error,
  type = "text",
  className = "",
  ...props
}) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label className="text-xs font-medium text-slate-400 dark:text-slate-400 text-slate-600 uppercase tracking-wide">
          {label}
        </label>
      )}
      <input
        type={type}
        className={`w-full px-3 py-2 rounded-lg text-sm bg-slate-800 dark:bg-slate-800 bg-white border ${
          error
            ? "border-red-500 focus:ring-red-500"
            : "border-slate-600 dark:border-slate-600 border-slate-300 focus:ring-indigo-500"
        } text-slate-100 dark:text-slate-100 text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:border-transparent transition-colors ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}
```

- [ ] **Step 3: Create Badge.jsx**

```jsx
const statusStyles = {
  Applied: {
    dark: "bg-[#1e3a5f] text-[#60a5fa]",
    light: "dark:bg-[#1e3a5f] dark:text-[#60a5fa] bg-[#dbeafe] text-[#1d4ed8]",
  },
  Interview: {
    dark: "bg-[#14532d] text-[#4ade80]",
    light: "dark:bg-[#14532d] dark:text-[#4ade80] bg-[#dcfce7] text-[#15803d]",
  },
  Offer: {
    dark: "bg-[#44155b] text-[#e879f9]",
    light: "dark:bg-[#44155b] dark:text-[#e879f9] bg-[#fae8ff] text-[#a21caf]",
  },
  Rejected: {
    dark: "bg-[#450a0a] text-[#f87171]",
    light: "dark:bg-[#450a0a] dark:text-[#f87171] bg-[#fee2e2] text-[#b91c1c]",
  },
  Ghosted: {
    dark: "bg-[#292524] text-[#a8a29e]",
    light: "dark:bg-[#292524] dark:text-[#a8a29e] bg-[#f5f5f4] text-[#78716c]",
  },
};

export default function Badge({ status }) {
  const style = statusStyles[status] ?? statusStyles["Applied"];
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${style.light}`}
    >
      {status}
    </span>
  );
}
```

- [ ] **Step 4: Create Spinner.jsx**

```jsx
export default function Spinner({ size = "md", className = "" }) {
  const sizes = { sm: "w-4 h-4", md: "w-8 h-8", lg: "w-12 h-12" };
  return (
    <div
      className={`animate-spin rounded-full border-2 border-slate-600 border-t-indigo-500 ${sizes[size]} ${className}`}
    />
  );
}
```

- [ ] **Step 5: Create EmptyState.jsx**

```jsx
export default function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-16 h-16 rounded-2xl bg-slate-800 dark:bg-slate-800 bg-slate-100 flex items-center justify-center mb-4">
        <svg className="w-8 h-8 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      </div>
      <h3 className="text-base font-semibold text-slate-300 dark:text-slate-300 text-slate-700 mb-1">
        No applications yet
      </h3>
      <p className="text-sm text-slate-500">
        Add your first job application using the form above.
      </p>
    </div>
  );
}
```

- [ ] **Step 6: Commit**

```bash
git add src/components/ui/
git commit -m "feat: add reusable UI primitives (Button, Input, Badge, Spinner, EmptyState)"
```

---

## Task 5: Update AuthContext + create ProtectedRoute

**Files:**
- Modify: `src/context/AuthContext.jsx`
- Create: `src/routes/ProtectedRoute.jsx`

- [ ] **Step 1: Update AuthContext.jsx to expose loading state**

Replace `src/context/AuthContext.jsx` with:

```jsx
import { createContext, useContext, useEffect, useState } from "react";
import { auth } from "../services/firebase";
import { onAuthStateChanged } from "firebase/auth";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
}
```

- [ ] **Step 2: Create src/routes/ProtectedRoute.jsx**

```jsx
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Spinner from "../components/ui/Spinner";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 dark:bg-slate-900 bg-slate-50 flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!user.emailVerified) {
    return <Navigate to="/verify-email" replace />;
  }

  return children;
}
```

- [ ] **Step 3: Commit**

```bash
git add src/context/AuthContext.jsx src/routes/ProtectedRoute.jsx
git commit -m "feat: add loading state to AuthContext, add ProtectedRoute with email verification guard"
```

---

## Task 6: Rebuild Login, Signup, ForgotPassword, VerifyEmail pages

**Files:**
- Rebuild: `src/pages/Login.jsx`
- Rebuild: `src/pages/Signup.jsx`
- Create: `src/pages/ForgotPassword.jsx`
- Create: `src/pages/VerifyEmail.jsx`

- [ ] **Step 1: Create shared auth page wrapper layout (inline in each page)**

All auth pages share this shell:
```
min-h-screen dark bg — centered card — logo — title — form
```

- [ ] **Step 2: Rebuild src/pages/Login.jsx**

```jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { auth } from "../services/firebase";
import { useToast } from "../context/ToastContext";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { user } = await signInWithEmailAndPassword(auth, email, password);
      if (!user.emailVerified) {
        await signOut(auth);
        showToast("Please verify your email before logging in.", "error");
        setLoading(false);
        return;
      }
      navigate("/dashboard");
    } catch (err) {
      showToast(err.message, "error");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 dark:bg-slate-900 bg-slate-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-indigo-600 mb-4">
            <span className="text-white font-bold text-xl">J</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 dark:text-slate-100 text-slate-900">
            Welcome back
          </h1>
          <p className="text-sm text-slate-400 mt-1">Sign in to your account</p>
        </div>

        <form
          onSubmit={handleLogin}
          className="bg-slate-800 dark:bg-slate-800 bg-white rounded-2xl p-6 shadow-xl border border-slate-700 dark:border-slate-700 border-slate-200 flex flex-col gap-4"
        >
          <Input
            label="Email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <div className="flex justify-end">
            <Link
              to="/forgot-password"
              className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              Forgot password?
            </Link>
          </div>

          <Button type="submit" disabled={loading} className="w-full mt-1">
            {loading ? "Signing in…" : "Sign in"}
          </Button>
        </form>

        <p className="text-center text-sm text-slate-400 mt-6">
          Don't have an account?{" "}
          <Link to="/signup" className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Rebuild src/pages/Signup.jsx**

```jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword, sendEmailVerification } from "firebase/auth";
import { auth } from "../services/firebase";
import { useToast } from "../context/ToastContext";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";

export default function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const handleSignup = async (e) => {
    e.preventDefault();
    if (password !== confirm) {
      showToast("Passwords do not match.", "error");
      return;
    }
    if (password.length < 6) {
      showToast("Password must be at least 6 characters.", "error");
      return;
    }
    setLoading(true);
    try {
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      await sendEmailVerification(user);
      navigate("/verify-email");
    } catch (err) {
      showToast(err.message, "error");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 dark:bg-slate-900 bg-slate-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-indigo-600 mb-4">
            <span className="text-white font-bold text-xl">J</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 dark:text-slate-100 text-slate-900">
            Create account
          </h1>
          <p className="text-sm text-slate-400 mt-1">Start tracking your job applications</p>
        </div>

        <form
          onSubmit={handleSignup}
          className="bg-slate-800 dark:bg-slate-800 bg-white rounded-2xl p-6 shadow-xl border border-slate-700 dark:border-slate-700 border-slate-200 flex flex-col gap-4"
        >
          <Input
            label="Email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            label="Password"
            type="password"
            placeholder="Min. 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Input
            label="Confirm Password"
            type="password"
            placeholder="••••••••"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
          />

          <Button type="submit" disabled={loading} className="w-full mt-1">
            {loading ? "Creating account…" : "Create account"}
          </Button>
        </form>

        <p className="text-center text-sm text-slate-400 mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Create src/pages/ForgotPassword.jsx**

```jsx
import { useState } from "react";
import { Link } from "react-router-dom";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "../services/firebase";
import { useToast } from "../context/ToastContext";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const { showToast } = useToast();

  const handleReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setSent(true);
      showToast("Reset link sent — check your inbox.", "success");
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 dark:bg-slate-900 bg-slate-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-indigo-600 mb-4">
            <span className="text-white font-bold text-xl">J</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 dark:text-slate-100 text-slate-900">
            Reset password
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {sent ? "Check your email for the reset link." : "Enter your email and we'll send a reset link."}
          </p>
        </div>

        {!sent ? (
          <form
            onSubmit={handleReset}
            className="bg-slate-800 dark:bg-slate-800 bg-white rounded-2xl p-6 shadow-xl border border-slate-700 dark:border-slate-700 border-slate-200 flex flex-col gap-4"
          >
            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Sending…" : "Send reset link"}
            </Button>
          </form>
        ) : (
          <div className="bg-slate-800 dark:bg-slate-800 bg-white rounded-2xl p-6 shadow-xl border border-slate-700 dark:border-slate-700 border-slate-200 text-center">
            <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-3">
              <span className="text-green-400 text-xl">✓</span>
            </div>
            <p className="text-slate-300 dark:text-slate-300 text-slate-700 text-sm">
              Reset email sent to <strong>{email}</strong>
            </p>
          </div>
        )}

        <p className="text-center text-sm text-slate-400 mt-6">
          <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
            ← Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Create src/pages/VerifyEmail.jsx**

```jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { sendEmailVerification, signOut } from "firebase/auth";
import { auth } from "../services/firebase";
import { useToast } from "../context/ToastContext";
import Button from "../components/ui/Button";

export default function VerifyEmail() {
  const [checking, setChecking] = useState(false);
  const [resending, setResending] = useState(false);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const checkVerification = async () => {
    setChecking(true);
    try {
      await auth.currentUser.reload();
      if (auth.currentUser.emailVerified) {
        showToast("Email verified! Welcome.", "success");
        navigate("/dashboard");
      } else {
        showToast("Not verified yet — check your inbox.", "info");
      }
    } catch {
      showToast("Could not check verification status.", "error");
    } finally {
      setChecking(false);
    }
  };

  const resendEmail = async () => {
    setResending(true);
    try {
      await sendEmailVerification(auth.currentUser);
      showToast("Verification email resent.", "success");
    } catch {
      showToast("Could not resend email. Try again shortly.", "error");
    } finally {
      setResending(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-slate-900 dark:bg-slate-900 bg-slate-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-indigo-600 mb-4">
            <span className="text-white font-bold text-xl">J</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 dark:text-slate-100 text-slate-900">
            Verify your email
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            We sent a verification link to{" "}
            <strong className="text-slate-300">{auth.currentUser?.email}</strong>
          </p>
        </div>

        <div className="bg-slate-800 dark:bg-slate-800 bg-white rounded-2xl p-6 shadow-xl border border-slate-700 dark:border-slate-700 border-slate-200 flex flex-col gap-3">
          <Button onClick={checkVerification} disabled={checking} className="w-full">
            {checking ? "Checking…" : "I've verified — continue"}
          </Button>
          <Button
            variant="outline"
            onClick={resendEmail}
            disabled={resending}
            className="w-full"
          >
            {resending ? "Sending…" : "Resend verification email"}
          </Button>
          <Button variant="ghost" onClick={handleSignOut} className="w-full">
            Sign out
          </Button>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 6: Commit**

```bash
git add src/pages/Login.jsx src/pages/Signup.jsx src/pages/ForgotPassword.jsx src/pages/VerifyEmail.jsx
git commit -m "feat: rebuild auth pages with modern UI, email verification flow, forgot password"
```

---

## Task 7: useJobs hook

**Files:**
- Create: `src/hooks/useJobs.js`

- [ ] **Step 1: Create src/hooks/useJobs.js**

```js
import { useState, useEffect, useCallback } from "react";
import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  doc,
  updateDoc,
  serverTimestamp,
  orderBy,
} from "firebase/firestore";
import { db } from "../services/firebase";

export default function useJobs(user) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchJobs = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const q = query(
        collection(db, "jobs"),
        where("userId", "==", user.uid),
        orderBy("createdAt", "desc")
      );
      const snapshot = await getDocs(q);
      setJobs(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (err) {
      setError("Failed to load jobs. Please refresh.");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const addJob = async (jobData) => {
    const newJob = {
      ...jobData,
      userId: user.uid,
      createdAt: serverTimestamp(),
    };
    const docRef = await addDoc(collection(db, "jobs"), newJob);
    setJobs((prev) => [{ id: docRef.id, ...newJob, createdAt: { toDate: () => new Date() } }, ...prev]);
  };

  const updateJobStatus = async (jobId, newStatus) => {
    await updateDoc(doc(db, "jobs", jobId), { status: newStatus });
    setJobs((prev) =>
      prev.map((j) => (j.id === jobId ? { ...j, status: newStatus } : j))
    );
  };

  return { jobs, loading, error, addJob, updateJobStatus };
}
```

- [ ] **Step 2: Commit**

```bash
git add src/hooks/useJobs.js
git commit -m "feat: add useJobs hook with fetchJobs, addJob, updateJobStatus and optimistic updates"
```

---

## Task 8: Navbar component

**Files:**
- Create: `src/components/layout/Navbar.jsx`

- [ ] **Step 1: Create src/components/layout/Navbar.jsx**

```jsx
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { auth } from "../../services/firebase";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { useToast } from "../../context/ToastContext";
import Button from "../ui/Button";

export default function Navbar() {
  const { user } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    showToast("Signed out.", "info");
    navigate("/login");
  };

  return (
    <nav className="sticky top-0 z-40 w-full bg-slate-800/80 dark:bg-slate-800/80 bg-white/80 backdrop-blur border-b border-slate-700 dark:border-slate-700 border-slate-200">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-4">
        <div className="flex items-center gap-2 flex-1">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
            <span className="text-white font-bold text-sm">J</span>
          </div>
          <span className="font-semibold text-slate-100 dark:text-slate-100 text-slate-900 text-sm">
            JobTracker
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-200 hover:bg-slate-700 dark:hover:bg-slate-700 hover:bg-slate-100 transition-colors"
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {isDark ? (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M12 7a5 5 0 100 10A5 5 0 0012 7z" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            )}
          </button>

          {user && (
            <span className="text-xs text-slate-400 hidden sm:block max-w-36 truncate">
              {user.email}
            </span>
          )}

          <Button variant="ghost" onClick={handleLogout} className="text-xs px-3 py-1.5">
            Sign out
          </Button>
        </div>
      </div>
    </nav>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/layout/Navbar.jsx
git commit -m "feat: add Navbar with logo, dark/light toggle, user email, logout"
```

---

## Task 9: JobForm component

**Files:**
- Create: `src/components/jobs/JobForm.jsx`

- [ ] **Step 1: Create src/components/jobs/JobForm.jsx**

```jsx
import { useState } from "react";
import { useToast } from "../../context/ToastContext";
import Button from "../ui/Button";
import Input from "../ui/Input";

const PLATFORMS = ["LinkedIn", "Seek", "Indeed", "Company Website", "Referral", "Other"];
const STATUSES = ["Applied", "Interview", "Offer", "Rejected", "Ghosted"];

const today = () => new Date().toISOString().split("T")[0];

export default function JobForm({ onAdd }) {
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [platform, setPlatform] = useState("LinkedIn");
  const [status, setStatus] = useState("Applied");
  const [appliedDate, setAppliedDate] = useState(today());
  const [followUpDate, setFollowUpDate] = useState("");
  const [notes, setNotes] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const selectClass =
    "w-full px-3 py-2 rounded-lg text-sm bg-slate-800 dark:bg-slate-800 bg-white border border-slate-600 dark:border-slate-600 border-slate-300 text-slate-100 dark:text-slate-100 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors";

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!company.trim() || !role.trim()) {
      showToast("Company and role are required.", "error");
      return;
    }
    setLoading(true);
    try {
      await onAdd({
        company: company.trim(),
        role: role.trim(),
        platform,
        status,
        appliedDate,
        followUpDate: followUpDate || null,
        notes: notes.trim(),
      });
      showToast("Application added!", "success");
      setCompany("");
      setRole("");
      setPlatform("LinkedIn");
      setStatus("Applied");
      setAppliedDate(today());
      setFollowUpDate("");
      setNotes("");
      setOpen(false);
    } catch {
      showToast("Failed to add application. Try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-800 dark:bg-slate-800 bg-white rounded-xl border border-slate-700 dark:border-slate-700 border-slate-200 overflow-hidden">
      <button
        onClick={() => setOpen((p) => !p)}
        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-slate-700/30 dark:hover:bg-slate-700/30 hover:bg-slate-50 transition-colors"
      >
        <span className="font-semibold text-slate-100 dark:text-slate-100 text-slate-900 text-sm">
          + Add Application
        </span>
        <svg
          className={`w-4 h-4 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <form onSubmit={handleSubmit} className="px-5 pb-5 border-t border-slate-700 dark:border-slate-700 border-slate-200 pt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <Input
              label="Company *"
              placeholder="e.g. Google"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />
            <Input
              label="Role *"
              placeholder="e.g. Software Engineer"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            />

            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-slate-400 dark:text-slate-400 text-slate-600 uppercase tracking-wide">
                Platform
              </label>
              <select value={platform} onChange={(e) => setPlatform(e.target.value)} className={selectClass}>
                {PLATFORMS.map((p) => <option key={p}>{p}</option>)}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-slate-400 dark:text-slate-400 text-slate-600 uppercase tracking-wide">
                Status
              </label>
              <select value={status} onChange={(e) => setStatus(e.target.value)} className={selectClass}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>

            <Input
              label="Applied Date"
              type="date"
              value={appliedDate}
              onChange={(e) => setAppliedDate(e.target.value)}
            />

            <Input
              label="Follow-up Date (optional)"
              type="date"
              value={followUpDate}
              onChange={(e) => setFollowUpDate(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1 mb-4">
            <label className="text-xs font-medium text-slate-400 dark:text-slate-400 text-slate-600 uppercase tracking-wide">
              Notes (optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any context about this role..."
              rows={2}
              className="w-full px-3 py-2 rounded-lg text-sm bg-slate-800 dark:bg-slate-800 bg-white border border-slate-600 dark:border-slate-600 border-slate-300 text-slate-100 dark:text-slate-100 text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors resize-none"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="ghost" type="button" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Adding…" : "Add Application"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/jobs/JobForm.jsx
git commit -m "feat: add JobForm with company, role, platform, status, dates, notes fields"
```

---

## Task 10: JobRow + JobList components

**Files:**
- Create: `src/components/jobs/JobRow.jsx`
- Create: `src/components/jobs/JobList.jsx`

- [ ] **Step 1: Create src/components/jobs/JobRow.jsx**

```jsx
import { useState } from "react";
import Badge from "../ui/Badge";

const STATUSES = ["Applied", "Interview", "Offer", "Rejected", "Ghosted"];

const avatarColors = {
  Applied: "bg-[#1e3a5f] text-[#60a5fa]",
  Interview: "bg-[#14532d] text-[#4ade80]",
  Offer: "bg-[#44155b] text-[#e879f9]",
  Rejected: "bg-[#450a0a] text-[#f87171]",
  Ghosted: "bg-[#292524] text-[#a8a29e]",
};

function isFollowUpOverdue(followUpDate, status) {
  if (!followUpDate) return false;
  if (!["Applied", "Interview"].includes(status)) return false;
  return new Date(followUpDate) <= new Date();
}

function formatDate(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-AU", { day: "numeric", month: "short" });
}

export default function JobRow({ job, onStatusChange }) {
  const [changingStatus, setChangingStatus] = useState(false);
  const overdue = isFollowUpOverdue(job.followUpDate, job.status);
  const status = job.status ?? "Applied";
  const avatarColor = avatarColors[status] ?? avatarColors["Applied"];

  const handleStatusChange = async (e) => {
    setChangingStatus(true);
    await onStatusChange(job.id, e.target.value);
    setChangingStatus(false);
  };

  return (
    <tr className={`border-b border-slate-700 dark:border-slate-700 border-slate-100 hover:bg-slate-700/20 dark:hover:bg-slate-700/20 hover:bg-slate-50 transition-colors ${overdue ? "bg-amber-950/20 dark:bg-amber-950/20" : ""}`}>
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 ${avatarColor}`}>
            {job.company?.charAt(0)?.toUpperCase() ?? "?"}
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-100 dark:text-slate-100 text-slate-900 leading-tight">
              {job.company}
            </p>
            <p className="text-xs text-slate-400 leading-tight">{job.role}</p>
          </div>
        </div>
      </td>

      <td className="px-4 py-3 hidden sm:table-cell">
        <span className="text-xs text-slate-400 bg-slate-700/50 dark:bg-slate-700/50 bg-slate-100 px-2 py-0.5 rounded-full">
          {job.platform ?? "Other"}
        </span>
      </td>

      <td className="px-4 py-3">
        <select
          value={status}
          onChange={handleStatusChange}
          disabled={changingStatus}
          className="text-xs bg-transparent border-none focus:outline-none cursor-pointer"
        >
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <div className="pointer-events-none">
          <Badge status={status} />
        </div>
      </td>

      <td className="px-4 py-3 hidden md:table-cell">
        {overdue ? (
          <span className="inline-flex items-center gap-1 text-xs text-amber-400 font-medium">
            <span>⚠</span>
            {formatDate(job.followUpDate)}
          </span>
        ) : (
          <span className="text-xs text-slate-500">
            {job.followUpDate ? formatDate(job.followUpDate) : "—"}
          </span>
        )}
      </td>

      <td className="px-4 py-3 hidden lg:table-cell text-xs text-slate-500">
        {job.appliedDate
          ? formatDate(job.appliedDate)
          : job.createdAt?.toDate
          ? formatDate(job.createdAt.toDate().toISOString().split("T")[0])
          : "—"}
      </td>
    </tr>
  );
}
```

- [ ] **Step 2: Create src/components/jobs/JobList.jsx**

```jsx
import JobRow from "./JobRow";
import EmptyState from "../ui/EmptyState";
import Spinner from "../ui/Spinner";

export default function JobList({ jobs, loading, error, onStatusChange }) {
  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner size="md" />
      </div>
    );
  }

  if (error) {
    return (
      <p className="text-center py-12 text-sm text-red-400">{error}</p>
    );
  }

  if (jobs.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="bg-slate-800 dark:bg-slate-800 bg-white rounded-xl border border-slate-700 dark:border-slate-700 border-slate-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-700 dark:border-slate-700 border-slate-200">
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wide">
                Company / Role
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wide hidden sm:table-cell">
                Platform
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wide">
                Status
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wide hidden md:table-cell">
                Follow-up
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wide hidden lg:table-cell">
                Applied
              </th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <JobRow key={job.id} job={job} onStatusChange={onStatusChange} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/jobs/JobRow.jsx src/components/jobs/JobList.jsx
git commit -m "feat: add JobRow with follow-up indicator and inline status change, add JobList table"
```

---

## Task 11: Rebuild Dashboard page

**Files:**
- Rebuild: `src/pages/Dashboard.jsx`

- [ ] **Step 1: Rebuild src/pages/Dashboard.jsx**

```jsx
import { useAuth } from "../context/AuthContext";
import useJobs from "../hooks/useJobs";
import Navbar from "../components/layout/Navbar";
import JobForm from "../components/jobs/JobForm";
import JobList from "../components/jobs/JobList";

function StatCard({ label, value, highlight }) {
  return (
    <div className={`rounded-xl p-4 border ${highlight
      ? "bg-amber-950/30 dark:bg-amber-950/30 bg-amber-50 border-amber-800/50 dark:border-amber-800/50 border-amber-200"
      : "bg-slate-800 dark:bg-slate-800 bg-white border-slate-700 dark:border-slate-700 border-slate-200"}`}
    >
      <p className={`text-xs font-medium uppercase tracking-wide mb-1 ${highlight ? "text-amber-400" : "text-slate-400"}`}>
        {label}
      </p>
      <p className={`text-2xl font-bold ${highlight ? "text-amber-300" : "text-slate-100 dark:text-slate-100 text-slate-900"}`}>
        {value}
      </p>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { jobs, loading, error, addJob, updateJobStatus } = useJobs(user);

  const today = new Date().toISOString().split("T")[0];
  const counts = jobs.reduce(
    (acc, job) => {
      const s = job.status ?? "Applied";
      if (s === "Applied") acc.applied++;
      if (s === "Interview") acc.interview++;
      if (s === "Offer") acc.offer++;
      if (
        job.followUpDate &&
        job.followUpDate <= today &&
        ["Applied", "Interview"].includes(s)
      ) acc.followUps++;
      return acc;
    },
    { applied: 0, interview: 0, offer: 0, followUps: 0 }
  );

  return (
    <div className="min-h-screen bg-slate-900 dark:bg-slate-900 bg-slate-50">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 py-8 flex flex-col gap-6">
        <div>
          <h1 className="text-xl font-bold text-slate-100 dark:text-slate-100 text-slate-900">
            My Applications
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            {jobs.length} total application{jobs.length !== 1 ? "s" : ""}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="Applied" value={counts.applied} />
          <StatCard label="Interviews" value={counts.interview} />
          <StatCard label="Offers" value={counts.offer} />
          <StatCard label="Follow-ups due" value={counts.followUps} highlight={counts.followUps > 0} />
        </div>

        <JobForm onAdd={addJob} />

        <JobList
          jobs={jobs}
          loading={loading}
          error={error}
          onStatusChange={updateJobStatus}
        />
      </main>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/pages/Dashboard.jsx
git commit -m "feat: rebuild Dashboard with stats bar, JobForm, JobList, follow-up count"
```

---

## Task 12: Update App.jsx routing + main.jsx providers

**Files:**
- Modify: `src/App.jsx`
- Modify: `src/main.jsx`

- [ ] **Step 1: Update src/App.jsx**

```jsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AuthProvider from "./context/AuthContext";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import VerifyEmail from "./pages/VerifyEmail";
import Dashboard from "./pages/Dashboard";
import ProtectedRoute from "./routes/ProtectedRoute";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter basename="/job-app">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
```

- [ ] **Step 2: Update src/main.jsx**

```jsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import ThemeProvider from "./context/ThemeContext";
import ToastProvider from "./context/ToastContext";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ThemeProvider>
      <ToastProvider>
        <App />
      </ToastProvider>
    </ThemeProvider>
  </StrictMode>
);
```

- [ ] **Step 3: Commit**

```bash
git add src/App.jsx src/main.jsx
git commit -m "feat: update routing with ProtectedRoute, all new pages, basename /job-app"
```

---

## Task 13: Fix Badge component dark/light mode (Tailwind class issue)

The `Badge.jsx` written in Task 4 uses a pattern that won't work with Tailwind — it conditionally builds class strings that mix `dark:` prefixes. Tailwind purges classes it can't statically detect. Replace with a clean approach using `data-` attributes or inline style for the color values, keeping Tailwind only for structural classes.

**Files:**
- Modify: `src/components/jobs/JobRow.jsx` (status dropdown needs visual fix)
- Modify: `src/components/ui/Badge.jsx`

- [ ] **Step 1: Rewrite Badge.jsx with safe static classes**

```jsx
export default function Badge({ status }) {
  const styles = {
    Applied: "bg-blue-900/60 text-blue-300 dark:bg-blue-900/60 dark:text-blue-300",
    Interview: "bg-green-900/60 text-green-300 dark:bg-green-900/60 dark:text-green-300",
    Offer: "bg-purple-900/60 text-purple-300 dark:bg-purple-900/60 dark:text-purple-300",
    Rejected: "bg-red-900/60 text-red-300 dark:bg-red-900/60 dark:text-red-300",
    Ghosted: "bg-stone-700/60 text-stone-400 dark:bg-stone-700/60 dark:text-stone-400",
  };
  const cls = styles[status] ?? styles["Applied"];
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${cls}`}>
      {status}
    </span>
  );
}
```

- [ ] **Step 2: Fix JobRow.jsx status column — remove duplicate badge/select overlap**

The current JobRow renders both a `<select>` and a `<Badge>` on top of each other. Replace the status `<td>` content with a clean select that looks like a badge:

```jsx
<td className="px-4 py-3">
  <select
    value={status}
    onChange={handleStatusChange}
    disabled={changingStatus}
    className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
      {
        Applied: "bg-blue-900/60 text-blue-300",
        Interview: "bg-green-900/60 text-green-300",
        Offer: "bg-purple-900/60 text-purple-300",
        Rejected: "bg-red-900/60 text-red-300",
        Ghosted: "bg-stone-700/60 text-stone-400",
      }[status] ?? "bg-blue-900/60 text-blue-300"
    }`}
  >
    {["Applied", "Interview", "Offer", "Rejected", "Ghosted"].map((s) => (
      <option key={s} value={s}>{s}</option>
    ))}
  </select>
</td>
```

- [ ] **Step 3: Commit**

```bash
git add src/components/ui/Badge.jsx src/components/jobs/JobRow.jsx
git commit -m "fix: use static Tailwind classes in Badge and JobRow status select for proper purging"
```

---

## Task 14: Final verification

- [ ] **Step 1: Run dev server and open app**

```bash
npm run dev
```

Open `http://localhost:5173/job-app/` in browser.

- [ ] **Step 2: Test auth flow**

1. Go to `/job-app/` — should redirect to `/job-app/login`
2. Click Sign up — fill email + password — submit
3. Should land on `/job-app/verify-email` with instructions
4. Check email, click verification link
5. Return to app, click "I've verified — continue"
6. Should redirect to `/job-app/dashboard`

- [ ] **Step 3: Test login flow**

1. Sign out
2. Try logging in WITHOUT verifying — should show Toast error and stay on login
3. Log in WITH verified email — should go to dashboard

- [ ] **Step 4: Test forgot password**

1. Go to login → click "Forgot password?"
2. Enter email → submit → should show success state + toast

- [ ] **Step 5: Test dashboard**

1. Add a job: fill company, role, platform, status, applied date, follow-up date → submit
2. Job should appear in the list immediately (optimistic update)
3. Change the status via the dropdown in the row — should update instantly
4. Set a follow-up date to yesterday — row should show ⚠ and amber highlight
5. Stats bar should reflect the correct counts

- [ ] **Step 6: Test theme toggle**

1. Click sun/moon icon in navbar — UI should switch between dark and light
2. Refresh page — theme should persist

- [ ] **Step 7: Run production build**

```bash
npm run build
```

Expected: no errors. Check `dist/` folder exists with `index.html`.

- [ ] **Step 8: Confirm .env is gitignored**

```bash
grep -n "\.env" .gitignore
```

Expected: `.env` appears in .gitignore output. If not, add it.

- [ ] **Step 9: Final commit**

```bash
git add .
git commit -m "feat: complete job tracker production upgrade — auth, UI, theme, job tracking"
```

---

## Deployment checklist (after plan complete)

When deploying to `manickavasan.com/job-app`:

1. Set all `VITE_FIREBASE_*` env vars in your hosting provider
2. Run `npm run build` — output is in `dist/`
3. Upload `dist/` contents to the `/job-app` directory on the server
4. Ensure the server serves `index.html` for all paths under `/job-app/*` (SPA routing)
5. Firebase Console → Authentication → Authorized domains → add `manickavasan.com`
