// "use client";

// import React from "react";
// import { X, Sparkles, ArrowRight, Zap, Check, Crown, Calendar } from "lucide-react";

// interface DailyChatLimitModalProps {
//   isOpen: boolean;
//   onClose: () => void;
//   title?: string;
//   description?: string;
//   plan?: string;
//   currentUsage?: number;
//   limit?: number;
// }

// export const DailyChatLimitModal: React.FC<DailyChatLimitModalProps> = ({
//   isOpen,
//   onClose,
//   title,
//   description,
//   plan,
//   currentUsage,
//   limit,
// }) => {
//   if (!isOpen) return null;

//   // Determine user plan type
//   let userPlan = (plan || "").toLowerCase().trim();
//   if (!userPlan && typeof window !== "undefined") {
//     try {
//       const rawUser =
//         localStorage.getItem("flutter.user_data") ||
//         localStorage.getItem("user_data") ||
//         localStorage.getItem("user");
//       if (rawUser) {
//         const parsed = typeof rawUser === "string" ? JSON.parse(rawUser) : rawUser;
//         userPlan = (parsed?.plan || parsed?.subscription_plan || "").toLowerCase().trim();
//       }
//     } catch (_) {}
//   }

//   const isPremium = userPlan === "pro_max" || userPlan === "premium" || limit === 100;
//   const isStandardOrPro = userPlan === "pro" || userPlan === "standard" || userPlan === "lite" || limit === 50;

//   const handleUpgrade = () => {
//     if (typeof window !== "undefined") {
//       window.location.href = "/pricing-plans";
//     }
//   };

//   // 1. Premium / Pro Max Plan Limit Reached (Image 3)
//   if (isPremium) {
//     return (
//       <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
//         <div className="relative w-full max-w-[540px] rounded-2xl bg-[#0F0E17] border border-[#7C3AED]/40 p-6 sm:p-8 shadow-[0_0_60px_rgba(124,58,237,0.3)] text-center text-white overflow-hidden">
//           <button
//             type="button"
//             onClick={onClose}
//             className="absolute top-4 right-4 p-2 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
//           >
//             <X className="w-5 h-5" />
//           </button>

//           {/* Crown Icon Box */}
//           <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#9333EA] to-[#C084FC] p-0.5 shadow-lg shadow-[#9333EA]/50 flex items-center justify-center mb-5">
//             <div className="w-full h-full bg-[#1A162B] rounded-2xl flex items-center justify-center">
//               <Crown className="w-8 h-8 text-[#E9D5FF]" />
//             </div>
//           </div>

//           <h3 className="text-xl sm:text-2xl font-bold tracking-tight mb-2.5">
//             You've Reached Your Daily Chat Limit
//           </h3>
//           <p className="text-xs sm:text-sm text-gray-300 leading-relaxed mb-6 px-4">
//             You've used all 100 of your daily chat requests. Your limit will reset tomorrow, and you can continue chatting then.
//           </p>

//           {/* Progress Bar Container */}
//           <div className="bg-[#161426] border border-[#2B2642] rounded-xl p-4 text-left mb-5">
//             <div className="flex justify-between items-center text-xs text-gray-300 font-medium mb-2">
//               <span>Daily chat requests</span>
//               <span className="font-semibold text-white">100 / 100</span>
//             </div>
//             <div className="w-full h-2 rounded-full bg-[#27233D] overflow-hidden">
//               <div className="h-full bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] w-full" />
//             </div>
//             <div className="text-[11px] text-gray-400 mt-2">
//               Premium Plan · Daily limit reached
//             </div>
//           </div>

