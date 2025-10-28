
import React from 'react';
import type { Status } from '../types';
import { ThinkingIcon, LearningIcon } from './icons';

interface StatusBarProps {
  status: Status;
}

const StatusBar: React.FC<StatusBarProps> = ({ status }) => {
  return (
    <div className="flex items-center gap-6 p-2 px-4 border-t border-slate-700 bg-slate-900 text-xs text-slate-400">
      <div className="flex items-center gap-2">
        <div className={`w-3 h-3 rounded-full transition-colors ${status.reflecting ? 'bg-yellow-400 animate-pulse' : 'bg-slate-600'}`}></div>
        <ThinkingIcon />
        <span>Reflecting...</span>
      </div>
      <div className="flex items-center gap-2">
        <div className={`w-3 h-3 rounded-full transition-colors ${status.learning ? 'bg-green-400 animate-pulse' : 'bg-slate-600'}`}></div>
        <LearningIcon />
        <span>Learning...</span>
      </div>
    </div>
  );
};

export default StatusBar;
