"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  X,
  ChevronRight,
  ChevronDown,
  FileText,
  Plus,
  Loader2,
  Bookmark,
  Layers,
  CheckCircle2,
  ArrowRight,
  Check,
  Users,
  Sparkles,
  Folder,
  BookOpen,
  Star,
  Trash2,
  Search,
  Bell,
  LayoutGrid,
  UserPlus,
} from "lucide-react";
import { getApiBase } from "@/lib/apiBase";

interface EditorPageItem {
  _id: string;
  title?: string;
  parentId?: string | null;
}

interface SaveToWorkspaceModalProps {
  isOpen: boolean;
  contentToSave: string;
  authToken: string;
  isRestrictedUser: boolean;
  onClose: () => void;
  onSaved?: (success: boolean, message: string) => void;
}

export function isWorkspaceRestrictedUser(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const rawUser =
      localStorage.getItem("flutter.user_data") ||
      localStorage.getItem("user_data") ||
      localStorage.getItem("user");
    const rawPlan =
      localStorage.getItem("flutter.plan") ||
      localStorage.getItem("plan") ||
      "";
    const parsed = rawUser
      ? typeof rawUser === "string"
        ? JSON.parse(rawUser)
        : rawUser
      : null;
    const plan = (
      parsed?.plan ||
      parsed?.subscription_plan ||
      rawPlan.replace(/^"+|"+$/g, "") ||
      ""
    )
      .trim()
      .toLowerCase();
    const isTrialing = parsed?.subscription_status === "trialing";
    const isProOrProMax =
      plan === "pro" ||
      plan === "pro_max" ||
      plan === "standard" ||
      plan === "premium";
    return !isProOrProMax || isTrialing;
  } catch (_) {
    return true;
  }
}

