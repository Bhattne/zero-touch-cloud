import { useState } from 'react';
import VoiceButton from './VoiceButton';

function CommandInput({ onCommand, loading }) {
  const [text, setText] = useState('');

  const handleSend = () => {
    if (!text) return;
    onCommand(text);
    setText('');
  };

  return (
    <div className="flex gap-2">
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder='Try: "start my server" or "why is my server slow"'
        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
        className="flex-1 rounded-xl border border-gray-300 px-4 py-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-400"
      />
      <button
        onClick={handleSend}
        disabled={loading}
        className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-white font-medium hover:opacity-90 disabled:opacity-50 transition shadow-md"
      >
        {loading ? 'Processing...' : 'Send'}
      </button>
      <VoiceButton onTranscript={(spokenText) => onCommand(spokenText)} />
    </div>
  );
}

export default CommandInput;