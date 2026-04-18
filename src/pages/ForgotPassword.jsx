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
    <div className="min-h-screen bg-slate-900 dark:bg-slate-900 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-indigo-600 mb-4">
            <span className="text-white font-bold text-xl">J</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100 dark:text-slate-100">
            Reset password
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {sent ? "Check your email for the reset link." : "Enter your email and we'll send a reset link."}
          </p>
        </div>

        {!sent ? (
          <form
            onSubmit={handleReset}
            className="bg-slate-800 dark:bg-slate-800 rounded-2xl p-6 shadow-xl border border-slate-700 dark:border-slate-700 flex flex-col gap-4"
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
          <div className="bg-slate-800 dark:bg-slate-800 rounded-2xl p-6 shadow-xl border border-slate-700 dark:border-slate-700 text-center">
            <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-3">
              <span className="text-green-400 text-xl">✓</span>
            </div>
            <p className="text-slate-300 dark:text-slate-300 text-sm">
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
