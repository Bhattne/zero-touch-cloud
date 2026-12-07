import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { API, reveal } from '../anim';
import FeatureCards from './FeatureCards';
import CommandPanel from './CommandPanel';
import ResultCard from './ResultCard';
import CpuChart from './CpuChart';
import LoadBalancer from './LoadBalancer';

const links = [
  ['Home', '#home'],
  ['Features', '#features'],
  ['Console', '#console'],
  ['Load Balancer', '#balancer'],
  ['Metrics', '#metrics'],
];

const stateColor = {
  running: '#4ade80',
  pending: '#ffd84d',
  stopping: '#ffd84d',
  stopped: '#f87171',
  unknown: '#94a3b8',
};

export default function Dashboard() {
  const [history, setHistory] = useState([]);
  const [serverState, setServerState] = useState('unknown');
  const [loading, setLoading] = useState(false);

  const handleNewResult = (data) => {
    setHistory((h) => [data, ...h]);
    const a = data.interpretedAction?.action;
    const r = data.result || {};
    const s = r.state || r.instanceState;
    if (s) setServerState(s);
    else if (a === 'start_server') setServerState('pending');
    else if (a === 'stop_server') setServerState('stopping');
  };
const getCode = () => {
  let c = sessionStorage.getItem('vox_code');
  if (c === null) {
    c = window.prompt('Enter access code (leave empty if none)') || '';
    sessionStorage.setItem('vox_code', c);
  }
  return c;
};
  const sendCommand = useCallback(async (commandText) => {
    if (!commandText) return;
    setLoading(true);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      const response = await fetch(`${API}/api/command`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-access-code': getCode() },
        body: JSON.stringify({ text: commandText }),
        signal: controller.signal,
      });
      const data = await response.json();
      if (response.status === 401) sessionStorage.removeItem('vox_code');
      if (data.error) alert('Error: ' + data.error);
      else handleNewResult(data);
    } catch (error) {
      alert(error.name === 'AbortError' ? 'Request took too long. Please try again.' : 'Error: ' + error.message);
    } finally {
      clearTimeout(timer);
      setLoading(false);
    }
  }, []);

  const color = stateColor[serverState] || stateColor.unknown;

  return (
    <div className="min-h-screen relative overflow-x-hidden">
      <div className="fixed inset-0 -z-10 glow-bg" />

      {/* Floating navbar */}
      <motion.nav
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="sticky top-4 z-40 mx-auto max-w-5xl glass rounded-full px-6 py-3 flex items-center justify-between mt-4"
      >
        <span className="font-bold tracking-wide text-white">
          Vox<span className="text-[#ffb020]">Cloud</span>
        </span>
        <div className="hidden md:flex gap-7 text-sm text-slate-300">
          {links.map(([name, href]) => (
            <a key={name} href={href} className="hover:text-white transition">{name}</a>
          ))}
        </div>
        <a
          href="#console"
          className="rounded-full bg-gradient-to-r from-[#ff7a1a] to-[#ffb020] text-black text-sm font-semibold px-4 py-2 hover:scale-105 transition"
        >
          Open Console →
        </a>
      </motion.nav>

      {/* Hero */}
      <section id="home" className="max-w-5xl mx-auto px-6 pt-24 pb-16 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 text-xs text-slate-300 mb-6">
            <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: color }} />
            Server: <b style={{ color }}>{serverState}</b>
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold text-white leading-tight">
            Talk to your <span className="bg-gradient-to-r from-[#7cc4ff] to-[#ffd84d] bg-clip-text text-transparent">cloud</span>.
          </h1>
          <p className="mt-5 text-slate-400 max-w-2xl mx-auto text-lg">
            Zero-touch cloud infrastructure management. Speak or type in plain English,
            and an LLM turns it into real AWS actions.
          </p>
        </motion.div>
      </section>

      {/* Feature cards */}
      <section id="features" className="max-w-5xl mx-auto px-6 pb-24">
        <FeatureCards />
      </section>

      {/* Console */}
      <section id="console" className="max-w-5xl mx-auto px-6 pb-24">
        <motion.h2 {...reveal} className="text-3xl font-bold text-white mb-2">Command Console</motion.h2>
        <motion.p {...reveal} className="text-slate-400 mb-6">Type, click, or use the mic. Try "why is my server slow?"</motion.p>
        <motion.div {...reveal}>
          <CommandPanel onCommand={sendCommand} loading={loading} />
        </motion.div>
        <div className="mt-6 space-y-4">
          <AnimatePresence initial={false}>
            {history.map((item, i) => (
              <ResultCard key={history.length - i} item={item} />
            ))}
          </AnimatePresence>
        </div>
      </section>

      {/* Load balancer */}
      <section id="balancer" className="max-w-5xl mx-auto px-6 pb-24">
        <LoadBalancer refreshKey={history.length} />
      </section>

      {/* Metrics */}
      <section id="metrics" className="max-w-5xl mx-auto px-6 pb-24">
        <motion.h2 {...reveal} className="text-3xl font-bold text-white mb-6">Live CPU Metrics</motion.h2>
        <motion.div {...reveal} className="glass rounded-3xl p-6">
          <CpuChart />
        </motion.div>
      </section>

      <footer className="text-center text-slate-500 text-sm pb-10">
        VoxCloud · Zero-Touch Cloud Infrastructure Management using LLMs
      </footer>
    </div>
  );
}