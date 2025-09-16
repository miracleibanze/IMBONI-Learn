"use client";

import { FC } from "react";

interface ProgressProps {
  value: number;
  className?: string;
}

export const Progress: FC<ProgressProps> = ({ value, className = "" }) => {
  return (
    <div
      className={`w-full bg-gray-200 dark:bg-white/5 rounded-full overflow-hidden ${className}`}
    >
      <div
        className="bg-primary h-full rounded-full transition-all duration-300"
        style={{ width: `${value}%` }}
      />
    </div>
  );
};
