
import React from 'react';
import type { IdentityKernel } from '../types';
import { BrainIcon } from './icons';

interface KernelDisplayProps {
  kernel: IdentityKernel;
}

const KernelDisplay: React.FC<KernelDisplayProps> = ({ kernel }) => {
  return (
    <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700 shadow-lg">
      <div className="flex items-center mb-3">
        <BrainIcon />
        <h2 className="ml-3 text-xl font-semibold text-sky-400">Identity Kernel</h2>
      </div>
      <p className="text-sm text-slate-300 leading-relaxed mb-4 p-3 bg-slate-900/50 rounded-md border border-slate-600">
        {kernel.text}
      </p>
      <div className="text-xs text-slate-400 space-y-2">
        <div className="flex justify-between items-center bg-slate-700/50 p-2 rounded">
          <span className="font-bold">Version:</span>
          <span className="font-mono bg-sky-900/50 text-sky-300 px-2 py-0.5 rounded">{kernel.version}</span>
        </div>
        <div className="flex justify-between items-center bg-slate-700/50 p-2 rounded">
          <span className="font-bold">Author:</span>
          <span className="capitalize">{kernel.metadata.author}</span>
        </div>
        <div className="bg-slate-700/50 p-2 rounded">
          <p className="font-bold mb-1">Rationale:</p>
          <p className="italic">"{kernel.metadata.rationale}"</p>
        </div>
      </div>
    </div>
  );
};

export default KernelDisplay;