export function SaveToWorkspaceModal({
  isOpen,
  contentToSave,
  authToken,
  isRestrictedUser,
  onClose,
  onSaved,
}: SaveToWorkspaceModalProps) {
  const [pages, setPages] = useState<EditorPageItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingAccess, setIsCheckingAccess] = useState(false);
  const [resolvedRestricted, setResolvedRestricted] = useState<boolean>(isRestrictedUser);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [newPageTitle, setNewPageTitle] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function FilledCrownIcon({
    size = 16,
    color = "#FFFFFF",
  }: {
    size?: number;
    color?: string;
  }) {
    return (
      <svg
        width={size}
        height={size * 0.78}
        viewBox="0 0 100 78"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        <path
          d="M8 68.6L4 18.7L30 40.6L50 9.4L70 40.6L96 18.7L92 68.6H8Z"
          fill={color}
        />
      </svg>
    );
  }

  function WorkspaceMockupHero() {
    const recentDocs = [
      {
        title: "Marketing Campaign Ideas",
        subtitle: "Updated 2 hours ago",
        badgeColor: "#3B82F6",
        hasAiBadge: true,
        hasAvatars: true,
        desktopOnly: false,
      },
      {
        title: "Product Launch Plan",
        subtitle: "Updated 5 hours ago",
        badgeColor: "#A855F7",
        hasAiBadge: true,
        hasAvatars: true,
        desktopOnly: false,
      },
      {
        title: "Brand Voice & Guidelines",
        subtitle: "Updated 1 day ago",
        badgeColor: "#F59E0B",
        hasAiBadge: false,
        hasAvatars: false,
        desktopOnly: false,
      },
      {
        title: "Project Notes & Wiki",
        subtitle: "Updated 2 days ago",
        badgeColor: "#10B981",
        hasAiBadge: false,
        hasAvatars: false,
        desktopOnly: true,
      },
    ];

    return (
      <div className="relative pt-8 lg:pt-10 select-none">
        {/* Floating AI Document Card - Left */}
        <div className="pointer-events-none absolute top-0 left-[65px] lg:left-[88px] -rotate-[8deg] w-[86px] h-[62px] lg:w-[104px] lg:h-[76px] rounded-[10px] bg-gradient-to-r from-[#BAE6FD] to-[#60A5FA] p-2.5 shadow-[0_0_16px_rgba(56,189,248,0.4)]">
          <div className="flex items-center gap-1.5">
            <div className="h-4 w-4 rounded bg-[#2563EB]" />
            <div className="h-[5px] flex-1 rounded-full bg-[#1D4ED8]/60" />
          </div>
          <div className="mt-2 h-1 w-full rounded-full bg-[#1D4ED8]/45" />
        </div>

        {/* Floating AI Document Card - Right */}
        <div className="pointer-events-none absolute -top-1 right-[48px] lg:right-[64px] rotate-[8deg] w-[96px] h-[68px] lg:w-[116px] lg:h-[82px] rounded-[11px] bg-gradient-to-br from-[#A855F7] to-[#4F46E5] border border-[#E879F9]/80 p-2.5 shadow-[0_0_20px_rgba(168,85,247,0.55)]">
          <div className="flex items-center gap-1 text-[10px] font-extrabold text-white">
            <Sparkles className="h-[11px] w-[11px]" />
            <span>AI</span>
          </div>
          <div className="mt-1.5 h-[4.5px] w-full rounded-full bg-white/85" />
          <div className="mt-1.5 h-[4.5px] w-[72%] rounded-full bg-white/60" />
        </div>

        {/* Main Neon Gradient Bordered Window */}
        <div className="relative z-10 rounded-[18px] p-[1.8px] bg-gradient-to-br from-[#EC4899] via-[#8B5CF6] to-[#38BDF8] shadow-[-4px_-2px_26px_rgba(236,72,153,0.35),4px_4px_26px_rgba(56,189,248,0.35)]">
          <div className="rounded-[16.2px] bg-[#0A0E2A] p-2.5 lg:p-3 pb-7 lg:pb-8">
            <div className="flex items-start gap-2.5">
              {/* Mini Left Sidebar */}
              <div className="w-[84px] lg:w-[104px] shrink-0">
                <div className="flex items-center gap-1">
                  <Layers className="h-[13px] w-[13px] text-[#22D3EE]" />
                  <span className="text-[9.8px] font-bold text-white">
                    Workspace
                  </span>
                </div>

                <div className="mt-2 w-full rounded-[6px] bg-gradient-to-r from-[#EC4899] to-[#7C3AED] py-[5px] text-center text-[9px] font-bold text-white">
                  + New
                </div>

                <div className="mt-2 space-y-[3px]">
                  <div className="flex items-center gap-1 rounded-[5px] border border-[#38BDF8]/70 bg-gradient-to-r from-[#25377A] to-[#1D2861] px-1.5 py-[3.5px] text-[8px] font-semibold text-white">
                    <FileText className="h-2.5 w-2.5 shrink-0" />
                    <span className="truncate">All Docs</span>
                  </div>
                  <div className="flex items-center gap-1 px-1.5 py-[3px] text-[8px] text-[#D1D5DB]">
                    <Folder className="h-2.5 w-2.5 shrink-0 text-[#9CA3AF]" />
                    <span className="truncate">My Workspace</span>
                  </div>
                  <div className="pl-2 space-y-[2px]">
                    <div className="flex items-center gap-1 px-1.5 py-[2.5px] text-[8px] text-[#D1D5DB]">
                      <FileText className="h-2.5 w-2.5 shrink-0 text-[#9CA3AF]" />
                      <span className="truncate">Documents</span>
                    </div>
                    <div className="flex items-center gap-1 px-1.5 py-[2.5px] text-[8px] text-[#D1D5DB]">
                      <BookOpen className="h-2.5 w-2.5 shrink-0 text-[#9CA3AF]" />
                      <span className="truncate">Wiki</span>
                    </div>
                    <div className="flex items-center gap-1 px-1.5 py-[2.5px] text-[8px] text-[#D1D5DB]">
                      <Users className="h-2.5 w-2.5 shrink-0 text-[#9CA3AF]" />
                      <span className="truncate">Shared with Me</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 px-1.5 py-[2.5px] text-[8px] text-[#D1D5DB]">
                    <Star className="h-2.5 w-2.5 shrink-0 text-[#9CA3AF]" />
                    <span className="truncate">Favorites</span>
                  </div>
                  <div className="flex items-center gap-1 px-1.5 py-[2.5px] text-[8px] text-[#D1D5DB]">
                    <Trash2 className="h-2.5 w-2.5 shrink-0 text-[#9CA3AF]" />
                    <span className="truncate">Trash</span>
                  </div>
                </div>
              </div>

              {/* Mini Main Content */}
              <div className="min-w-0 flex-1">
                {/* Search + Bell + Avatar */}
                <div className="flex items-center gap-1.5">
                  <div className="flex min-w-0 flex-1 items-center gap-1 rounded-[6px] border border-[#2B356C] bg-[#13193F] px-2 py-1">
                    <Search className="h-2.5 w-2.5 shrink-0 text-[#9CA3AF]" />
                    <span className="truncate text-[7.5px] text-[#9CA3AF]">
                      Search documents, pages, or content...
                    </span>
                  </div>
                  <Bell className="h-[11px] w-[11px] shrink-0 text-[#9CA3AF]" />
                  <div className="flex h-[15px] w-[15px] shrink-0 items-center justify-center rounded-full bg-[#3B4380] text-[7.5px] font-bold text-white">
                    H
                  </div>
                </div>

                <div className="mt-2 text-[10px] font-bold text-white">
                  My Workspace
                </div>

                {/* 4 Mini Action Tiles */}
                <div className="mt-1.5 grid grid-cols-4 gap-1">
                  <div className="flex flex-col items-center rounded-[7px] border border-[#2A346B] bg-[#13193F] py-1.5 px-0.5">
                    <FileText className="h-3 w-3 text-white" />
                    <span className="mt-1 truncate text-[7px] text-white">
                      Blank Doc
                    </span>
                  </div>
                  <div className="flex flex-col items-center rounded-[7px] border border-[#2A346B] bg-[#13193F] py-1.5 px-0.5">
                    <BookOpen className="h-3 w-3 text-white" />
                    <span className="mt-1 truncate text-[7px] text-white">
                      Create Wiki
                    </span>
                  </div>
                  <div className="flex flex-col items-center rounded-[7px] border border-[#2A346B] bg-[#13193F] py-1.5 px-0.5">
                    <LayoutGrid className="h-3 w-3 text-white" />
                    <span className="mt-1 truncate text-[7px] text-white">
                      Use Template
                    </span>
                  </div>
                  <div className="flex flex-col items-center rounded-[7px] border border-[#D946EF] bg-gradient-to-br from-[#3B1A6E] to-[#1E194D] py-1.5 px-0.5">
                    <UserPlus className="h-3 w-3 text-white" />
                    <span className="mt-1 truncate text-[7px] text-white">
                      Collaborate
                    </span>
                  </div>
                </div>

                {/* Recent Documents */}
                <div className="mt-2.5 flex items-center justify-between">
                  <span className="text-[9px] font-semibold text-[#E5E7EB]">
                    Recent Documents
                  </span>
                  <span className="text-[7.5px] text-[#9CA3AF]">
                    View All →
                  </span>
                </div>

                <div className="mt-1.5 space-y-1">
                  {recentDocs.map((doc) => (
                    <div
                      key={doc.title}
                      className={`${
                        doc.desktopOnly ? "hidden lg:flex" : "flex"
                      } items-center gap-1.5 rounded-[7px] border border-[#232C5C] bg-[#13193F]/90 px-2 py-1`}
                    >
                      <div
                        className="flex h-4 w-4 shrink-0 items-center justify-center rounded"
                        style={{ backgroundColor: doc.badgeColor }}
                      >
                        <FileText className="h-2.5 w-2.5 text-white" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1">
                          <span className="truncate text-[8.2px] font-semibold text-white">
                            {doc.title}
                          </span>
                          {doc.hasAiBadge && (
                            <span className="shrink-0 rounded-full border border-[#818CF8]/80 bg-[#312E81] px-1 py-[0.5px] text-[6.2px] font-bold text-[#E0E7FF]">
                              ✦ AI
                            </span>
                          )}
                        </div>
                        <div className="text-[6.5px] text-[#9CA3AF]">
                          {doc.subtitle}
                        </div>
                      </div>
                      {doc.hasAvatars ? (
                        <div className="flex shrink-0 items-center">
                          <span className="h-3 w-3 rounded-full border border-[#13193F] bg-[#F59E0B]" />
                          <span className="-ml-1 h-3 w-3 rounded-full border border-[#13193F] bg-[#EC4899]" />
                        </div>
                      ) : (
                        <Users className="h-[11px] w-[11px] shrink-0 text-[#9CA3AF]" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Overlapping 5 Glowing 3D Icon Tiles + Neon Elliptical Ring */}
        <div className="relative z-20 -mt-5 flex flex-col items-center">
          <div className="relative flex items-center justify-center gap-2 lg:gap-2.5 z-10">
            <div className="flex h-[42px] w-[42px] lg:h-[50px] lg:w-[50px] items-center justify-center rounded-[13px] border border-white/55 bg-gradient-to-br from-[#2563EB] to-[#38BDF8] shadow-[0_5px_16px_rgba(56,189,248,0.55)]">
              <FileText className="h-5 w-5 lg:h-6 lg:w-6 text-white" />
            </div>
            <div className="flex h-[42px] w-[42px] lg:h-[50px] lg:w-[50px] items-center justify-center rounded-[13px] border border-white/55 bg-gradient-to-br from-[#7C3AED] to-[#C084FC] shadow-[0_5px_16px_rgba(192,132,252,0.55)]">
              <BookOpen className="h-5 w-5 lg:h-6 lg:w-6 text-white" />
            </div>
            <div className="flex h-[42px] w-[42px] lg:h-[50px] lg:w-[50px] items-center justify-center rounded-[13px] border border-white/55 bg-gradient-to-br from-[#EA580C] to-[#FACC15] shadow-[0_5px_16px_rgba(250,204,21,0.55)]">
              <LayoutGrid className="h-5 w-5 lg:h-6 lg:w-6 text-white" />
            </div>
            <div className="flex h-[42px] w-[42px] lg:h-[50px] lg:w-[50px] items-center justify-center gap-0.5 rounded-[13px] border border-white/55 bg-gradient-to-br from-[#9333EA] to-[#EC4899] shadow-[0_5px_16px_rgba(236,72,153,0.55)]">
              <Sparkles className="h-3 w-3 lg:h-3.5 lg:w-3.5 text-white" />
              <span className="text-[13px] lg:text-[15px] font-extrabold text-white">
                AI
              </span>
            </div>
            <div className="flex h-[42px] w-[42px] lg:h-[50px] lg:w-[50px] items-center justify-center rounded-[13px] border border-white/55 bg-gradient-to-br from-[#0284C7] to-[#22D3EE] shadow-[0_5px_16px_rgba(34,211,238,0.55)]">
              <Users className="h-5 w-5 lg:h-6 lg:w-6 text-white" />
            </div>
          </div>

          {/* Glowing Elliptical Platform Ring */}
          <div className="-mt-4 h-[28px] w-[270px] lg:w-[340px] rounded-full border-[1.5px] border-[#A855F7]/75 bg-gradient-to-r from-[#EC4899]/15 via-[#8B5CF6]/12 to-[#22D3EE]/15 shadow-[0_0_18px_rgba(168,85,247,0.45)]" />
        </div>
      </div>
    );
  }

  const loadPages = useCallback(async () => {
    if (!authToken) return;
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`${getApiBase()}/api/editor-pages`, {
        headers: {
          Authorization: `Bearer ${authToken}`,
          "Content-Type": "application/json",
        },
      });
      if (res.ok) {
        const data = await res.json();
        setPages(Array.isArray(data?.data) ? data.data : []);
      } else {
        setErrorMsg("Failed to load workspace pages.");
      }
    } catch (_) {
      setErrorMsg("Network error loading workspace pages.");
    } finally {
      setIsLoading(false);
    }
  }, [authToken]);

  useEffect(() => {
    if (!isOpen) return;
    setIsCreatingNew(false);
    setNewPageTitle("");

    if (!authToken) {
      setResolvedRestricted(true);
      return;
    }

    let cancelled = false;
    setIsCheckingAccess(true);

    (async () => {
      try {
        const res = await fetch(`${getApiBase()}/api/users/me`, {
          headers: {
            Authorization: `Bearer ${authToken}`,
            "Content-Type": "application/json",
          },
        });
        if (!cancelled && res.ok) {
          const data = await res.json();
          const user = data?.data?.user || data?.user || data;
          const plan = String(user?.plan || user?.subscription_plan || "")
            .trim()
            .toLowerCase();
          const isTrialing = user?.subscription_status === "trialing";
          const isProOrProMax =
            plan === "pro" ||
            plan === "pro_max" ||
            plan === "standard" ||
            plan === "premium";
          const restricted = !isProOrProMax || isTrialing;
          setResolvedRestricted(restricted);
          setIsCheckingAccess(false);
          if (!restricted) {
            void loadPages();
          }
          return;
        }
      } catch (_) {}

      if (!cancelled) {
        setResolvedRestricted(isRestrictedUser);
        setIsCheckingAccess(false);
        if (!isRestrictedUser) {
          void loadPages();
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isOpen, authToken, isRestrictedUser, loadPages]);

  if (!isOpen) return null;

  if (isCheckingAccess) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
        onClick={onClose}
      >
        <div
          className="flex items-center gap-3 rounded-2xl border border-[#252B42] bg-[#121524] px-6 py-5 text-white shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <Loader2 className="h-5 w-5 animate-spin text-[#8B5CF6]" />
          <span className="text-sm font-medium">Checking workspace access...</span>
        </div>
      </div>
    );
  }

  if (resolvedRestricted) {
    const features = [
      { text: "Create and edit documents", highlighted: false },
      { text: "Build wikis and knowledge hubs", highlighted: false },
      { text: "Automatically save your AI-generated text", highlighted: false },
      {
        text: "Organize with folders and a clean workspace",
        highlighted: false,
      },
      { text: "Share and collaborate with others", highlighted: true },
      { text: "Access your content anytime, anywhere", highlighted: false },
    ];

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-3 sm:p-6"
        onClick={onClose}
      >
        <div
          className="relative w-full max-w-[450px] lg:max-w-[1080px] rounded-[24px] p-[1.8px] bg-gradient-to-br from-[#EC4899] via-[#8B5CF6] to-[#38BDF8] shadow-[-6px_-4px_42px_rgba(236,72,153,0.30),6px_6px_42px_rgba(56,189,248,0.30)]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="rounded-[22.2px] bg-gradient-to-br from-[#0A0822] via-[#0C0F2E] to-[#100B2C] px-4 py-4 sm:px-7 sm:py-5 lg:px-8 lg:py-6 text-white max-h-[92vh] overflow-y-auto">
            {/* Brand Header & Close */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img
                  src="/assets/images/onechat.png"
                  alt="OneChat AI"
                  className="h-[26px] w-[26px] rounded-md object-contain"
                />
                <span className="text-[17px] font-bold tracking-tight text-white">
                  OneChat AI
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full p-1.5 text-white hover:bg-white/10 transition cursor-pointer"
                aria-label="Close"
              >
                <X className="h-[22px] w-[22px]" />
              </button>
            </div>

            {/* Body: 2 Columns on Desktop, Stacked on Mobile */}
            <div className="mt-3 flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-6">
              {/* Left: Hero Mockup */}
              <div className="lg:flex-[11]">
                <WorkspaceMockupHero />
              </div>

              {/* Right: Badge, Copy, Feature Pills & Plan Boxes */}
              <div className="lg:flex-[10] flex flex-col items-center lg:items-start">
                {/* Workspace Badge */}
                <div className="inline-flex rounded-full p-[1.2px] bg-gradient-to-r from-[#EC4899] via-[#8B5CF6] to-[#38BDF8]">
                  <div className="flex items-center gap-2 rounded-full bg-[#131438] px-4 py-[5px] text-[13px] font-semibold text-white">
                    <Layers className="h-4 w-4" />
                    <span>Workspace</span>
                  </div>
                </div>

                {/* Headline */}
                <h2 className="mt-3 text-center lg:text-left text-[27px] lg:text-[31px] font-extrabold leading-[1.12] tracking-[-0.02em]">
                  Your AI-Powered
                  <br />
                  <span className="bg-gradient-to-r from-[#EC4899] via-[#A855F7] to-[#22D3EE] bg-clip-text text-transparent">
                    Workspace
                  </span>
                </h2>

                {/* Subtitle */}
                <p className="mt-2 text-center lg:text-left text-[12.2px] lg:text-[12.8px] text-[#D1D5DB] leading-[1.45]">
                  Create documents, write content, build wikis, and collaborate
                  with others — all while keeping your AI-generated text
                  organized in one place.
                </p>

                {/* Feature Pills */}
                <div className="mt-3.5 w-full space-y-[7px]">
                  {features.map((item) =>
                    item.highlighted ? (
                      <div
                        key={item.text}
                        className="rounded-full p-[1.6px] bg-gradient-to-r from-[#EC4899] via-[#8B5CF6] to-[#22D3EE] shadow-[-3px_0_14px_rgba(236,72,153,0.45),3px_0_14px_rgba(34,211,238,0.45)]"
                      >
                        <div className="flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#2C1654] via-[#1A225A] to-[#112C54] px-3 py-2 text-[12.2px] lg:text-[12.8px] font-bold text-white">
                          <Users className="h-[18px] w-[18px] shrink-0 text-white" />
                          <span>{item.text}</span>
                        </div>
                      </div>
                    ) : (
                      <div
                        key={item.text}
                        className="flex items-center gap-2.5 rounded-full border border-[#3E457B]/70 bg-[#13173A]/85 px-3 py-[7px] text-[12px] lg:text-[12.5px] text-[#E5E7EB]"
                      >
                        <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-[#C084FC] to-[#7C3AED]">
                          <Check className="h-[11px] w-[11px] text-white stroke-[3]" />
                        </span>
                        <span>{item.text}</span>
                      </div>
                    ),
                  )}
                </div>

                {/* Plan Boxes */}
                <div className="mt-3.5 grid w-full grid-cols-2 gap-3">
                  {/* Standard */}
                  <div className="rounded-[14px] border-[1.2px] border-[#474E86]/80 bg-[#12163A]/90 px-3 py-3 text-center">
                    <div className="text-[14.5px] font-bold text-white">
                      Standard
                    </div>
                    <div className="mt-1.5 flex items-center justify-center gap-1.5 text-[11px] lg:text-[11.8px] text-[#D1D5DB]">
                      <CheckCircle2 className="h-[15px] w-[15px] shrink-0 text-[#D1D5DB]" />
                      <span className="truncate">Workspace Included</span>
                    </div>
                  </div>

                  {/* Premium */}
                  <div className="rounded-[14px] p-[1.8px] bg-gradient-to-br from-[#EC4899] via-[#8B5CF6] to-[#22D3EE] shadow-[-2px_-2px_18px_rgba(236,72,153,0.42),2px_2px_18px_rgba(34,211,238,0.38)]">
                    <div className="h-full rounded-[12.2px] bg-gradient-to-br from-[#33145C] via-[#1D1A52] to-[#102A54] px-3 py-[11px] text-center">
                      <div className="flex items-center justify-center gap-1.5 text-[14.5px] font-bold text-white">
                        <FilledCrownIcon size={16} color="#FDE047" />
                        <span>Premium</span>
                      </div>
                      <div className="mt-1.5 flex items-center justify-center gap-1.5 text-[11px] lg:text-[11.8px] font-medium text-white">
                        <CheckCircle2 className="h-[15px] w-[15px] shrink-0 text-white" />
                        <span className="truncate">Workspace Included</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Upgrade Button -> Always opens /pricing-plans */}
            <button
              type="button"
              onClick={() => {
                onClose();
                window.location.href = "/pricing-plans";
              }}
              className="mt-5 flex h-[52px] w-full items-center justify-center gap-2.5 rounded-[14px] bg-gradient-to-r from-[#F43F9E] via-[#8B5CF6] to-[#00E5FF] text-[17px] font-extrabold text-white shadow-[-6px_4px_20px_rgba(236,72,153,0.4),6px_4px_20px_rgba(0,229,255,0.4)] hover:opacity-95 transition cursor-pointer"
            >
              <FilledCrownIcon size={22} color="#FFFFFF" />
              <span>Upgrade Now</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    );
  }
  const appendToPage = async (pageId: string) => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(
        `${getApiBase()}/api/editor-pages/${pageId}/append-content`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${authToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ newContent: contentToSave }),
        },
      );
      const ok = res.ok;
      onClose();
      onSaved?.(
        ok,
        ok
          ? "Content saved to workspace page!"
          : "Failed to save content to workspace.",
      );
    } catch (_) {
      setIsLoading(false);
      setErrorMsg("Failed to save content.");
    }
  };

  const handleCreateNewPage = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newPageTitle.trim();
    if (!trimmed) return;
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`${getApiBase()}/api/editor-pages`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${authToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ parentId: null, title: trimmed }),
      });
      if (!res.ok) {
        setIsLoading(false);
        setErrorMsg("Failed to create page.");
        return;
      }
      const data = await res.json();
      const createdId = data?.data?._id;
      if (createdId) {
        await appendToPage(createdId);
      } else {
        setIsLoading(false);
        setErrorMsg("Page created but ID was missing.");
      }
    } catch (_) {
      setIsLoading(false);
      setErrorMsg("Failed to create page.");
    }
  };

  const toggleExpand = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedNodes((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const renderTree = (parentId: string | null = null, depth = 0) => {
    const children = pages.filter((p) => (p.parentId ?? null) === parentId);
    return children.map((page) => {
      const hasChildren = pages.some((p) => p.parentId === page._id);
      const isExpanded = expandedNodes.has(page._id);
      return (
        <div key={page._id}>
          <div
            onClick={() => appendToPage(page._id)}
            style={{ paddingLeft: `${8 + depth * 20}px` }}
            className="flex items-center gap-2 rounded-lg py-2 pr-3 text-sm text-gray-200 hover:bg-[#1E2438] cursor-pointer transition"
          >
            {hasChildren ? (
              <button
                type="button"
                onClick={(e) => toggleExpand(page._id, e)}
                className="p-0.5 text-gray-400 hover:text-white cursor-pointer"
              >
                {isExpanded ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </button>
            ) : (
              <span className="w-5" />
            )}
            <FileText className="h-4 w-4 shrink-0 text-gray-400" />
            <span className="truncate font-medium">
              {page.title || "Untitled"}
            </span>
          </div>
          {hasChildren && isExpanded && renderTree(page._id, depth + 1)}
        </div>
      );
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[#252B42] bg-[#121524] p-5 text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#1E2438] pb-3">
          <div className="flex items-center gap-2">
            <Bookmark className="h-4 w-4 text-[#8B5CF6]" />
            <h3 className="text-base font-bold">Save to Workspace</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-gray-400 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="mt-3 rounded-lg bg-red-500/15 border border-red-500/30 px-3 py-2 text-xs text-red-300">
            {errorMsg}
          </div>
        )}

        {isCreatingNew ? (
          <form onSubmit={handleCreateNewPage} className="mt-4 space-y-3">
            <label className="block text-xs font-medium text-gray-400">
              New Page Title
            </label>
            <input
              type="text"
              autoFocus
              value={newPageTitle}
              onChange={(e) => setNewPageTitle(e.target.value)}
              placeholder="Enter page name..."
              className="w-full rounded-xl border border-[#2A3048] bg-[#0C0F1A] px-3 py-2 text-sm text-white outline-none focus:border-[#8B5CF6]"
            />
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsCreatingNew(false)}
                className="rounded-lg px-3 py-1.5 text-xs font-medium text-gray-400 hover:text-white cursor-pointer"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={isLoading || !newPageTitle.trim()}
                className="rounded-lg bg-[#6B47EB] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#7C5AF2] disabled:opacity-50 cursor-pointer"
              >
                {isLoading ? "Saving..." : "Create & Save"}
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="mt-3 max-h-72 overflow-y-auto pr-1">
              {isLoading ? (
                <div className="flex items-center justify-center py-10 text-gray-400">
                  <Loader2 className="h-5 w-5 animate-spin mr-2" />
                  <span className="text-sm">Loading pages...</span>
                </div>
              ) : pages.length === 0 ? (
                <div className="py-8 text-center text-sm text-gray-400">
                  No workspace pages found. Create one below.
                </div>
              ) : (
                renderTree(null, 0)
              )}
            </div>

            <div className="mt-4 border-t border-[#1E2438] pt-3 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setIsCreatingNew(true)}
                className="flex items-center gap-1.5 rounded-lg bg-[#1A1F33] border border-[#2A3048] px-3 py-2 text-xs font-semibold text-white hover:bg-[#232942] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5 text-[#8B5CF6]" />
                New Page
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg px-3 py-2 text-xs font-medium text-gray-400 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
