import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { Send, Bot, User, Mic, MicOff } from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  text: string;
}

const Chat = () => {
  const [messages, setMessages] = useState<Message[]>([{ role: 'assistant', text: 'Hi! I am TG, your TrueGreen AI assistant. How can I help you identify greenwashing today?' }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  const toggleMicDictation = () => {
    if (isListening && recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {}
      setIsListening(false);
      return;
    }

    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) {
        alert('Speech recognition is not supported in your browser.');
        return;
      }

      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = true;
      rec.lang = 'en-US';

      rec.onstart = () => setIsListening(true);
      rec.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setInput(transcript);
      };
      rec.onerror = () => setIsListening(false);
      rec.onend = () => setIsListening(false);

      recognitionRef.current = rec;
      rec.start();
    }
  };

  const sendMessage = async () => {
    if (!input.trim()) return;

    const newMessages: Message[] = [...messages, { role: 'user', text: input }];
    setMessages(newMessages);
    setInput('');
    setLoading(false);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages }),
      });
      const data = await response.json();
      setMessages([...newMessages, { role: 'assistant' as const, text: data.text }]);
    } catch (error) {
      console.error(error);
      setMessages([...newMessages, { role: 'assistant' as const, text: 'Sorry, I encountered an error.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 flex flex-col h-[500px]">
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        <Bot className="text-indigo-500" />
        GC Chatbot
      </h2>
      <div className="flex-grow overflow-y-auto mb-4 space-y-3 pr-1">
        {messages.map((m, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`p-3 rounded-2xl max-w-[82%] text-sm leading-relaxed ${
              m.role === 'user'
                ? 'bg-gradient-to-br from-indigo-500 to-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                : 'bg-white/50 dark:bg-slate-800/50 border border-white/30 dark:border-white/10 backdrop-blur-sm text-slate-700 dark:text-slate-200'
            }`}>
              {m.text}
            </div>
          </motion.div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="px-4 py-3 rounded-2xl bg-white/50 dark:bg-slate-800/50 border border-white/30 dark:border-white/10 backdrop-blur-sm text-sm text-slate-400 flex gap-1 items-center">
              <motion.span animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.2, delay: 0 }}>●</motion.span>
              <motion.span animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.2, delay: 0.2 }}>●</motion.span>
              <motion.span animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.2, delay: 0.4 }}>●</motion.span>
            </div>
          </div>
        )}
      </div>
      <div className="flex gap-2">
        <input
          className="
            flex-grow p-3 rounded-2xl outline-none text-sm
            bg-white/50 dark:bg-slate-800/50
            border border-white/40 dark:border-white/10
            backdrop-blur-sm
            placeholder:text-slate-400 dark:placeholder:text-slate-500
            focus:ring-2 focus:ring-indigo-400/50
            transition-all
          "
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          placeholder="Ask a question..."
        />
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          onClick={toggleMicDictation}
          className={`p-3 rounded-2xl transition-all border ${
            isListening
              ? 'bg-red-500 text-white border-red-400 animate-pulse'
              : 'bg-white/50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-300 border-white/40 dark:border-white/10 hover:bg-white/80'
          }`}
          title="Dictate with voice"
        >
          {isListening ? <MicOff size={18} /> : <Mic size={18} />}
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          onClick={sendMessage}
          className="p-3 bg-gradient-to-br from-indigo-500 to-indigo-600 text-white rounded-2xl hover:from-indigo-400 hover:to-indigo-500 transition-all shadow-lg shadow-indigo-500/30"
        >
          <Send size={18} />
        </motion.button>
      </div>
    </div>
  );
};

export default Chat;

