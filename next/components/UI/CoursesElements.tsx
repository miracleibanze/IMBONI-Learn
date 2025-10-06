"use client";

import { FC } from "react";

interface ProgressProps {
  value: number;
  className?: string;
  track?: number;
}

export const Progress: FC<ProgressProps> = ({
  value,
  className = "",
  track,
}) => {
  return (
    <div
      className={`w-full h-2 bg-gray-300 dark:bg-white/30 rounded-full relative ${
        className ? className : ""
      }`}
    >
      <div
        className="bg-primary h-full rounded-full transition-all duration-300 flex justify-end items-center relative"
        style={{ width: `${value}%` }}
      >
        {track !== undefined ? (
          <>
            <div className="absolute w-0.5 h-[120%] bg-primary right-0 translate-x-1/2" />
            <p className="body-2 text-primary absolute top-full translate-x-1/2">
              {track}
            </p>
          </>
        ) : (
          <></>
        )}
      </div>
    </div>
  );
};
