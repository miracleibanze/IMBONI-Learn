"use client";

import { FC, ReactNode } from "react";
import { motion, Variants } from "framer-motion";

export const dropIn: Variants = {
  hidden: {
    y: "-100vh",
    opacity: 0,
  },
  visible: {
    y: "0",
    opacity: 1,
    transition: {
      duration: 0.1,
      type: "spring",
      damping: 100,
      stiffness: 500,
    },
  },
  exit: {
    y: "100vh",
    opacity: 0,
    transition: { duration: 0.3, ease: "easeInOut" },
  },
};

export const staggerContainer = (
  staggerChildren?: number,
  delayChildren?: number
): Variants => ({
  hidden: {},
  show: {
    transition: {
      staggerChildren,
      delayChildren,
    },
  },
  exit: {
    transition: {
      staggerChildren,
      staggerDirection: -1, // reverse exit
    },
  },
});

// Correct valid transition types for Framer Motion
type TransitionType = "tween" | "spring" | false;

export const fadeIn = (
  direction: "up" | "down" | "left" | "right",
  type: TransitionType,
  delay: number,
  duration: number
): Variants => ({
  hidden: {
    x: direction === "left" ? 100 : direction === "right" ? -100 : 0,
    y: direction === "up" ? 100 : direction === "down" ? -100 : 0,
    opacity: 0,
  },
  show: {
    x: 0,
    y: 0,
    opacity: 1,
    transition: {
      type,
      delay,
      duration,
      ease: "easeOut",
    },
  },
  exit: {
    opacity: 0,
    y: direction === "up" ? -50 : direction === "down" ? 50 : 0,
    x: direction === "left" ? -50 : direction === "right" ? 50 : 0,
    transition: { duration: 0.3, ease: "easeInOut" },
  },
});

export const zoomIn = (delay: number, duration: number): Variants => ({
  hidden: {
    scale: 0,
    opacity: 0,
  },
  show: {
    scale: 1,
    opacity: 1,
    transition: {
      type: "tween",
      delay,
      duration,
      ease: "easeOut",
    },
  },
  exit: {
    scale: 0.8,
    opacity: 0,
    transition: { duration: 0.3, ease: "easeInOut" },
  },
});

export const slideIn = (
  direction: "up" | "down" | "left" | "right",
  type: TransitionType,
  delay: number,
  duration: number
): Variants => ({
  hidden: {
    x: direction === "left" ? "-100%" : direction === "right" ? "100%" : 0,
    y: direction === "up" ? "100%" : direction === "down" ? "100%" : 0,
  },
  show: {
    x: 0,
    y: 0,
    transition: {
      type,
      delay,
      duration,
      ease: "easeOut",
    },
  },
  exit: {
    x: direction === "left" ? "-50%" : direction === "right" ? "50%" : 0,
    y: direction === "up" ? "-50%" : direction === "down" ? "50%" : 0,
    opacity: 0,
    transition: { duration: 0.3, ease: "easeInOut" },
  },
});

export const textVariant = (delay: number): Variants => ({
  hidden: {
    y: 50,
    opacity: 0,
  },
  show: {
    y: 0,
    opacity: 1,
    transition: {
      type: "spring",
      duration: 1.25,
      delay,
    },
  },
  exit: {
    y: 50,
    opacity: 0,
    transition: { duration: 0.3, ease: "easeInOut" },
  },
});

interface MotionProps {
  children: ReactNode;
  onClose?: () => void;
  variants?: Variants;
  className?: string;
}

const Motion: FC<MotionProps> = ({
  children,
  onClose,
  variants,
  className,
}) => {
  return (
    <motion.div
      onClick={onClose}
      variants={variants}
      initial="hidden"
      animate="show"
      exit="exit"
      className={className}
    >
      {children}
    </motion.div>
  );
};

export default Motion;
