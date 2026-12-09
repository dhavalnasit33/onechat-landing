export type UploadLimitScope = "deepResearch" | "aiChat";
export type UserUploadTier = "limitedTrial" | "standard" | "premium";

export interface UploadLimitRule {
  maxFiles: number;
  maxTotalBytes: number;
  maxMb: number;
}

export interface UploadValidationResult {
  allowed: boolean;
  isTrialBlocked: boolean;
  errorMessage?: string;
  rule: UploadLimitRule;
  tier: UserUploadTier;
}

const MB = 1024 * 1024;

export function resolveUserUploadTier(options?: {
  plan?: string;
  isTrialing?: boolean;
}): UserUploadTier {
  if (options?.isTrialing) {
    return "limitedTrial";
  }

  let plan = (options?.plan || "").trim().toLowerCase();
  let isTrialing = options?.isTrialing ?? false;

  if (!plan && typeof window !== "undefined") {
    try {
      const rawUser =
        localStorage.getItem("flutter.user_data") ||
        localStorage.getItem("user_data") ||
        localStorage.getItem("user");
      if (rawUser) {
        const parsed =
          typeof rawUser === "string" ? JSON.parse(rawUser) : rawUser;
        isTrialing = parsed?.subscription_status === "trialing";
        plan = String(parsed?.plan || parsed?.subscription_plan || "")
          .trim()
          .toLowerCase();
      }
    } catch {
      return "limitedTrial";
    }
  }

  if (isTrialing) {
    return "limitedTrial";
  }

  if (plan === "pro_max" || plan === "pro max" || plan === "premium") {
    return "premium";
  }

  if (plan === "pro" || plan === "standard" || plan === "lite") {
    return "standard";
  }

  // free, basic, trial, none, or empty => limitedTrial
  return "limitedTrial";
}

export function getUploadLimitRule(
  scope: UploadLimitScope,
  tier: UserUploadTier = resolveUserUploadTier()
): UploadLimitRule {
  if (tier === "limitedTrial") {
    return { maxFiles: 0, maxTotalBytes: 0, maxMb: 0 };
  }

  if (scope === "deepResearch") {
    return tier === "premium"
      ? { maxFiles: 10, maxTotalBytes: 400 * MB, maxMb: 400 }
      : { maxFiles: 5, maxTotalBytes: 300 * MB, maxMb: 300 };
  }

  return tier === "premium"
    ? { maxFiles: 15, maxTotalBytes: 400 * MB, maxMb: 400 }
    : { maxFiles: 10, maxTotalBytes: 300 * MB, maxMb: 300 };
}

export function totalBytesOfFiles(files: File[]): number {
  return files.reduce((sum, f) => sum + (f.size || 0), 0);
}

export function validateFileSelection(
  scope: UploadLimitScope,
  currentFiles: File[],
  newFiles: File[],
  options?: { plan?: string; isTrialing?: boolean }
): UploadValidationResult {
  const tier = resolveUserUploadTier(options);
  const rule = getUploadLimitRule(scope, tier);

  if (tier === "limitedTrial" || rule.maxFiles <= 0) {
    return {
      allowed: false,
      isTrialBlocked: true,
      rule,
      tier,
      errorMessage:
        "File uploads are not available on the Limited Trial plan. Please upgrade to Standard or Premium.",
    };
  }

  const combinedCount = currentFiles.length + newFiles.length;
  if (combinedCount > rule.maxFiles) {
    const upgradeHint =
      tier === "standard" ? " Upgrade to Premium for higher limits." : "";
    return {
      allowed: false,
      isTrialBlocked: false,
      rule,
      tier,
      errorMessage: `You can upload up to ${rule.maxFiles} files per request on your current plan.${upgradeHint}`,
    };
  }

  const combinedBytes =
    totalBytesOfFiles(currentFiles) + totalBytesOfFiles(newFiles);
  if (combinedBytes > rule.maxTotalBytes) {
    const upgradeHint =
      tier === "standard" ? " Upgrade to Premium for up to 400 MB." : "";
    return {
      allowed: false,
      isTrialBlocked: false,
      rule,
      tier,
      errorMessage: `Combined file size exceeds your ${rule.maxMb} MB per-request limit.${upgradeHint}`,
    };
  }

  return {
    allowed: true,
    isTrialBlocked: false,
    rule,
    tier,
  };
}
