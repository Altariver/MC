import React, { useState, useEffect, useRef } from 'react';
import { RatioDefinition } from '../types';
import { MessageSquare, Send, Sparkles, HelpCircle, Loader2, RefreshCw } from 'lucide-react';

interface Message {
  role: 'user' | 'model';
  content: string;
}

interface RatioAdvisorChatProps {
  activeRatio: RatioDefinition;
}

export default function RatioAdvisorChat({ activeRatio }: RatioAdvisorChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Suggested tactical queries
  const presets = [
    {
      label: 'Simulate Option Legs',
      prompt: 'Can you simulate options strike legs and duration for a premium-financed tail-hedge given our current reading?',
    },
    {
      label: 'Historical Parallels',
      prompt: 'What historical macro cycles match the current deviation in this ratio? Compare it to 1998, 2008 or 2020.',
    },
    {
      label: 'Delta Neutral Strategy',
      prompt: 'Draft a delta-neutral ratio option spread structure to play mean reversion of this curve.',
    }
  ];

  // Reset chat logic when the target active ratio is switched
  useEffect(() => {
    setMessages([
      {
        role: 'model',
        content: `Greetings. I have initialized the Gemini Hedge Intelligence layer for the **${activeRatio.name}** (value: **${activeRatio.currentValue}${activeRatio.unit}** vs Average: **${activeRatio.averageValue}${activeRatio.unit}**). Selected Category: **${activeRatio.category.toUpperCase()}**.\n\nChoose an analytical preset scenario below or type a custom strategic inquiry to design sophisticated options defense overlays.`,
      },
    ]);
  }, [activeRatio]);

  // Handle messages auto scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isSending) return;

    const userMessage: Message = { role: 'user', content: textToSend };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsSending(true);

    try {
      const response = await fetch('/api/chat-ratio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ratioId: activeRatio.id,
          message: textToSend,
          chatHistory: messages.slice(1), // omit the initial welcome greeting
        }),
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setMessages(prev => [...prev, { role: 'model', content: data.response }]);
      } else {
        setMessages(prev => [
          ...prev,
          { role: 'model', content: `⚠️ Strategic response pipeline error: ${data.error || 'Server error.'}` },
        ]);
      }
    } catch (err: any) {
      setMessages(prev => [
        ...prev,
        { role: 'model', content: `⚠️ Connection loss: ${err.message || 'Check network connection.'}` },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        role: 'model',
        content: `Chat session recycled. Active: **${activeRatio.name}**. Ready for options analysis input.`,
      },
    ]);
  };

  return (
    <div className="bg-[#0c0c0e] border border-white/5 rounded-xl p-5 md:p-6 shadow-xl flex flex-col gap-4 h-[500px]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-500">
            <MessageSquare className="w-4 h-4 text-amber-400" />
          </div>
          <div>
            <h3 className="font-serif italic font-bold text-white text-base">
              Hedge Advisory AI Chat
            </h3>
            <p className="text-[10px] font-mono text-slate-500">
              Interactive session for {activeRatio.name} positioning
            </p>
          </div>
        </div>
        <button
          onClick={handleClearChat}
          title="Clear Conversation"
          className="text-slate-500 hover:text-slate-300 p-1.5 rounded-lg hover:bg-white/5 transition-all outline-none"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Messages Window */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-4 text-xs font-mono scrollbar-thin">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex flex-col max-w-[85%] ${
              msg.role === 'user' ? 'ml-auto items-end animate-fade-in' : 'mr-auto items-start'
            }`}
          >
            <span className="text-[9px] text-slate-500 mb-1 uppercase">
              {msg.role === 'user' ? 'Trader (You)' : 'Advisor (Gemini)'}
            </span>
            <div
              className={`p-3 rounded-xl leading-relaxed whitespace-pre-wrap ${
                msg.role === 'user'
                  ? 'bg-amber-500 text-black font-semibold'
                  : 'bg-[#141416] border border-white/5 text-slate-300 font-light'
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}
        {isSending && (
          <div className="flex flex-col max-w-[85%] mr-auto items-start">
            <span className="text-[9px] text-slate-500 mb-1 uppercase">Advisor (Gemini)</span>
            <div className="bg-[#141416] border border-white/5 p-3 rounded-xl flex items-center gap-2 text-slate-400 font-light">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-500" />
              <span>Simulating structural legs...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Presets Grid */}
      <div className="shrink-0 flex flex-col gap-2 pt-2 border-t border-white/5">
        <span className="text-[8px] uppercase tracking-wider text-slate-500 font-mono font-bold flex items-center gap-1">
          <HelpCircle className="w-3 h-3 text-slate-500" /> Tactical Quick Presets
        </span>
        <div className="grid grid-cols-3 gap-2">
          {presets.map((p, idx) => (
            <button
              key={idx}
              type="button"
              disabled={isSending}
              onClick={() => handleSendMessage(p.prompt)}
              className="text-[9px] font-mono py-1.5 px-2 bg-white/5 hover:bg-amber-500/10 border border-white/5 hover:border-amber-500/30 text-slate-300 hover:text-amber-300 rounded-lg transition-all text-center leading-tight truncate cursor-pointer disabled:opacity-50"
              title={p.prompt}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Custom Input */}
      <form
        onSubmit={e => {
          e.preventDefault();
          handleSendMessage(input);
        }}
        className="shrink-0 flex gap-2 border-t border-white/5 pt-3"
      >
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder={`Inquire about options protection for ${activeRatio.name}...`}
          disabled={isSending}
          className="flex-1 bg-[#141416] border border-white/5 text-xs text-white placeholder-slate-500 rounded-xl px-4 py-2.5 focus:outline-none focus:border-amber-500 transition-all font-mono"
        />
        <button
          type="submit"
          disabled={!input.trim() || isSending}
          className="bg-amber-500 hover:bg-amber-600 disabled:bg-white/5 disabled:text-slate-500 text-black px-4 rounded-xl transition-all flex items-center justify-center shrink-0 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
