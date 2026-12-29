"use client";

import Link from "next/link";
import { useActivityLanguage } from "@/components/ActivityLanguageProvider";

type ActivityListItem = {
  id: string;
  titleZh: string;
  titleEn: string;
  date: Date;
  location: string;
  school: string;
};

export function ActivityList({ activities }: { activities: ActivityListItem[] }) {
  const { language } = useActivityLanguage();

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {activities.map((activity) => (
        <Link
          key={activity.id}
          href={`/activities/${activity.id}`}
          className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-md"
        >
          <div className="mb-3">
            <span className="inline-flex rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700">
              {activity.school}
            </span>
          </div>
          <h2 className="text-lg font-semibold text-zinc-950">
            {language === "zh" ? activity.titleZh : activity.titleEn}
          </h2>
          <p className="mt-3 text-sm text-zinc-600">
            {new Intl.DateTimeFormat(language === "zh" ? "zh-CN" : "en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
              timeZone: "UTC",
            }).format(activity.date)}
          </p>
          <p className="mt-1 text-sm text-zinc-600">{activity.location}</p>
        </Link>
      ))}
    </div>
  );
}
