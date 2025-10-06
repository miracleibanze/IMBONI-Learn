"use client";

import { X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import React, { FC } from "react";
import { dropIn } from "@/components/UI/Framer";
import { usePathname } from "@/node_modules/next/navigation";

interface PopupProps {
  children: React.ReactNode;
  width?: number;
  hFull?: boolean;
  noBackdrop?: boolean;
  onClose?: () => void;
  noClose?: boolean;
  className?: string;
  visible: boolean;
  marginTop?: number;
}

const PopupModal: FC<PopupProps> = ({
  children,
  onClose,
  width,
  noBackdrop,
  hFull,
  noClose,
  className,
  visible,
  marginTop,
}) => {
  const pathname = usePathname();
  return (
    <AnimatePresence initial={false} onExitComplete={() => null}>
      {visible && (
        <main
          className={`fixed inset-0 z-[9000] flex justify-center items-start min-h-[50dvh] pt-20 overflow-auto pb-8 ${
            className ? className : ""
          }`}
        >
          {!noBackdrop && (
            <div className="fixed inset-0 bg-black/90" onClick={onClose} />
          )}
          <motion.div
            className={`relative ${
              width ? `md:max-w-[70rem]` : "md:max-w-[30rem]"
            } w-full mx-4 animateIn ${
              pathname !== "/" ? "bg-zinc-200" : "bg-darkPrimary"
            }  dark:bg-darkPrimary dark:border border-white/50 rounded-md pb-8 pt-12 px-6 shadow-lg ${
              hFull ? "flex-1 h-full flex flex-col" : ""
            } ${marginTop ? `mt-${marginTop}` : ""}`}
            variants={dropIn}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {!noClose && (
              <button
                onClick={onClose}
                className="absolute top-4 right-4 text-secondary dark:text-white hover:text-red-400"
                aria-label="Close"
              >
                <X className="w-6 h-6" />
              </button>
            )}
            {children}
          </motion.div>
        </main>
      )}
    </AnimatePresence>
  );
};

export default PopupModal;
