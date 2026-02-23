"use client";

interface ConversationItemProps {
  id: string;
  name: string;
  image: string;
  lastMessageText?: string;
  timestamp?: number;
  isActive: boolean;
  onClick: () => void;
}

export function ConversationItem({
  name,
  image,
  lastMessageText,
  timestamp,
  isActive,
  onClick,
}: ConversationItemProps) {
  const formatted = timestamp
    ? new Date(timestamp).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-3 py-2.5 rounded border-l-4 transition ${
        isActive
          ? "bg-muted border-primary"
          : "border-transparent hover:bg-muted/50"
      }`}
    >
      <div className="flex gap-3">
        <img
          src={image}
          alt={name}
          className="w-12 h-12 rounded-full object-cover"
        />

        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-center">
            <h3 className="font-semibold truncate">{name}</h3>
            <span className="text-xs text-muted-foreground">{formatted}</span>
          </div>

          <p className="text-sm text-muted-foreground truncate mt-0.5">
            {lastMessageText}
          </p>
        </div>
      </div>
    </button>
  );
}
