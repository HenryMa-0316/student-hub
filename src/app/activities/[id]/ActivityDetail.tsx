"use client";

import { useActivityLanguage } from "@/components/ActivityLanguageProvider";

type ActivityDetailProps = {
  activity: {
    titleZh: string;
    titleEn: string;
    date: Date;
    location: string;
    school: string;
    contentZh: string;
    contentEn: string;
  };
};

export function ActivityDetail({ activity }: ActivityDetailProps) {
  const { language } = useActivityLanguage();

  return (
    <main className="mx-auto max-w-3xl px-5 py-8 sm:px-8 sm:py-12">
      <a
        href="/activities"
        className="mb-6 inline-block text-sm font-medium text-zinc-600 hover:text-zinc-950"
      >
        {language === "zh" ? "← 返回活动列表" : "← Back to activities"}
      </a>

      <article className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-4">
          <span className="inline-flex rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700">
            {activity.school}
          </span>
        </div>
        <h1 className="text-3xl font-bold text-zinc-950">
          {language === "zh" ? activity.titleZh : activity.titleEn}
        </h1>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-zinc-600">
          <time dateTime={activity.date.toISOString()}>
            {new Intl.DateTimeFormat(language === "zh" ? "zh-CN" : "en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
              timeZone: "UTC",
            }).format(activity.date)}
          </time>
          <span>{activity.location}</span>
        </div>
        <div className="mt-8 whitespace-pre-wrap text-base leading-7 text-zinc-700">
          {language === "zh" ? activity.contentZh : activity.contentEn}
        </div>
      </article>
    </main>
  );
}
