"use client";

import React from "react";
import { X, MessageSquare } from "lucide-react";

interface DailyMultiChatLimitModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
}

export const DailyMultiChatLimitModal: React.FC<
  DailyMultiChatLimitModalProps
> = ({ isOpen, onClose, title, description }) => {
  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[460px] rounded-2xl bg-[#0F0E17] border border-[#7C3AED]/45 p-6 sm:p-8 shadow-[0_0_50px_rgba(124,58,237,0.28)] text-center text-white overflow-hidden"
      >
        {/* Close Icon Only */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 p-2 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Icon Badge */}
        <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#7C3AED] to-[#A855F7] p-0.5 shadow-lg shadow-[#7C3AED]/40 flex items-center justify-center mb-5">
          <div className="w-full h-full bg-[#151326] rounded-2xl flex items-center justify-center">
            <MessageSquare className="w-7 h-7 text-[#C084FC]" />
          </div>
        </div>

        {/* Title */}
        <h3 className="text-xl sm:text-2xl font-bold tracking-tight mb-2.5">
          {title || "You've Reached Your Daily Multi Chat Limit"}
        </h3>

        {/* Description */}
        <p className="text-sm text-gray-300 leading-relaxed">
          {description ||
            "You've used all of your daily Multi Chat requests. Your limit will reset tomorrow, and you can continue using Multi Chat then."}
        </p>
      </div>
    </div>
  );
};
