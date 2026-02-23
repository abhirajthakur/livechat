"use client";

import { ChatPanel } from "@/components/chat/chat-panel";
import { Sidebar } from "@/components/sidebar/sidebar";
import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { useState } from "react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import AppHeader from "@/components/layout/header";

export default function Home() {
  const { user } = useUser();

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
    user ? { clerkId: user.id } : "skip",
  );

  if (!currentUserConvex) {
    return (
      <div className="flex items-center justify-center h-screen">
        Loading...
      </div>
    );
  }
  const currentUserId = currentUserConvex._id;

  return (
    <div className="flex flex-col h-screen bg-background">
      <AppHeader />
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <div
          className={`${
            isMobileViewingChat ? "hidden" : "flex"
          } md:flex flex-col`}
        >
          <Sidebar
            currentUserConvexId={currentUserId}
            selectedUserId={selectedUserId}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSelectUser={handleSelectUser}
          />
        </div>

        {/* Chat Panel */}
        <div
          className={`${
            isMobileViewingChat ? "flex" : "hidden"
          } md:flex flex-col flex-1`}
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
