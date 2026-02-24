"use client";

import { useMutation, useQuery } from "convex/react";
import { useEffect, useRef, useState } from "react";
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
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const [showNewMessageButton, setShowNewMessageButton] = useState(false);
  const [newMessageCount, setNewMessageCount] = useState(0);

  const selectedUser = useQuery(
    api.users.getUserById,
    selectedUserConvexId ? { userId: selectedUserConvexId } : "skip",
  );

  const conversation = useQuery(
    api.conversations.getConversation,
    selectedUserConvexId
      ? { userA: currentUserConvexId, userB: selectedUserConvexId }
      : "skip",
  );

  const messages = useQuery(
    api.messages.getMessages,
    conversation?._id ? { conversationId: conversation._id } : "skip",
  );

  const getOrCreateConversation = useMutation(
    api.conversations.getOrCreateConversation,
  );
  const sendMessage = useMutation(api.messages.sendMessage);
  const markAsRead = useMutation(api.conversations.markAsRead);

  // Mark as read when conversation opens or new messages arrive
  useEffect(() => {
    if (conversation?._id) markAsRead({ conversationId: conversation._id });
  }, [conversation?._id, messages?.length]);

  // Reset scroll state when switching conversations
  useEffect(() => {
    setShowNewMessageButton(false);
    setNewMessageCount(0);
    // Jump instantly to bottom on conversation switch (no smooth scroll)
    setTimeout(() => {
      scrollRef.current?.scrollIntoView({ behavior: "instant" });
    }, 0);
  }, [selectedUserConvexId]);

  // Smart scroll: auto-scroll if at bottom, show button if scrolled up
  useEffect(() => {
    if (!messages?.length) return;

    const timer = setTimeout(() => {
      const container = messagesContainerRef.current;
      if (!container || !scrollRef.current) return;

      const { scrollTop, scrollHeight, clientHeight } = container;
      const isAtBottom = scrollHeight - scrollTop - clientHeight < 100;

      if (isAtBottom) {
        scrollRef.current.scrollIntoView({ behavior: "smooth" });
        setShowNewMessageButton(false);
        setNewMessageCount(0);
      } else {
        // User is scrolled up — don't force scroll, show button instead
        setShowNewMessageButton(true);
        setNewMessageCount((prev) => prev + 1);
      }
    }, 0);

    return () => clearTimeout(timer);
  }, [messages?.length]);

  // Scroll detection to hide button when user manually scrolls to bottom
  useEffect(() => {
    const container = messagesContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      const isAtBottom = scrollHeight - scrollTop - clientHeight < 100;
      if (isAtBottom) {
        setShowNewMessageButton(false);
        setNewMessageCount(0);
      }
    };

    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  const handleScrollToLatest = () => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
    setShowNewMessageButton(false);
    setNewMessageCount(0);
  };

  if (!selectedUserConvexId) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-muted-foreground">Select a conversation</p>
      </div>
    );
  }

  if (!selectedUser) return null;

  return (
    <div className="flex flex-col bg-background h-full">
      <ChatHeader
        userName={selectedUser.name}
        userImage={selectedUser.image}
        isOnline={selectedUser.isOnline}
        onBack={onBack}
        showBack={showBack}
      />

      {/* Messages container */}
      <div
        ref={messagesContainerRef}
        className="flex-1 min-h-0 overflow-y-auto px-4 py-6 scroll-smooth relative"
      >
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

      {showNewMessageButton && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-10">
          <button
            onClick={handleScrollToLatest}
            className="flex items-center gap-2 bg-primary text-primary-foreground text-sm font-medium px-4 py-2 rounded-full shadow-lg hover:bg-primary/90 transition"
          >
            ↓{" "}
            {newMessageCount > 1
              ? `${newMessageCount} new messages`
              : "New message"}
          </button>
        </div>
      )}

      <MessageInput
        onSend={async (text) => {
          if (!selectedUserConvexId) return;
          const conversationId = await getOrCreateConversation({
            userA: currentUserConvexId,
            userB: selectedUserConvexId,
          });
          await sendMessage({
            conversationId,
            senderId: currentUserConvexId,
            body: text,
          });
        }}
      />
    </div>
  );
}