//           {/* Premium Plan Features Card */}
//           <div className="bg-[#161426] border border-[#3E2A68] rounded-xl p-4 text-left mb-6">
//             <div className="flex items-center gap-1.5 text-xs font-semibold text-[#D8B4FE] mb-3">
//               <Crown className="w-3.5 h-3.5" />
//               <span>Premium Plan</span>
//             </div>
//             <div className="grid grid-cols-4 gap-2 text-center">
//               <div className="bg-[#1C1833] rounded-lg p-2.5 flex flex-col items-center justify-center">
//                 <span className="text-sm font-bold text-white">100</span>
//                 <span className="text-[10px] text-gray-400 mt-0.5">Requests/day</span>
//               </div>
//               <div className="bg-[#1C1833] rounded-lg p-2.5 flex flex-col items-center justify-center">
//                 <span className="text-[11px] font-semibold text-white">Access to</span>
//                 <span className="text-[10px] text-gray-400 mt-0.5">all AI tools</span>
//               </div>
//               <div className="bg-[#1C1833] rounded-lg p-2.5 flex flex-col items-center justify-center">
//                 <span className="text-[11px] font-semibold text-white">Compare up to</span>
//                 <span className="text-[10px] text-gray-400 mt-0.5">5 AI models</span>
//               </div>
//               <div className="bg-[#1C1833] rounded-lg p-2.5 flex flex-col items-center justify-center">
//                 <span className="text-[10px] font-semibold text-white leading-tight">Build Websites,</span>
//                 <span className="text-[9px] text-gray-400 mt-0.5">Emails & Docs</span>
//               </div>
//             </div>
//           </div>

//           {/* Try Again Tomorrow Button */}
//           <button
//             type="button"
//             onClick={onClose}
//             className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#9333EA] to-[#6366F1] hover:from-[#7E22CE] hover:to-[#4F46E5] text-white font-semibold text-sm transition-all shadow-lg shadow-[#7C3AED]/30 flex items-center justify-center gap-2 cursor-pointer"
//           >
//             <Calendar className="w-4 h-4" />
//             <span>Try Again Tomorrow</span>
//           </button>

//           <button
//             type="button"
//             onClick={onClose}
//             className="w-full mt-3 py-1.5 text-xs text-gray-400 hover:text-white transition cursor-pointer"
//           >
//             Continue Exploring
//           </button>
//           <p className="text-[11px] text-gray-500 mt-1">
//             Your daily chat limit resets in approximately 24 hours.
//           </p>
//         </div>
//       </div>
//     );
//   }

//   // 2. Standard / Pro Plan Limit Reached (Image 2 - 50 of 50)
//   if (isStandardOrPro) {
//     return (
//       <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
//         <div className="relative w-full max-w-[540px] rounded-2xl bg-[#0F0E17] border border-[#7C3AED]/40 p-6 sm:p-8 shadow-[0_0_60px_rgba(124,58,237,0.3)] text-center text-white overflow-hidden">
//           <button
//             type="button"
//             onClick={onClose}
//             className="absolute top-4 right-4 p-2 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
//           >
//             <X className="w-5 h-5" />
//           </button>

//           {/* Chat Icon Box */}
//           <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#9333EA] to-[#C084FC] p-0.5 shadow-lg shadow-[#9333EA]/50 flex items-center justify-center mb-5">
//             <div className="w-full h-full bg-[#1A162B] rounded-2xl flex items-center justify-center">
//               <Zap className="w-8 h-8 text-[#E9D5FF] fill-[#E9D5FF]" />
//             </div>
//           </div>

//           <h3 className="text-xl sm:text-2xl font-bold tracking-tight mb-2.5">
//             You've Reached Your Daily Chat Limit
//           </h3>
//           <p className="text-xs sm:text-sm text-gray-300 leading-relaxed mb-6 px-4">
//             You've used all 50 of your daily chat requests. Upgrade to Premium to keep chatting and unlock even more possibilities.
//           </p>

//           {/* Progress Bar Container */}
//           <div className="bg-[#161426] border border-[#2B2642] rounded-xl p-4 text-left mb-5">
//             <div className="flex justify-between items-center text-xs text-gray-300 font-medium mb-2">
//               <span>Daily chat requests</span>
//               <span className="font-semibold text-white">50 / 50</span>
//             </div>
//             <div className="w-full h-2 rounded-full bg-[#27233D] overflow-hidden">
//               <div className="h-full bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] w-full" />
//             </div>
//             <div className="text-[11px] text-gray-400 mt-2">
//               Standard Plan · Daily limit reached
//             </div>
//           </div>

