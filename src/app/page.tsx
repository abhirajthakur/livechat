"use client";

import { ChatPanel } from "@/components/chat/chat-panel";
import AppHeader from "@/components/layout/header";
import { Sidebar } from "@/components/sidebar/sidebar";
import { useStoreUser } from "@/hooks/useStoreUser";
import { cn } from "@/lib/utils";
import { useUser } from "@clerk/nextjs";
import { useMutation, useQuery } from "convex/react";
import { useEffect, useState } from "react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";

export default function Home() {
  const { user } = useUser();
  const { isLoading, isAuthenticated } = useStoreUser();
  const [selectedUserId, setSelectedUserId] = useState<Id<"users"> | null>(
    null,
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [isMobileViewingChat, setIsMobileViewingChat] = useState(false);

  const handleSelectUser = (userId: Id<"users">) => {
    setSelectedUserId(userId);
    setIsMobileViewingChat(true);
  };

  const currentUserConvex = useQuery(
    api.users.getUserByClerkId,
    isAuthenticated && user ? { clerkId: user.id } : "skip",
  );

  const setOnlineStatus = useMutation(api.users.setOnlineStatus);

  useEffect(() => {
    setOnlineStatus({ isOnline: true });
    const handleUnload = () => setOnlineStatus({ isOnline: false });
    window.addEventListener("beforeunload", handleUnload);
    return () => {
      setOnlineStatus({ isOnline: false });
      window.removeEventListener("beforeunload", handleUnload);
    };
  }, [currentUserConvex?._id]);

  if (isLoading || !currentUserConvex) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  const currentUserId = currentUserConvex._id;

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
      <AppHeader />
      <div className="flex flex-1 min-h-0">
        <div
          className={cn(
            "md:flex w-full md:w-80 flex-col shrink-0",
            isMobileViewingChat ? "hidden" : "flex",
          )}
        >
          <Sidebar
            currentUserConvexId={currentUserId}
            selectedUserId={selectedUserId}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSelectUser={handleSelectUser}
          />
        </div>
        <div
          className={cn(
            "md:flex flex-col flex-1 min-w-0 min-h-0",
            isMobileViewingChat ? "flex" : "hidden",
          )}
        >
          <ChatPanel
            selectedUserConvexId={selectedUserId}
            currentUserConvexId={currentUserId}
            onBack={() => setIsMobileViewingChat(false)}
            showBack={isMobileViewingChat}
          />
        </div>
      </div>
    </div>
  );
}
