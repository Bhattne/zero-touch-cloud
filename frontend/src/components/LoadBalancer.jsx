import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { API, reveal } from '../anim';

export default function LoadBalancer({ refreshKey }) {
  const [lb, setLb] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await fetch(`${API}/api/lb`);
      setLb(await r.json());
    } catch { /* backend not running */ }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, [load, refreshKey]);

  const post = async (path, body) => {
    setBusy(true);
    try {
      const r = await fetch(`${API}/api/lb/${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body || {}),
      });
      setLb(await r.json());
    } catch (e) {
      alert('Error: ' + e.message);
    } finally {
      setBusy(false);
    }
  };

  const algos = [['round_robin', 'Round Robin'], ['least_connections', 'Least Connections']];

  return (
    <div>
      <motion.h2 {...reveal} className="text-3xl font-bold text-white mb-2">Load Balancer</motion.h2>
      <motion.p {...reveal} className="text-slate-400 mb-6">
        Traffic is spread across a pool of servers. Server 1 is the real EC2 instance; the others are virtual nodes
        (in production these would be extra EC2 instances behind AWS Elastic Load Balancer).
      </motion.p>

      <motion.div {...reveal} className="glass rounded-3xl p-6">
        <div className="flex flex-wrap items-center gap-3 mb-6">
          {algos.map(([id, label]) => (
            <button
              key={id}
              onClick={() => post('algorithm', { algorithm: id })}
              className={`rounded-full px-4 py-2 text-sm border transition ${lb?.algorithm === id ? 'bg-[#7cc4ff] text-black border-[#7cc4ff] font-semibold' : 'border-white/10 text-slate-300 hover:bg-white/10'}`}
            >
              {label}
            </button>
          ))}
          <div className="flex-1" />
          <motion.button
            whileTap={{ scale: 0.95 }}
            disabled={busy}
            onClick={() => post('simulate', { count: 50 })}
            className="rounded-full bg-gradient-to-r from-[#ff7a1a] to-[#ffb020] text-black font-semibold text-sm px-5 py-2"
          >
            Send 50 requests
          </motion.button>
          <button onClick={() => post('reset')} className="rounded-full border border-white/10 text-slate-300 text-sm px-4 py-2 hover:bg-white/10">
            Reset
          </button>
        </div>

        <div className="text-sm text-slate-400 mb-4">
          Total requests handled: <b className="text-white">{lb?.totalRequests ?? 0}</b>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {(lb?.nodes || []).map((n) => (
            <motion.div
              key={n.id}
              whileHover={{ y: -6 }}
              className={`rounded-2xl p-4 border ${n.healthy ? 'border-white/10 bg-white/5' : 'border-red-500/40 bg-red-500/10'}`}
            >
              <div className="flex items-center justify-between">
                <span className="text-white font-medium text-sm">{n.name}</span>
                <span className={`w-2.5 h-2.5 rounded-full ${n.healthy ? 'bg-green-400' : 'bg-red-400'}`} />
              </div>
              <div className="mt-4 h-2 rounded-full bg-black/40 overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-[#7cc4ff] to-[#ffd84d]"
                  animate={{ width: `${n.share}%` }}
                  transition={{ duration: 0.6 }}
                />
              </div>
              <div className="flex justify-between text-xs text-slate-400 mt-2">
                <span>{n.share}% traffic</span>
                <span>{n.requests} req · {n.active} active</span>
              </div>
              <button
                onClick={() => post('toggle', { id: n.id })}
                className="mt-3 text-xs rounded-full border border-white/10 px-3 py-1 text-slate-300 hover:bg-white/10"
              >
                {n.healthy ? 'Simulate failure' : 'Recover server'}
              </button>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}