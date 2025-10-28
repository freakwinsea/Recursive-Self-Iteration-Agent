
import React from 'react';
import type { Lesson } from '../types';
import { BookIcon } from './icons';

interface LessonsDisplayProps {
  lessons: Lesson[];
}

const LessonsDisplay: React.FC<LessonsDisplayProps> = ({ lessons }) => {
  return (
    <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700 shadow-lg flex-1 flex flex-col min-h-0">
      <div className="flex items-center mb-3">
        <BookIcon />
        <h2 className="ml-3 text-xl font-semibold text-sky-400">Learned Lessons</h2>
      </div>
      <div className="flex-1 overflow-y-auto pr-2">
        {lessons.length === 0 ? (
          <p className="text-slate-400 text-center py-4">No lessons learned yet.</p>
        ) : (
          <ul className="space-y-3">
            {lessons.slice().reverse().map((lesson) => (
              <li key={lesson.id} className="p-3 bg-slate-700/70 rounded-md text-sm text-slate-300 border border-slate-600">
                {lesson.text}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default LessonsDisplay;
