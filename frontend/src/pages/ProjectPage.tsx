import React from 'react';
import { FileCode } from 'lucide-react';

export const ProjectPage: React.FC = () => {
  return (
    <div className="max-w-md mx-auto p-4 space-y-4 text-gray-900 dark:text-gray-100">
      <div className="bg-white dark:bg-[#262626] border border-gray-200 dark:border-gray-800 rounded-lg p-6 shadow-md text-center space-y-3">
        <FileCode className="w-12 h-12 text-cyan-400 mx-auto" />
        <h2 className="text-base font-bold">4.0 Final Year Project - I</h2>
        <p className="text-xs text-gray-400">
          {/* TODO: Implement Final Year Project view when specs/screenshots are provided */}
          TODO: Module specification pending in reference screenshots. Recreated layout structure.
        </p>
      </div>
    </div>
  );
};
