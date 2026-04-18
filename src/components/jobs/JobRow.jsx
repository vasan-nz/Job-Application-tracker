import { useState } from "react";

const STATUSES = ["Applied", "Interview", "Offer", "Rejected", "Ghosted"];

const statusStyles = {
  Applied: "bg-blue-900/60 text-blue-300",
  Interview: "bg-green-900/60 text-green-300",
  Offer: "bg-purple-900/60 text-purple-300",
  Rejected: "bg-red-900/60 text-red-300",
  Ghosted: "bg-stone-700/60 text-stone-400",
};

const avatarColors = {
  Applied: "bg-blue-900/60 text-blue-300",
  Interview: "bg-green-900/60 text-green-300",
  Offer: "bg-purple-900/60 text-purple-300",
  Rejected: "bg-red-900/60 text-red-300",
  Ghosted: "bg-stone-700/60 text-stone-400",
};

function isFollowUpOverdue(followUpDate, status) {
  if (!followUpDate) return false;
  if (!["Applied", "Interview"].includes(status)) return false;
  return new Date(followUpDate) <= new Date();
}

function formatDate(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-AU", { day: "numeric", month: "short" });
}

export default function JobRow({ job, onStatusChange }) {
  const [changingStatus, setChangingStatus] = useState(false);
  const status = job.status ?? "Applied";
  const overdue = isFollowUpOverdue(job.followUpDate, status);
  const avatarColor = avatarColors[status] ?? avatarColors["Applied"];
  const statusStyle = statusStyles[status] ?? statusStyles["Applied"];

  const handleStatusChange = async (e) => {
    setChangingStatus(true);
    await onStatusChange(job.id, e.target.value);
    setChangingStatus(false);
  };

  const appliedDateStr = job.appliedDate
    ? formatDate(job.appliedDate)
    : job.createdAt?.toDate
    ? formatDate(job.createdAt.toDate().toISOString().split("T")[0])
    : "—";

  return (
    <tr className={`border-b border-slate-200 dark:border-slate-700 transition-colors ${
      overdue
        ? "bg-amber-50 dark:bg-amber-950/20"
        : "hover:bg-slate-50 dark:hover:bg-slate-700/20"
    }`}>
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 ${avatarColor}`}>
            {job.company?.charAt(0)?.toUpperCase() ?? "?"}
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-tight">
              {job.company}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-tight">{job.role}</p>
          </div>
        </div>
      </td>

      <td className="px-4 py-3 hidden sm:table-cell">
        <span className="text-xs text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700/50 px-2 py-0.5 rounded-full">
          {job.platform ?? "Other"}
        </span>
      </td>

      <td className="px-4 py-3">
        <select
          value={status}
          onChange={handleStatusChange}
          disabled={changingStatus}
          className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-60 ${statusStyle}`}
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </td>

      <td className="px-4 py-3 hidden md:table-cell">
        {overdue ? (
          <span className="inline-flex items-center gap-1 text-xs text-amber-500 dark:text-amber-400 font-medium">
            <span>⚠</span>
            {formatDate(job.followUpDate)}
          </span>
        ) : (
          <span className="text-xs text-slate-400 dark:text-slate-500">
            {job.followUpDate ? formatDate(job.followUpDate) : "—"}
          </span>
        )}
      </td>

      <td className="px-4 py-3 hidden lg:table-cell text-xs text-slate-400 dark:text-slate-500">
        {appliedDateStr}
      </td>
    </tr>
  );
}
