export default function Badge({ status }) {
  const styles = {
    Applied: "bg-blue-900/60 text-blue-300",
    Interview: "bg-green-900/60 text-green-300",
    Offer: "bg-purple-900/60 text-purple-300",
    Rejected: "bg-red-900/60 text-red-300",
    Ghosted: "bg-stone-700/60 text-stone-400",
  };
  const cls = styles[status] ?? styles["Applied"];
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${cls}`}>
      {status}
    </span>
  );
}
