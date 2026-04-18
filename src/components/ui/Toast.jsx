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
      className={`flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg text-sm font-medium min-w-64 max-w-sm ${styles[type]}`}
    >
      <span className="flex-shrink-0 w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold">
        {icons[type]}
      </span>
      <span>{message}</span>
    </div>
  );
}
