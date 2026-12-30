import { ActivityLanguageProvider } from "@/components/ActivityLanguageProvider";
import { ActivityLanguageToggle } from "@/components/ActivityLanguageToggle";
import { SessionHeaderActions } from "@/components/SessionHeaderActions";
import type { ReactNode } from "react";

export default function ActivitiesLayout({ children }: { children: ReactNode }) {
  return (
    <ActivityLanguageProvider>
      <div className="min-h-full bg-zinc-50">
        <header className="border-b border-zinc-200 bg-white">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4 sm:px-8">
            <a
              href="/activities"
              className="text-lg font-semibold text-zinc-950"
            >
              Student Hub
            </a>
            <div className="flex items-center gap-2">
              <ActivityLanguageToggle />
              <SessionHeaderActions />
            </div>
          </div>
        </header>
        {children}
      </div>
    </ActivityLanguageProvider>
  );
}
