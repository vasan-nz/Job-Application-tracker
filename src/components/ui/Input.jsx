export default function Input({
  label,
  error,
  type = "text",
  className = "",
  ...props
}) {
  const inputId = props.id ?? (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label
          htmlFor={inputId}
          className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        type={type}
        className={`w-full px-3 py-2 rounded-lg text-sm bg-white dark:bg-slate-800 border ${
          error
            ? "border-red-500 focus:ring-red-500"
            : "border-slate-300 dark:border-slate-600 focus:ring-indigo-500"
        } text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:border-transparent transition-colors ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}