//           {/* Unlock More with Premium Box */}
//           <div className="bg-[#161426] border border-[#3E2A68] rounded-xl p-4 text-left mb-6">
//             <div className="flex items-center gap-1.5 text-xs font-semibold text-[#D8B4FE] mb-3">
//               <Crown className="w-3.5 h-3.5" />
//               <span>Unlock More with Premium</span>
//             </div>

//             <div className="flex items-center gap-3">
//               {/* Compare Blocks */}
//               <div className="flex items-center gap-2 bg-[#1C1833] rounded-xl p-3 shrink-0">
//                 <div className="text-center px-1">
//                   <div className="text-[10px] text-gray-400">Standard</div>
//                   <div className="text-lg font-bold text-white leading-tight">50</div>
//                   <div className="text-[9px] text-gray-400">Requests/day</div>
//                 </div>
//                 <div className="text-gray-400 font-bold">→</div>
//                 <div className="text-center bg-[#281D4A] rounded-lg px-2.5 py-1 border border-[#9333EA]/40">
//                   <div className="text-[10px] text-[#D8B4FE]">Premium</div>
//                   <div className="text-lg font-bold text-[#E9D5FF] leading-tight">100</div>
//                   <div className="text-[9px] text-gray-300">Requests/day</div>
//                 </div>
//               </div>

//               {/* Bullet Features */}
//               <div className="space-y-1.5 text-[11px] text-gray-200">
//                 <div className="flex items-center gap-1.5">
//                   <Check className="w-3.5 h-3.5 text-[#A855F7] shrink-0" />
//                   <span>2× more daily chat requests</span>
//                 </div>
//                 <div className="flex items-center gap-1.5">
//                   <Check className="w-3.5 h-3.5 text-[#A855F7] shrink-0" />
//                   <span>Higher usage limits across AI tools</span>
//                 </div>
//                 <div className="flex items-center gap-1.5">
//                   <Check className="w-3.5 h-3.5 text-[#A855F7] shrink-0" />
//                   <span>Compare up to 5 AI models simultaneously</span>
//                 </div>
//                 <div className="flex items-center gap-1.5">
//                   <Check className="w-3.5 h-3.5 text-[#A855F7] shrink-0" />
//                   <span>Exclusive Website, Email & Doc Builders</span>
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Primary Upgrade CTA */}
//           <button
//             type="button"
//             onClick={handleUpgrade}
//             className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#9333EA] to-[#6366F1] hover:from-[#7E22CE] hover:to-[#4F46E5] text-white font-semibold text-sm transition-all shadow-lg shadow-[#7C3AED]/30 flex items-center justify-center gap-2 cursor-pointer group"
//           >
//             <span>Upgrade to Premium</span>
//             <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
//           </button>

//           <button
//             type="button"
//             onClick={onClose}
//             className="w-full mt-3 py-1.5 text-xs text-gray-400 hover:text-white transition cursor-pointer"
//           >
//             Continue Exploring
//           </button>
//           <p className="text-[11px] text-gray-500 mt-1">
//             You can continue chatting when your daily allowance resets.
//           </p>
//         </div>
//       </div>
//     );
//   }

//   // 3. Limited Free Trial Default (5 of 5)
//   return (
//     <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
//       <div className="relative w-full max-w-[520px] rounded-2xl bg-[#0D0F1D] border border-[#7C3AED]/50 p-6 sm:p-8 shadow-[0_0_50px_rgba(124,58,237,0.25)] text-center text-white overflow-hidden">
//         <button
//           type="button"
//           onClick={onClose}
//           className="absolute top-4 right-4 p-2 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
//         >
//           <X className="w-5 h-5" />
//         </button>

