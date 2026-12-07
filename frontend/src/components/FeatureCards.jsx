import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { reveal } from '../anim';

const cards = [
  {
    id: 'voice',
    title: 'Voice & Text Control',
    short: 'Say it. Cloud does it.',
    long: 'Speak or type commands like "start my server". Gemini converts plain English into a structured JSON action, and the backend runs it on AWS EC2 through the AWS SDK.',
    points: ['Natural language + voice input', 'LLM output is structured JSON', 'Keyword fallback if the LLM is slow'],
    bg: 'radial-gradient(circle at 25% 25%, #ffd84d 0%, transparent 50%), radial-gradient(circle at 75% 75%, #7cc4ff 0%, transparent 55%), #141922',
  },
  {
    id: 'monitor',
    title: 'Monitoring & Diagnosis',
    short: 'Know what is wrong, simply.',
    long: 'CPU metrics are pulled live from AWS CloudWatch. Ask "why is my server slow?" and the system checks instance health, then explains the result in simple language.',
    points: ['Live CloudWatch CPU graph', 'EC2 system and instance status checks', 'AI explanation with a suggested fix'],
    bg: 'radial-gradient(circle at 70% 30%, #7cc4ff 0%, transparent 55%), radial-gradient(circle at 20% 80%, #bcd4e6 0%, transparent 45%), #141922',
  },
  {
    id: 'lb',
    title: 'Smart Load Balancing',
    short: 'Traffic spread, no overload.',
    long: 'Incoming requests are distributed across a server pool using Round Robin or Least Connections. If a server fails, traffic is automatically routed to the healthy ones.',
    points: ['Round Robin and Least Connections', 'Automatic failover on unhealthy nodes', 'Production path: AWS Elastic Load Balancer'],
    bg: 'radial-gradient(circle at 30% 70%, #ff7a1a 0%, transparent 50%), radial-gradient(circle at 75% 25%, #ffd84d 0%, transparent 45%), #141922',
  },
];

export default function FeatureCards() {
  const [sel, setSel] = useState(null);
  const selected = cards.find((c) => c.id === sel);

  return (
    <>
      <div className="grid md:grid-cols-3 gap-6">
        {cards.map((c, i) => (
          <motion.div
            key={c.id}
            {...reveal}
            transition={{ ...reveal.transition, delay: i * 0.12 }}
          >
            <motion.div
              layoutId={`card-${c.id}`}
              onClick={() => setSel(c.id)}
              whileHover={{ y: -12, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="cursor-pointer rounded-3xl overflow-hidden glass h-80 flex flex-col justify-end relative"
              style={{ background: c.bg }}
            >
              <div className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-black/50 flex items-center justify-center text-white">↗</div>
              <div className="m-4 rounded-2xl bg-black/50 backdrop-blur p-4">
                <h3 className="text-white font-semibold text-lg">{c.title}</h3>
                <p className="text-slate-300 text-sm mt-1">{c.short}</p>
              </div>
            </motion.div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSel(null)}
          >
            <motion.div
              layoutId={`card-${selected.id}`}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl rounded-3xl overflow-hidden border border-white/10"
              style={{ background: selected.bg }}
            >
              <div className="bg-black/60 backdrop-blur p-8">
                <div className="flex justify-between items-start">
                  <h3 className="text-2xl font-bold text-white">{selected.title}</h3>
                  <button onClick={() => setSel(null)} className="text-slate-300 hover:text-white text-xl">✕</button>
                </div>
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="text-slate-300 mt-4 leading-relaxed">
                  {selected.long}
                </motion.p>
                <ul className="mt-5 space-y-2">
                  {selected.points.map((p, i) => (
                    <motion.li
                      key={p}
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.25 + i * 0.1 }}
                      className="text-slate-200 text-sm flex gap-2"
                    >
                      <span className="text-[#ffd84d]">●</span> {p}
                    </motion.li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}