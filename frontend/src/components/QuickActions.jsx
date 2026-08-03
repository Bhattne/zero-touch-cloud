function QuickActions({ onCommand, loading }) {
  const actions = [
    { label: '▶ Start Server', command: 'start my server', color: 'bg-emerald-500 hover:bg-emerald-600' },
    { label: '⏹ Stop Server', command: 'stop my server', color: 'bg-rose-500 hover:bg-rose-600' },
    { label: '📊 Check Status', command: 'check status', color: 'bg-sky-500 hover:bg-sky-600' },
    { label: '🩺 Diagnose', command: 'diagnose my server', color: 'bg-violet-500 hover:bg-violet-600' },
  ];

  return (
    <div className="flex flex-wrap gap-2">
      {actions.map((action) => (
        <button
          key={action.command}
          onClick={() => onCommand(action.command)}
          disabled={loading}
          className={`${action.color} text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-sm transition disabled:opacity-50`}
        >
          {action.label}
        </button>
      ))}
    </div>
  );
}

export default QuickActions;