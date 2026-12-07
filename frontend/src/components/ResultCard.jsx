import { motion } from 'framer-motion';

export default function ResultCard({ item }) {
  const { originalCommand, interpretedAction, result = {}, diagnosisExplanation } = item;
  const skip = ['success', 'message', 'diagnostics'];
  const extras = Object.entries(result).filter(
    ([k, v]) => !skip.includes(k) && ['string', 'number', 'boolean'].includes(typeof v)
  );

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0 }}
      whileHover={{ y: -3 }}
      className="glass rounded-2xl p-5"
    >
      <div className="text-xs text-slate-500">You said</div>
      <div className="text-white font-medium">"{originalCommand}"</div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-xs rounded-full bg-[#7cc4ff]/15 text-[#7cc4ff] px-3 py-1">
          AI understood: {interpretedAction?.action}
        </span>
        <span className={`text-xs rounded-full px-3 py-1 ${result.success === false ? 'bg-red-500/15 text-red-300' : 'bg-green-500/15 text-green-300'}`}>
          {result.success === false ? 'Failed' : 'Done'}
        </span>
      </div>

      {interpretedAction?.explanation && (
        <p className="text-slate-400 text-sm mt-3">{interpretedAction.explanation}</p>
      )}
      {result.message && <p className="text-slate-200 text-sm mt-2">{result.message}</p>}

      {extras.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {extras.map(([k, v]) => (
            <span key={k} className="text-xs rounded-lg bg-white/5 border border-white/10 px-3 py-1 text-slate-300">
              {k}: <b className="text-white">{String(v)}</b>
            </span>
          ))}
        </div>
      )}

      {diagnosisExplanation && (
        <div className={`mt-4 rounded-xl p-4 text-sm border ${diagnosisExplanation.healthy ? 'border-green-500/30 bg-green-500/10' : 'border-yellow-400/30 bg-yellow-400/10'}`}>
          <b className="text-white">{diagnosisExplanation.healthy ? 'Healthy' : 'Attention needed'}</b>
          <p className="text-slate-300 mt-1">{diagnosisExplanation.summary}</p>
          {diagnosisExplanation.suggestion && (
            <p className="text-[#ffd84d] mt-1">Suggestion: {diagnosisExplanation.suggestion}</p>
          )}
        </div>
      )}
    </motion.div>
  );
}