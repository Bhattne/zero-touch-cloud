import { useState } from 'react';
import { motion } from 'framer-motion';

const quick = [
  ['Start Server', 'start my server'],
  ['Stop Server', 'stop my server'],
  ['Check Status', 'check server status'],
  ['Diagnose', 'why is my server slow?'],
  ['Balance Load', 'balance the load'],
];

export default function CommandPanel({ onCommand, loading }) {
  const [text, setText] = useState('');
  const [listening, setListening] = useState(false);

  const submit = () => {
    if (!text.trim() || loading) return;
    onCommand(text.trim());
    setText('');
  };

  const startVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { alert('Voice not supported in this browser. Use Edge or Chrome.'); return; }
    const r = new SR();
    r.lang = 'en-IN';
    r.interimResults = false;
    r.onstart = () => setListening(true);
    r.onend = () => setListening(false);
    r.onerror = (e) => { setListening(false); alert('Voice error: ' + e.error); };
    r.onresult = (e) => { const t = e.results[0][0].transcript; setText(t); onCommand(t); };
    r.start();
  };

  return (
    <div className="glass rounded-3xl p-6">
      <div className="flex flex-wrap gap-3 mb-5">
        {quick.map(([label, cmd]) => (
          <motion.button
            key={label}
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.95 }}
            disabled={loading}
            onClick={() => onCommand(cmd)}
            className="rounded-full border border-white/10 bg-white/5 hover:bg-white/10 text-sm text-slate-200 px-4 py-2 disabled:opacity-50"
          >
            {label}
          </motion.button>
        ))}
      </div>
      <div className="flex gap-3">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          placeholder='e.g. "start my server" or "balance the load"'
          className="flex-1 rounded-full bg-black/40 border border-white/10 px-5 py-3 text-white placeholder-slate-500 outline-none focus:border-[#7cc4ff]"
        />
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={startVoice}
          className={`w-12 h-12 rounded-full flex items-center justify-center text-lg border border-white/10 ${listening ? 'bg-red-500 animate-pulse' : 'bg-white/5 hover:bg-white/10'}`}
          title="Voice command"
        >
          🎤
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={submit}
          disabled={loading}
          className="rounded-full bg-gradient-to-r from-[#ff7a1a] to-[#ffb020] text-black font-semibold px-6 disabled:opacity-60"
        >
          {loading ? 'Processing…' : 'Send'}
        </motion.button>
      </div>
    </div>
  );
}