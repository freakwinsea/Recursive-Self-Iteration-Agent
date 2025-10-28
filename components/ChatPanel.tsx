
import React, { useState, useRef, useEffect } from 'react';
import type { Turn } from '../types';
import { SendIcon, UserIcon, AgentIcon, LoadingIcon } from './icons';

interface ChatPanelProps {
  turns: Turn[];
  onSendMessage: (message: string) => void;
  isLoading: boolean;
}

const ChatMessage: React.FC<{ turn: Turn }> = ({ turn }) => {
  const isUser = turn.isUser;
  return (
    <div className={`flex items-start gap-4 my-4 ${isUser ? 'justify-end' : ''}`}>
      {!isUser && (
        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-sky-500/20 flex items-center justify-center border border-sky-500">
          <AgentIcon />
        </div>
      )}
      <div
        className={`max-w-xl p-4 rounded-xl shadow-md whitespace-pre-wrap ${
          isUser
            ? 'bg-indigo-600 text-white rounded-br-none'
            : 'bg-slate-700 text-slate-200 rounded-bl-none'
        }`}
      >
        {turn.output}
      </div>
      {isUser && (
        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-slate-600 flex items-center justify-center">
          <UserIcon />
        </div>
      )}
    </div>
  );
};

const ChatPanel: React.FC<ChatPanelProps> = ({ turns, onSendMessage, isLoading }) => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [turns]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      onSendMessage(input);
      setInput('');
    }
  };

  return (
    <div className="flex flex-col flex-1 h-full bg-slate-800">
      <div className="flex-1 p-6 overflow-y-auto">
        {turns.map((turn, index) => (
          <ChatMessage key={`${turn.id}-${index}`} turn={turn} />
        ))}
        {isLoading && (
            <div className="flex items-start gap-4 my-4">
                 <div className="flex-shrink-0 w-10 h-10 rounded-full bg-sky-500/20 flex items-center justify-center border border-sky-500">
                    <AgentIcon />
                </div>
                <div className="max-w-xl p-4 rounded-xl shadow-md bg-slate-700 text-slate-200 rounded-bl-none flex items-center justify-center">
                    <LoadingIcon />
                </div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="p-4 border-t border-slate-700 bg-slate-800/80">
        <form onSubmit={handleSubmit} className="flex items-center gap-4">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask the agent anything..."
            className="flex-1 px-4 py-3 bg-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 text-slate-200 placeholder-slate-400"
            disabled={isLoading}
          />
          <button
            type="submit"
            className="p-3 bg-sky-600 rounded-full hover:bg-sky-500 disabled:bg-slate-600 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-sky-500"
            disabled={isLoading || !input.trim()}
          >
            <SendIcon />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatPanel;