//         <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#7C3AED] to-[#A855F7] p-0.5 shadow-lg shadow-[#7C3AED]/40 flex items-center justify-center mb-5">
//           <div className="w-full h-full bg-[#12142B] rounded-2xl flex items-center justify-center">
//             <Zap className="w-7 h-7 text-[#C084FC] fill-[#C084FC]" />
//           </div>
//         </div>

//         <h3 className="text-xl sm:text-2xl font-bold tracking-tight mb-2.5">
//           {title || "Daily Chat Limit Reached"}
//         </h3>
//         <p className="text-sm text-gray-300 leading-relaxed mb-6">
//           {description || "You've used all 5 AI chat messages included in your daily Limited Free Trial allowance. Upgrade to continue chatting and unlock more powerful AI features."}
//         </p>

//         <div className="bg-[#15192E]/90 border border-[#2B3256] rounded-xl p-4 text-left mb-6 space-y-2.5">
//           <div className="text-[12px] font-semibold text-[#C084FC] uppercase tracking-wider flex items-center gap-1.5 mb-1">
//             <Sparkles className="w-3.5 h-3.5" />
//             <span>Unlock with Premium</span>
//           </div>
//           <div className="flex items-center gap-2.5 text-xs text-gray-200">
//             <div className="w-4 h-4 rounded-full bg-[#7C3AED]/20 text-[#A855F7] flex items-center justify-center shrink-0">
//               <Check className="w-3 h-3 stroke-[3]" />
//             </div>
//             <span>Unlimited chat messages on ChatGPT, Gemini, Claude & more</span>
//           </div>
//           <div className="flex items-center gap-2.5 text-xs text-gray-200">
//             <div className="w-4 h-4 rounded-full bg-[#7C3AED]/20 text-[#A855F7] flex items-center justify-center shrink-0">
//               <Check className="w-3 h-3 stroke-[3]" />
//             </div>
//             <span>Access all latest Pro & Flagship model versions</span>
//           </div>
//           <div className="flex items-center gap-2.5 text-xs text-gray-200">
//             <div className="w-4 h-4 rounded-full bg-[#7C3AED]/20 text-[#A855F7] flex items-center justify-center shrink-0">
//               <Check className="w-3 h-3 stroke-[3]" />
//             </div>
//             <span>AI Video, Image, Coding & Deep Research tools</span>
//           </div>
//         </div>

//         <button
//           type="button"
//           onClick={handleUpgrade}
//           className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#6366F1] hover:from-[#9333EA] hover:to-[#4F46E5] text-white font-semibold text-sm transition-all duration-200 shadow-lg shadow-[#7C3AED]/30 flex items-center justify-center gap-2 cursor-pointer group"
//         >
//           <span>Upgrade to Keep Chatting</span>
//           <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
//         </button>

//         <button
//           type="button"
//           onClick={onClose}
//           className="w-full mt-3 py-2 text-xs text-gray-400 hover:text-white transition cursor-pointer"
//         >
//           Maybe Later
//         </button>
//       </div>
//     </div>
//   );
// };
"use client";

import React from "react";
import { X, Zap } from "lucide-react";

interface DailyChatLimitModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  plan?: string;
  currentUsage?: number;
  limit?: number;
}

export const DailyChatLimitModal: React.FC<DailyChatLimitModalProps> = ({
  isOpen,
  onClose,
  title,
  description,
}) => {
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
            <Zap className="w-7 h-7 text-[#C084FC] fill-[#C084FC]" />
          </div>
        </div>

        {/* Title */}
        <h3 className="text-xl sm:text-2xl font-bold tracking-tight mb-2.5">
          {title || "You've Reached Your Daily Chat Limit"}
        </h3>

        {/* Description */}
        <p className="text-sm text-gray-300 leading-relaxed">
          {description ||
            "You've used all of your daily chat requests. Your limit will reset tomorrow, and you can continue chatting then."}
        </p>
      </div>
    </div>
  );
};
