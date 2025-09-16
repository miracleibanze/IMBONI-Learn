"use client";

import { FC, ReactNode } from "react";

const Container: FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <main className="max-w-3xl w-full mx-auto bg-white dark:bg-opacityPrimary md:p-6 p-3 rounded-lg shadow-lg dark:border border-white/40 flex-1 my-6 relative !pb-16 overflow-hidden">
      {children}
    </main>
  );
};

export default Container;
