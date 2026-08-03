function StatusCard({ data }) {
  const { originalCommand, interpretedAction, result, diagnosisExplanation } = data;
  const isSuccess = result?.success !== false;

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-3">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-gray-400 uppercase tracking-wide">You said</p>
          <p className="text-gray-800 font-medium">"{originalCommand}"</p>
        </div>
        <span
          className={`text-xs font-semibold px-3 py-1 rounded-full ${
            isSuccess ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}
        >
          {isSuccess ? 'Success' : 'Failed'}
        </span>
      </div>

      <div className="flex flex-wrap gap-2 items-center">
        <span className="text-xs text-gray-400 uppercase tracking-wide">AI understood:</span>
        <span className="text-xs font-mono bg-indigo-50 text-indigo-700 px-2 py-1 rounded-md">
          {interpretedAction?.action}
        </span>
      </div>

      <p className="text-sm text-gray-500 italic">{interpretedAction?.explanation}</p>

      <div className="border-t border-gray-100 pt-3">
        <p className="text-sm text-gray-700">{result?.message}</p>
        {result?.cpu && (
          <p className="text-xs text-gray-400 mt-1">
            CPU: {result.cpu} {result?.storage && `| Storage: ${result.storage}`}
          </p>
        )}
        {result?.estimatedCost && (
          <p className="text-xs text-gray-400">Estimated cost: {result.estimatedCost}</p>
        )}
      </div>

      {diagnosisExplanation && (
        <div
          className={`rounded-xl p-4 border ${
            diagnosisExplanation.healthy
              ? 'bg-green-50 border-green-200'
              : 'bg-amber-50 border-amber-200'
          }`}
        >
          <p className="text-xs font-semibold uppercase tracking-wide mb-1 text-gray-500">
            🩺 AI Diagnosis
          </p>
          <p className="text-sm text-gray-700">{diagnosisExplanation.summary}</p>
          {diagnosisExplanation.suggestion && (
            <p className="text-sm text-gray-600 mt-2">
              <span className="font-medium">Suggestion:</span> {diagnosisExplanation.suggestion}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default StatusCard;