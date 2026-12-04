"use client";

import React from "react";
import { X, BarChart3 } from "lucide-react";

export type AnalyzeFilesModalMode = "trialUnlock" | "standardLimit" | "premiumLimit";

interface AnalyzeFilesLimitModalProps {
  isOpen: boolean;
  mode: AnalyzeFilesModalMode;
  usedCount?: number;
  maxLimit?: number;
  onClose: () => void;
}

export default function AnalyzeFilesLimitModal({
  isOpen,
  mode,
  usedCount,
  maxLimit,
  onClose,
}: AnalyzeFilesLimitModalProps) {
  if (!isOpen) return null;

  const isTrial = mode === "trialUnlock";
  const isPremium = mode === "premiumLimit";
  const resolvedMax = maxLimit && maxLimit > 0 ? maxLimit : isPremium ? 100 : 50;
  const resolvedUsed = usedCount && usedCount > 0 ? usedCount : resolvedMax;

  const title = isTrial
    ? "Unlock File & Data Analysis"
    : "You've Reached Your Daily Analyze Limit";

  const description = isTrial
    ? "File & Data Analysis is not available on the Limited Free Trial plan. Upgrade to Standard (50 requests/day) or Premium (100 requests/day) to analyze your files."
    : isPremium
      ? `You've used all ${resolvedUsed} of ${resolvedMax} Analyze Files & Data requests for today on your Premium plan. Your daily limit will reset tomorrow.`
      : `You've used all ${resolvedUsed} of ${resolvedMax} Analyze Files & Data requests for today on your Standard plan. Upgrade to Premium for 100 requests/day or try again tomorrow.`;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[460px] rounded-2xl bg-[#0F0E17] border border-[#7C3AED]/45 p-6 sm:p-8 shadow-[0_0_50px_rgba(124,58,237,0.28)] text-center text-white overflow-hidden"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 p-2 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#7C3AED] to-[#A855F7] p-0.5 shadow-lg shadow-[#7C3AED]/40 flex items-center justify-center mb-5">
          <div className="w-full h-full bg-[#151326] rounded-2xl flex items-center justify-center">
            <BarChart3 className="w-7 h-7 text-[#C084FC]" />
          </div>
        </div>

        <h3 className="text-xl sm:text-2xl font-bold tracking-tight mb-2.5">
          {title}
        </h3>

        <p className="text-sm text-gray-300 leading-relaxed mb-5">
          {description}
        </p>

        {isPremium ? (
          <a
            href="mailto:support@onechatai.ai?subject=Analyze%20Files%20Daily%20Limit%20(100%2Fday)%20-%20Support%20Request"
            onClick={onClose}
            className="inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A855F7] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 transition"
          >
            Contact Support
          </a>
        ) : (
          <button
            type="button"
            onClick={() => {
              onClose();
              window.location.href = "/pricing-plans";
            }}
            className="inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#A855F7] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 transition cursor-pointer"
          >
            {isTrial ? "Upgrade Now" : "Upgrade to Premium"}
          </button>
        )}
      </div>
    </div>
  );
}
