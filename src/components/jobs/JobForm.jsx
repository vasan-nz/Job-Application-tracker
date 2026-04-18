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
    "w-full px-3 py-2 rounded-lg text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors";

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
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
      <button
        onClick={() => setOpen((p) => !p)}
        aria-expanded={open}
        aria-controls="job-form-body"
        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors"
      >
        <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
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
        <form id="job-form-body" onSubmit={handleSubmit} className="px-5 pb-5 border-t border-slate-200 dark:border-slate-700 pt-4">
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
              <label htmlFor="platform" className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                Platform
              </label>
              <select id="platform" value={platform} onChange={(e) => setPlatform(e.target.value)} className={selectClass}>
                {PLATFORMS.map((p) => <option key={p}>{p}</option>)}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="status" className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                Status
              </label>
              <select id="status" value={status} onChange={(e) => setStatus(e.target.value)} className={selectClass}>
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
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">
              Notes (optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any context about this role..."
              rows={2}
              className="w-full px-3 py-2 rounded-lg text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors resize-none"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="ghost" type="button" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Adding\u2026" : "Add Application"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
