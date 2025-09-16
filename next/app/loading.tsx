"use client";

import { FC } from "react";
import Image from "next/image";

// Progress Bar
export const Progress: FC<{
  half?: boolean;
  full?: boolean;
}> = ({ half, full }) => (
  <div className={`${full ? "w-full" : "w-32"} h-1 bg-zinc-300 relative`}>
    <div
      className={`h-1 bg-darkPrimary dark:bg-secondary ${
        half ? "animate40" : "animate80"
      }`}
    />
  </div>
);

// Loading Bar
export const LoadingBar: FC = () => (
  <div className="w-full h-40 flex-center flex-col font-semibold gap-3">
    <span>Loading...</span>
    <Progress />
  </div>
);

// Loading Icon (small spinner)
export const LoadingIcon: FC<{ className?: string }> = ({ className }) => (
  <i
    className={`h-4 min-w-4 aspect-square rounded-full border-2 border-t-zinc-600 border-r-zinc-400 border-b-zinc-200 border-l-zinc-100 border-dotted flex-shrink-0 ${
      className ? className : ""
    }`}
  ></i>
);

// Fullscreen Loading Circle
export const LoadingCircle: FC = () => (
  <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-90 z-[9999]">
    <div className="relative w-40 h-40 transform-style-3d perspective-500 rotate-x-60">
      <div className="absolute w-full h-full border-t-8 border-primary rounded-full circle-animate-1 shadow-glow-primary"></div>
      <div className="absolute w-full h-full border-t-8 border-secondary rounded-full circle-animate-2 shadow-glow-secondary"></div>
      <div className="absolute w-full aspect-square border-t-8 border-gray-200 rounded-full circle-animate-3 shadow-glow-gray"></div>
    </div>
    <p className="absolute mt-52 text-gray-200 font-semibold text-lg">
      Loading...
    </p>
  </div>
);

// Default Loading Component (Fullscreen with logo)
const Loading: FC = () => {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-white dark:bg-black z-[9999]">
      <div className="p-4 bg-primary rounded flex flex-col items-center gap-2">
        <Image
          src="/logo.png"
          alt="Logo"
          width={120}
          height={60}
          priority={true}
        />
        <div className="h-2 animate-loading bg-white rounded-md w-full" />
        <span className="text-white font-semibold mt-2">Loading...</span>
      </div>
    </div>
  );
};

export default Loading;
