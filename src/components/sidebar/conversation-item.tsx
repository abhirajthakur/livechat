"use client";

import Image from "next/image";

interface ConversationItemProps {
  id: string;
  name: string;
  image: string;
  lastMessageText?: string;
  timestamp?: number;
  isActive: boolean;
  isOnline?: boolean;
  unreadCount?: number;
  onClick: () => void;
}

export function ConversationItem({
  name,
  image,
  lastMessageText,
  timestamp,
  isActive,
  isOnline,
  unreadCount,
  onClick,
}: ConversationItemProps) {
  const formatted = timestamp
    ? (() => {
        const diff = Date.now() - timestamp;
        const mins = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);
        if (mins < 1) return "now";
        if (mins < 60) return `${mins}m ago`;
        if (hours < 24) return `${hours}h ago`;
        return `${days}d ago`;
      })()
    : "";

  return (
    <div
      onClick={onClick}
      className={`flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer transition-colors border-l-4 ${
        isActive
          ? "bg-blue-50 dark:bg-blue-950 border-blue-500"
          : "border-transparent hover:bg-slate-100 dark:hover:bg-slate-800"
      }`}
    >
      <div className="relative shrink-0">
        <Image
          width={48}
          height={48}
          src={image}
          alt={name}
          className="w-12 h-12 rounded-full object-cover"
        />
        <span
          className={`absolute bottom-0 right-0 w-3 h-3 border-2 border-white dark:border-slate-950 rounded-full ${
            isOnline ? "bg-green-500" : "bg-slate-300 dark:bg-slate-600"
          }`}
        />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-center gap-2">
          <h3 className="font-semibold text-slate-900 dark:text-white truncate text-sm">
            {name}
          </h3>
          <div className="flex items-center gap-1.5 shrink-0">
            {!!unreadCount && (
              <span className="bg-blue-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
            <span className="text-xs text-slate-400 whitespace-nowrap">
              {formatted}
            </span>
          </div>
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400 truncate mt-0.5">
          {lastMessageText}
        </p>
      </div>
    </div>
  );
}
