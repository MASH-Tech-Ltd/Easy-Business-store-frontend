"use client";

import React, { useState, useEffect } from "react";
import { FaWhatsapp, FaFacebookMessenger } from "react-icons/fa";
import { X } from "lucide-react";

export interface ChatWidgetConfig {
  enabled?: boolean;
  whatsappEnabled?: boolean;
  whatsappNumber?: string;
  whatsappMessage?: string;
  messengerEnabled?: boolean;
  messengerUsername?: string;
  autoOpen?: boolean;
  displayStyle?: "expandable" | "stacked";
  greetingText?: string;
}

interface FloatingChatWidgetProps {
  chatWidget?: ChatWidgetConfig | null;
  storeName?: string;
  primaryColor?: string;
}

function buildWhatsAppUrl(rawInput?: string, rawMessage?: string): string | null {
  if (!rawInput || !rawInput.trim()) return null;
  const trimmed = rawInput.trim();
  const message = (rawMessage || "").trim();

  if (/^https?:\/\//i.test(trimmed)) {
    if (!message) return trimmed;
    const separator = trimmed.includes("?") ? "&" : "?";
    return `${trimmed}${separator}text=${encodeURIComponent(message)}`;
  }

  let digits = trimmed.replace(/[^\d]/g, "");
  if (!digits) return null;

  // Normalize 11-digit Bangladeshi mobile numbers (01XXXXXXXXX -> 8801XXXXXXXXX)
  if (digits.length === 11 && digits.startsWith("01")) {
    digits = `88${digits}`;
  }

  const base = `https://wa.me/${digits}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

function buildMessengerUrl(rawInput?: string): string | null {
  if (!rawInput || !rawInput.trim()) return null;
  const trimmed = rawInput.trim();

  if (/^https?:\/\/(www\.)?m\.me\//i.test(trimmed)) {
    return trimmed;
  }

  if (/^https?:\/\/(www\.|m\.|web\.)?facebook\.com\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      const profileId = parsed.searchParams.get("id");
      if (profileId) {
        return `https://m.me/${profileId.trim()}`;
      }
      const segments = parsed.pathname
        .split("/")
        .map((s) => s.trim())
        .filter(Boolean);
      const pageHandle = segments[segments.length - 1];
      if (pageHandle && pageHandle.toLowerCase() !== "profile.php") {
        return `https://m.me/${pageHandle}`;
      }
    } catch {
      return trimmed;
    }
  }

  const cleanHandle = trimmed
    .replace(/^@/, "")
    .replace(/^m\.me\//i, "")
    .replace(/^facebook\.com\//i, "")
    .replace(/^\/+|\/+$/g, "")
    .trim();

  if (!cleanHandle) return null;
  return `https://m.me/${cleanHandle}`;
}

export default function FloatingChatWidget({
  chatWidget,
}: FloatingChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [hasAutoOpened, setHasAutoOpened] = useState(false);

  const isEnabled = Boolean(chatWidget?.enabled);
  const whatsappUrl = chatWidget?.whatsappEnabled
    ? buildWhatsAppUrl(chatWidget?.whatsappNumber, chatWidget?.whatsappMessage)
    : null;
  const messengerUrl = chatWidget?.messengerEnabled
    ? buildMessengerUrl(chatWidget?.messengerUsername)
    : null;

  const hasWhatsApp = Boolean(whatsappUrl);
  const hasMessenger = Boolean(messengerUrl);
  const activeCount = (hasWhatsApp ? 1 : 0) + (hasMessenger ? 1 : 0);

  useEffect(() => {
    if (!isEnabled || activeCount === 0) return;
    if (chatWidget?.autoOpen && !hasAutoOpened) {
      const timer = setTimeout(() => {
        setIsOpen(true);
        setHasAutoOpened(true);
      }, 1800);
      return () => clearTimeout(timer);
    }
  }, [isEnabled, activeCount, chatWidget?.autoOpen, hasAutoOpened]);

  // Conditional rendering: hide completely if disabled or no valid channel is configured
  if (!isEnabled || activeCount === 0) {
    return null;
  }

  const greetingText =
    chatWidget?.greetingText?.trim() || "Need help? Chat with us!";

  // Render clean, separate stacked circular buttons (never mixed/overlapping) across all themes
  return (
    <div
      data-nosnippet="true"
      className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-[9990] flex flex-col items-end gap-3"
    >
      {isOpen && (
        <div className="mb-0.5 bg-white text-gray-800 text-xs font-semibold px-3.5 py-2 rounded-2xl shadow-lg border border-gray-100 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
          <span>{greetingText}</span>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="text-gray-400 hover:text-gray-600 p-0.5 cursor-pointer"
            aria-label="Dismiss greeting"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {hasWhatsApp && whatsappUrl && (
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="group relative flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#25D366] hover:bg-[#20bd5a] text-white shadow-[0_8px_24px_rgba(37,211,102,0.38)] hover:shadow-[0_10px_28px_rgba(37,211,102,0.5)] hover:scale-105 active:scale-95 transition-all duration-200"
        >
          <span className="hidden sm:block absolute right-16 whitespace-nowrap bg-gray-900/90 text-white text-xs font-semibold px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity shadow-md">
            WhatsApp
          </span>
          <FaWhatsapp className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
        </a>
      )}

      {hasMessenger && messengerUrl && (
        <a
          href={messengerUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on Facebook Messenger"
          className="group relative flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-tr from-[#006AFF] via-[#0084FF] to-[#00B2FF] text-white shadow-[0_8px_24px_rgba(0,132,255,0.38)] hover:shadow-[0_10px_28px_rgba(0,132,255,0.5)] hover:scale-105 active:scale-95 transition-all duration-200"
        >
          <span className="hidden sm:block absolute right-16 whitespace-nowrap bg-gray-900/90 text-white text-xs font-semibold px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity shadow-md">
            Messenger
          </span>
          <FaFacebookMessenger className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
        </a>
      )}
    </div>
  );
}
