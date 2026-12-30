"use client";

import Link from "next/link";
import { useActivityLanguage } from "@/components/ActivityLanguageProvider";

type PollListItem = {
  id: string;
  questionZh: string;
  questionEn: string;
  school: string;
};

export function PollList({ polls }: { polls: PollListItem[] }) {
  const { language } = useActivityLanguage();

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {polls.map((poll) => (
        <Link
          key={poll.id}
          href={`/polls/${poll.id}`}
          className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-md"
        >
          <span className="inline-flex rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700">
            {poll.school}
          </span>
          <h2 className="mt-3 text-lg font-semibold text-zinc-950">
            {language === "zh" ? poll.questionZh : poll.questionEn}
          </h2>
          <p className="mt-4 text-sm font-medium text-zinc-700">
            {language === "zh" ? "查看 / 投票 →" : "View / Vote →"}
          </p>
        </Link>
      ))}
    </div>
  );
}
