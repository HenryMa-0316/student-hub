"use client";

import { useState } from "react";
import { useActivityLanguage } from "@/components/ActivityLanguageProvider";

type CommentItem = {
  id: string;
  content: string;
  createdAt: string;
};

type OptionItem = {
  id: string;
  textZh: string;
  textEn: string;
  voteCount: number;
};

type PollDetailProps = {
  pollId: string;
  questionZh: string;
  questionEn: string;
  school: string;
  options: OptionItem[];
  comments: Record<string, CommentItem[]>;
  initialSelectedOptionId: string | null;
};

export function PollDetail({
  pollId,
  questionZh,
  questionEn,
  school,
  options,
  comments: initialComments,
  initialSelectedOptionId,
}: PollDetailProps) {
  const { language } = useActivityLanguage();
  const [voteCounts, setVoteCounts] = useState(
    Object.fromEntries(options.map((option) => [option.id, option.voteCount])),
  );
  const [comments, setComments] =
    useState<Record<string, CommentItem[]>>(initialComments);
  const [selectedOptionId, setSelectedOptionId] = useState(
    initialSelectedOptionId,
  );
  const [isVoteLocked, setIsVoteLocked] = useState(
    initialSelectedOptionId !== null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");

  async function submitVote() {
    if (!selectedOptionId || isVoteLocked || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setMessage("");
    try {
      const response = await fetch(`/api/polls/${pollId}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ optionId: selectedOptionId }),
      });
      const data = await response.json();
      if (!response.ok) {
        const errorMessage = data.error ?? "Vote failed.";
        window.alert(errorMessage);
        setMessage(errorMessage);
        setIsSubmitting(false);
        return;
      }
      setVoteCounts((current) => ({
        ...current,
        ...data.counts,
      }));
      setSelectedOptionId(data.selectedOptionId ?? selectedOptionId);
      setIsVoteLocked(true);
      setIsSubmitting(false);
    } catch {
      const errorMessage =
        language === "zh" ? "网络错误，请重试。" : "Network error. Please try again.";
      window.alert(errorMessage);
      setMessage(errorMessage);
      setIsSubmitting(false);
    }
  }

  async function submitComment(optionId: string) {
    const content = commentDrafts[optionId] ?? "";
    setMessage("");
    const response = await fetch(`/api/polls/${pollId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ optionId, content }),
    });
    const data = await response.json();
    if (!response.ok) {
      const errorMessage = data.error ?? "Comment failed.";
      window.alert(errorMessage);
      setMessage(errorMessage);
      return;
    }
    setComments((current) => ({
      ...current,
      [optionId]: [...(current[optionId] ?? []), data],
    }));
    setCommentDrafts((current) => ({ ...current, [optionId]: "" }));
    setMessage(language === "zh" ? "留言已提交。" : "Comment submitted.");
  }

  return (
    <main className="mx-auto max-w-3xl px-5 py-8 sm:px-8 sm:py-12">
      <a
        href="/polls"
        className="mb-6 inline-block text-sm font-medium text-zinc-600 hover:text-zinc-950"
      >
        {language === "zh" ? "← 返回投票列表" : "← Back to polls"}
      </a>

      <article className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
        <span className="inline-flex rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700">
          {school}
        </span>
        <h1 className="mt-4 text-3xl font-bold text-zinc-950">
          {language === "zh" ? questionZh : questionEn}
        </h1>

        {message && (
          <p className="mt-4 rounded-lg bg-zinc-100 px-4 py-3 text-sm text-zinc-700">
            {message}
          </p>
        )}
        {isVoteLocked && selectedOptionId && (
          <p className="mt-4 rounded-lg bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
            {language === "zh" ? "You voted: " : "You voted: "}
            {options.find((option) => option.id === selectedOptionId)?.[
              language === "zh" ? "textZh" : "textEn"
            ]}
          </p>
        )}

        <div className="mt-8 space-y-6">
          {options.map((option) => (
            <section
              key={option.id}
              className="rounded-xl border border-zinc-200 p-4"
            >
              <label
                className={`flex items-center justify-between gap-4 rounded-lg ${
                  isVoteLocked
                    ? "cursor-not-allowed"
                    : "cursor-pointer"
                }`}
              >
                <div>
                  <h2 className="font-semibold text-zinc-950">
                    {language === "zh" ? option.textZh : option.textEn}
                  </h2>
                  <p className="mt-1 text-sm text-zinc-600">
                    {voteCounts[option.id] ?? 0}{" "}
                    {language === "zh" ? "票" : "votes"}
                  </p>
                </div>
                <input
                  type="radio"
                  name="poll-option"
                  value={option.id}
                  checked={selectedOptionId === option.id}
                  disabled={isVoteLocked}
                  onChange={() => setSelectedOptionId(option.id)}
                  className="h-5 w-5 accent-zinc-950"
                />
              </label>

              <div className="mt-5 border-t border-zinc-100 pt-4">
                <h3 className="text-sm font-semibold text-zinc-700">
                  {language === "zh" ? "留言" : "Comments"}
                </h3>
                <div className="mt-3 space-y-2">
                  {(comments[option.id] ?? []).map((comment) => (
                    <p
                      key={comment.id}
                      className="rounded-lg bg-zinc-50 px-3 py-2 text-sm text-zinc-700"
                    >
                      {comment.content}
                    </p>
                  ))}
                  {(comments[option.id] ?? []).length === 0 && (
                    <p className="text-sm text-zinc-500">
                      {language === "zh" ? "暂无留言。" : "No comments yet."}
                    </p>
                  )}
                </div>
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    void submitComment(option.id);
                  }}
                  className="mt-4"
                >
                  <textarea
                    value={commentDrafts[option.id] ?? ""}
                    onChange={(event) =>
                      setCommentDrafts((current) => ({
                        ...current,
                        [option.id]: event.target.value,
                      }))
                    }
                    maxLength={500}
                    rows={3}
                    required
                    placeholder={
                      language === "zh" ? "写留言..." : "Write a comment..."
                    }
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-950 outline-none focus:border-zinc-900"
                  />
                  <button
                    type="submit"
                    className="mt-2 rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
                  >
                    {language === "zh" ? "提交留言" : "Submit"}
                  </button>
                </form>
              </div>
            </section>
          ))}
        </div>
        <button
          type="button"
          onClick={() => void submitVote()}
          disabled={isVoteLocked || !selectedOptionId || isSubmitting}
          className="mt-6 w-full rounded-lg bg-zinc-950 px-4 py-3 text-sm font-medium text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:text-zinc-600"
        >
          {isVoteLocked
            ? language === "zh"
              ? "已投票"
              : "Already voted"
            : isSubmitting
              ? language === "zh"
                ? "提交中..."
                : "Submitting..."
              : language === "zh"
                ? "Submit vote"
                : "Submit vote"}
        </button>
      </article>
    </main>
  );
}
