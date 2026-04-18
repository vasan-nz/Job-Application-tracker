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
    if (!auth.currentUser) {
      showToast("Session expired. Please sign in again.", "error");
      navigate("/login");
      return;
    }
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
    if (!auth.currentUser) {
      showToast("Session expired. Please sign in again.", "error");
      navigate("/login");
      return;
    }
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
    try {
      await signOut(auth);
    } catch {
      // proceed to login regardless
    }
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-slate-900 dark:bg-slate-900 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-indigo-600 mb-4">
            <span className="text-white font-bold text-xl">J</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 dark:text-slate-100">
            Verify your email
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            We sent a verification link to{" "}
            <strong className="text-slate-300">{auth.currentUser?.email}</strong>
          </p>
        </div>

        <div className="bg-slate-800 dark:bg-slate-800 rounded-2xl p-6 shadow-xl border border-slate-700 dark:border-slate-700 flex flex-col gap-3">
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
