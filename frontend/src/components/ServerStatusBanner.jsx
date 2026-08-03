function ServerStatusBanner({ state }) {
  const config = {
    running: { color: 'bg-green-500', text: 'Server is Running', bg: 'bg-green-50', border: 'border-green-200' },
    stopped: { color: 'bg-red-500', text: 'Server is Stopped', bg: 'bg-red-50', border: 'border-red-200' },
    unknown: { color: 'bg-gray-400', text: 'Server status unknown — try "check status"', bg: 'bg-gray-50', border: 'border-gray-200' },
  };

  const { color, text, bg, border } = config[state] || config.unknown;

  return (
    <div className={`flex items-center gap-3 rounded-2xl border ${border} ${bg} px-5 py-4`}>
      <span className={`h-3 w-3 rounded-full ${color} animate-pulse`}></span>
      <span className="font-medium text-gray-700">{text}</span>
    </div>
  );
}

export default ServerStatusBanner;