interface MessageItemProps {
  text: string;
  timestamp: number;
  isOwn: boolean;
}

export function MessageItem({ text, timestamp, isOwn }: MessageItemProps) {
  const date = new Date(timestamp);
  const now = new Date();

  const isToday = date.toDateString() === now.toDateString();

  const formatted = isToday
    ? date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : date.toLocaleString([], {
        month: "short",
        day: "numeric",
        year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
        hour: "2-digit",
        minute: "2-digit",
      });

  return (
    <div className={`flex ${isOwn ? "justify-end" : "justify-start"} mb-4`}>
      <div
        className={`flex flex-col ${
          isOwn ? "items-end" : "items-start"
        } max-w-xs`}
      >
        <div
          className={`rounded-2xl px-4 py-2.5 ${
            isOwn
              ? "bg-blue-600 text-white"
              : "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white"
          }`}
        >
          <p className="text-sm wrap-break-word">{text}</p>
        </div>

        <span className="text-xs text-muted-foreground mt-1">{formatted}</span>
      </div>
    </div>
  );
}
