import { useMemo } from "react";
import { useAuth } from "../context/AuthContext";
import useJobs from "../hooks/useJobs";
import Navbar from "../components/layout/Navbar";
import JobForm from "../components/jobs/JobForm";
import JobList from "../components/jobs/JobList";
import Spinner from "../components/ui/Spinner";

function StatCard({ label, value, highlight }) {
  return (
    <div className={`rounded-xl p-4 border ${
      highlight
        ? "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/50"
        : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700"
    }`}>
      <p className={`text-xs font-medium uppercase tracking-wide mb-1 ${
        highlight ? "text-amber-600 dark:text-amber-400" : "text-slate-500 dark:text-slate-400"
      }`}>
        {label}
      </p>
      <p className={`text-2xl font-bold ${
        highlight ? "text-amber-700 dark:text-amber-300" : "text-slate-900 dark:text-slate-100"
      }`}>
        {value}
      </p>
    </div>
  );
}

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth();
  const { jobs, loading, error, addJob, updateJobStatus } = useJobs(user);

  const today = useMemo(() => new Date().toISOString().split("T")[0], []);

  const counts = useMemo(
    () =>
      jobs.reduce(
        (acc, job) => {
          const s = job.status ?? "Applied";
          if (s === "Applied") acc.applied++;
          if (s === "Interview") acc.interview++;
          if (s === "Offer") acc.offer++;
          if (
            job.followUpDate &&
            job.followUpDate <= today &&
            ["Applied", "Interview"].includes(s)
          )
            acc.followUps++;
          return acc;
        },
        { applied: 0, interview: 0, offer: 0, followUps: 0 }
      ),
    [jobs, today]
  );

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 py-8 flex flex-col gap-6">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            My Applications
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {jobs.length} total application{jobs.length !== 1 ? "s" : ""}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="Applied" value={counts.applied} />
          <StatCard label="Interviews" value={counts.interview} />
          <StatCard label="Offers" value={counts.offer} />
          <StatCard
            label="Follow-ups due"
            value={counts.followUps}
            highlight={counts.followUps > 0}
          />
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
