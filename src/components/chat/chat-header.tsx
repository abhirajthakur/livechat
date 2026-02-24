"use client";

import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface ChatHeaderProps {
  userName: string;
  userImage: string;
  onBack?: () => void;
  showBack?: boolean;
  isOnline: boolean;
}

export function ChatHeader({
  userName,
  userImage,
  onBack,
  showBack = false,
  isOnline,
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

        <div className="relative w-10 h-10 rounded-full bg-blue-600 dark:bg-blue-500 flex items-center justify-center text-white text-lg font-semibold shrink-0">
          <Image
            src={userImage}
            alt={userName}
            width={40}
            height={40}
            className="w-10 h-10 rounded-full object-cover"
          />
          <div
            className={cn(
              "absolute bg-slate-400 bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white",
              {
                "bg-green-400": isOnline,
              },
            )}
          />
        </div>
        <div>
          <h2 className="font-semibold">{userName}</h2>
        </div>
      </div>
    </div>
  );
}
