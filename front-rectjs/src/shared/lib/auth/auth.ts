import {
  PASSWORD_EXPIRY_DAYS,
  SESSION_DURATION_HOURS,
} from "@/shared/lib/constants";
import { Campaign, CampaignStatus, Session, User } from "@/shared/types";

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function hashPassword(password: string): string {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(36);
}

export function createSession(userId: string): Session {
  const sessionId = generateId();
  const now = Date.now();

  return {
    userId,
    sessionId,
    accessToken: generateId(),
    createdAt: now,
    expiresAt: now + SESSION_DURATION_HOURS * 60 * 60 * 1000,
  };
}

export function isSessionValid(session: Session): boolean {
  return Date.now() < session.expiresAt;
}

export function isPasswordExpired(user: User): boolean {
  const expiryTime =
    user.passwordCreatedAt + PASSWORD_EXPIRY_DAYS * 24 * 60 * 60 * 1000;
  return Date.now() > expiryTime;
}

export function getCampaignStatus(campaign: Campaign): CampaignStatus {
  const now = Date.now();

  if (now < campaign.startDate) {
    return "upcoming";
  }

  if (now > campaign.endDate) {
    return "expired";
  }

  if (campaign.currentParticipants >= campaign.participantLimit) {
    return "full";
  }

  return "active";
}

export function canApplyToCampaign(campaign: Campaign): boolean {
  const status = getCampaignStatus(campaign);
  return campaign.enabled && status === "active";
}

export function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function validatePhone(phone: string): boolean {
  const phoneRegex = /^\d{6,15}$/;
  return phoneRegex.test(phone.replace(/[\s-]/g, ""));
}
