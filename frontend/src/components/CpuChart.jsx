import { useState, useEffect } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { API } from '../anim';

const fmt = (t) => {
  const d = new Date(t);
  return isNaN(d) ? String(t ?? '') : d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

export default function CpuChart() {
  const [data, setData] = useState([]);
  const [error, setError] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const r = await fetch(`${API}/api/metrics`);
        const j = await r.json();
        setData(
          (j.history || []).map((h) => ({
            time: fmt(h.time ?? h.timestamp ?? h.Timestamp ?? h.label),
            cpu: Number(h.cpu ?? h.value ?? h.average ?? h.Average ?? 0),
          }))
        );
        setError(false);
      } catch {
        setError(true);
      }
    };
    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, []);

  if (error) return <p className="text-slate-400 text-sm">Could not load metrics. Is the backend running?</p>;
  if (!data.length) return <p className="text-slate-400 text-sm">No CPU data yet. Start the server and wait a few minutes.</p>;

  return (
    <div style={{ width: '100%', height: 280 }}>
      <ResponsiveContainer>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="cpuFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7cc4ff" stopOpacity={0.5} />
              <stop offset="100%" stopColor="#7cc4ff" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
          <XAxis dataKey="time" stroke="#64748b" fontSize={12} />
          <YAxis stroke="#64748b" fontSize={12} unit="%" />
          <Tooltip contentStyle={{ background: '#12161d', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff' }} />
          <Area type="monotone" dataKey="cpu" stroke="#ffd84d" strokeWidth={2} fill="url(#cpuFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}