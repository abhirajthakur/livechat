"use client";

import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ChatHeaderProps {
  userName: string;
  userImage: string;
  onBack?: () => void;
  showBack?: boolean;
}

export function ChatHeader({
  userName,
  userImage,
  onBack,
  showBack = false,
}: ChatHeaderProps) {
  return (
    <div className="sticky top-0 flex items-center h-16 border-b px-4 sm:px-6">
      <div className="flex items-center gap-3">
        {showBack && (
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={onBack}
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
        )}

        <div className="relative">
          <img
            src={userImage}
            alt={userName}
            className="w-10 h-10 rounded-full object-cover"
          />
        </div>

        <div>
          <h2 className="font-semibold">{userName}</h2>
        </div>
      </div>
    </div>
  );
}
