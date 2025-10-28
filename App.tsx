
import React, { useState, useCallback, useEffect } from 'react';
import type { IdentityKernel, Lesson, Turn, Status } from './types';
import { RsiAgentService } from './services/rsiAgentService';
import ChatPanel from './components/ChatPanel';
import KernelDisplay from './components/KernelDisplay';
import LessonsDisplay from './components/LessonsDisplay';
import StatusBar from './components/StatusBar';
import { HeaderIcon } from './components/icons';

const App: React.FC = () => {
  const [agentService] = useState(() => new RsiAgentService());
  const [identityKernel, setIdentityKernel] = useState<IdentityKernel>(agentService.getKernel());
  const [lessons, setLessons] = useState<Lesson[]>(agentService.getLessons());
  const [turns, setTurns] = useState<Turn[]>([]);
  const [status, setStatus] = useState<Status>({ reflecting: false, learning: false });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Initial greeting from the agent
    const initialTurn: Turn = {
      id: `turn_${Date.now()}`,
      stimulus: 'Initial state loaded.',
      output: 'Hello. I am a Reflective Self-Iteration Agent. How can I help you today?',
      isUser: false,
    };
    setTurns([initialTurn]);
  }, []);

  const handleInteraction = useCallback(async (rawInput: string) => {
    if (!rawInput.trim() || isLoading) return;

    setIsLoading(true);
    const userTurn: Turn = { id: `turn_user_${Date.now()}`, stimulus: rawInput, output: rawInput, isUser: true };
    setTurns(prev => [...prev, userTurn]);

    try {
      const result = await agentService.handleInteraction(rawInput, (newStatus) => {
        setStatus(prevStatus => ({ ...prevStatus, ...newStatus }));
        setIdentityKernel(agentService.getKernel());
        setLessons([...agentService.getLessons()]);
      });
      
      const agentTurn: Turn = { id: result.turn.id, stimulus: rawInput, output: result.turn.output, isUser: false };
      setTurns(prev => [...prev, agentTurn]);

    } catch (error) {
      console.error("Failed to handle interaction:", error);
      const errorTurn: Turn = { 
        id: `turn_error_${Date.now()}`, 
        stimulus: rawInput, 
        output: "Sorry, I encountered an error. Please check the console for details.", 
        isUser: false 
      };
      setTurns(prev => [...prev, errorTurn]);
    } finally {
      setIsLoading(false);
    }
  }, [agentService, isLoading]);

  return (
    <div className="flex flex-col h-screen font-sans bg-slate-900 text-slate-200">
      <header className="flex items-center p-4 border-b border-slate-700 bg-slate-800/50 backdrop-blur-sm shadow-lg">
        <HeaderIcon />
        <h1 className="ml-3 text-2xl font-bold text-slate-100">
          Reflective Self-Iteration <span className="font-light text-sky-400">Agent</span>
        </h1>
      </header>
      
      <main className="flex flex-1 overflow-hidden">
        <aside className="w-1/3 xl:w-1/4 h-full flex flex-col border-r border-slate-700 overflow-y-auto p-4 space-y-4 bg-slate-800/30">
          <KernelDisplay kernel={identityKernel} />
          <LessonsDisplay lessons={lessons} />
        </aside>
        
        <section className="flex-1 flex flex-col h-full">
          <ChatPanel turns={turns} onSendMessage={handleInteraction} isLoading={isLoading} />
          <StatusBar status={status} />
        </section>
      </main>
    </div>
  );
};

export default App;
