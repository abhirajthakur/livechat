"use client";

import { useMutation, useQuery } from "convex/react";
import { useEffect, useRef } from "react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { ChatHeader } from "./chat-header";
import { MessageInput } from "./message-input";
import { MessageItem } from "./message-item";

interface ChatPanelProps {
  selectedUserConvexId: Id<"users"> | null;
  currentUserConvexId: Id<"users">;
  onBack?: () => void;
  showBack?: boolean;
}

export function ChatPanel({
  selectedUserConvexId,
  currentUserConvexId,
  onBack,
  showBack = false,
}: ChatPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const selectedUser = useQuery(
    api.users.getUserById,
    selectedUserConvexId ? { userId: selectedUserConvexId } : "skip",
  );

  const conversation = useQuery(
    api.messages.getConversation,
    selectedUserConvexId
      ? {
          userA: currentUserConvexId,
          userB: selectedUserConvexId,
        }
      : "skip",
  );

  const messages = useQuery(
    api.messages.getMessages,
    conversation?._id ? { conversationId: conversation._id } : "skip",
  );

  const sendMessage = useMutation(api.messages.sendMessage);

  // Auto-scroll on new messages
  useEffect(() => {
    if (!messages) return;
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (!selectedUserConvexId) {
    return (
      <div className="flex-1 flex items-center justify-center">
        Select a conversation
      </div>
    );
  }

  if (!selectedUser) {
    return null;
  }

  return (
    <div className="flex flex-col bg-background max-h-screen md:h-full">
      <ChatHeader
        userName={selectedUser.name}
        userImage={selectedUser.image}
        onBack={onBack}
        showBack={showBack}
      />

      <div className="flex-1 overflow-y-auto px-4 py-6 scroll-smooth">
        {!messages || messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-muted-foreground">
              No messages yet. Say hello 👋
            </p>
          </div>
        ) : (
          <>
            {messages.map((msg) => (
              <MessageItem
                key={msg._id}
                text={msg.body}
                timestamp={msg.createdAt}
                isOwn={msg.senderId === currentUserConvexId}
              />
            ))}
            <div ref={scrollRef} />
          </>
        )}
      </div>

      <MessageInput
        onSend={async (text) => {
          if (!selectedUserConvexId) return;

          await sendMessage({
            senderId: currentUserConvexId,
            receiverId: selectedUserConvexId,
            body: text,
          });
        }}
      />
    </div>
  );
}
