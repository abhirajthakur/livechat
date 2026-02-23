"use client";

import { Button } from "@/components/ui/button";
import { useStoreUser } from "@/hooks/useStoreUser";
import { SignInButton, UserButton, useUser } from "@clerk/nextjs";

export default function AppHeader() {
  const { isLoading, isAuthenticated } = useStoreUser();
  const { user } = useUser();

  return (
    <header className="flex items-center justify-between h-16 px-6 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 shadow-sm">
      <h1 className="text-2xl font-bold text-blue-700 dark:text-blue-400">
        LiveChat
      </h1>

      <div className="flex items-center gap-4">
        {isLoading ? (
          <div className="text-sm text-slate-500">Loading...</div>
        ) : isAuthenticated && user ? (
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
              {user.fullName ||
                user.username ||
                user.primaryEmailAddress?.emailAddress}
            </span>

            <UserButton
              appearance={{
                elements: {
                  avatarBox: "w-8 h-8",
                  userButtonPopoverCard: "shadow-xl",
                },
              }}
            />
          </div>
        ) : (
          <SignInButton mode="modal">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
              Sign In
            </Button>
          </SignInButton>
        )}
      </div>
    </header>
  );
}
