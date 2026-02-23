"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { ConversationItem } from "./conversation-item";
import { SearchBar } from "./search-bar";

interface SidebarProps {
  currentUserConvexId: Id<"users"> | undefined;
  selectedUserId: Id<"users"> | null;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onSelectUser: (userId: Id<"users">) => void;
}

export function Sidebar({
  currentUserConvexId,
  selectedUserId,
  searchQuery,
  onSearchChange,
  onSelectUser,
}: SidebarProps) {
  const conversations = useQuery(
    api.conversations.getConversationsForCurrentUser,
  );

  const searchedUsers = useQuery(
    api.users.searchUsers,
    searchQuery && currentUserConvexId
      ? {
          search: searchQuery,
          currentUserId: currentUserConvexId,
        }
      : "skip",
  );

  return (
    <div className="w-full md:w-80 flex flex-col bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-700 h-screen md:h-full">
      <div className="px-4 py-4 sm:px-6 sm:py-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
          Conversations
        </h1>
        <SearchBar value={searchQuery} onChange={onSearchChange} />
      </div>

      <div className="border-b border-slate-200 dark:border-slate-700" />

      <ScrollArea className="flex-1 overflow-y-auto">
        <div className="px-2 py-2 sm:px-3">
          {!currentUserConvexId ? (
            <div className="flex flex-col items-center justify-center h-32 text-center">
              <p className="text-slate-600 dark:text-slate-400 font-medium mb-1">
                Loading user...
              </p>
            </div>
          ) : (
            <>
              {/* 🔍 SEARCH RESULTS */}
              {searchQuery ? (
                searchedUsers && searchedUsers.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-32 text-center">
                    <p className="text-slate-600 dark:text-slate-400 font-medium mb-1">
                      No users found
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Try a different search
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {searchedUsers?.map((user) => (
                      <ConversationItem
                        key={user._id}
                        id={user._id}
                        name={user.name}
                        image={user.image}
                        lastMessageText="Start a conversation"
                        timestamp={Date.now()}
                        isActive={selectedUserId === user._id}
                        onClick={() => onSelectUser(user._id)}
                      />
                    ))}
                  </div>
                )
              ) : conversations && conversations.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-32 text-center">
                  <p className="text-slate-600 dark:text-slate-400 font-medium mb-1">
                    No conversations yet
                  </p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Start by searching for a user
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  {conversations?.map(({ conversation, user }) =>
                    user ? (
                      <ConversationItem
                        key={conversation._id}
                        id={conversation._id}
                        name={user.name}
                        image={user.image}
                        lastMessageText={conversation.lastMessageText}
                        timestamp={conversation.lastMessageAt}
                        isActive={selectedUserId === user._id}
                        onClick={() => onSelectUser(user._id)}
                      />
                    ) : null,
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
