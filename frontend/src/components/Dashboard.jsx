import { useState, useEffect, useCallback } from 'react';
import CommandInput from './CommandInput';
import StatusCard from './StatusCard';
import ServerStatusBanner from './ServerStatusBanner';
import QuickActions from './QuickActions';
import CpuChart from './CpuChart';

function Dashboard() {
  const [history, setHistory] = useState([]);
  const [serverState, setServerState] = useState('unknown');
  const [loading, setLoading] = useState(false);

  const handleNewResult = (data) => {
    setHistory((prev) => [data, ...prev]);

    const action = data.interpretedAction?.action;
    if (action === 'start_server') setServerState('running');
    if (action === 'stop_server') setServerState('stopped');
    if ((action === 'check_status' || action === 'diagnose_server') && data.result?.message) {
      if (data.result.message.toLowerCase().includes('running')) setServerState('running');
      else if (data.result.message.toLowerCase().includes('stopped')) setServerState('stopped');
    }
  };

  const sendCommand = useCallback(async (commandText) => {
    if (!commandText) return;
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/command', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: commandText }),
      });
      const data = await response.json();
      handleNewResult(data);
    } catch (error) {
      alert('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <div className="space-y-6">
      <ServerStatusBanner state={serverState} />

      <CpuChart serverState={serverState} />

      <div className="bg-white rounded-2xl shadow-md border border-gray-200 p-6">
        <QuickActions onCommand={sendCommand} loading={loading} />
        <div className="mt-4">
          <CommandInput onCommand={sendCommand} loading={loading} />
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-3">Command History</h2>
        {history.length === 0 && (
          <div className="text-center text-gray-400 py-10 bg-white rounded-2xl border border-dashed border-gray-300">
            No commands yet. Try typing something above 👆
          </div>
        )}
        <div className="space-y-3">
          {history.map((item, index) => (
            <StatusCard key={index} data={item} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;