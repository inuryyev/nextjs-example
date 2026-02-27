"use client";

import React from "react";

type Tone = "default" | "danger" | "warning";

type FeedbackStateProps = {
  title: string;
  description?: string;
  tone?: Tone;
  centered?: boolean;
  action?: React.ReactNode;
  className?: string;
};

const toneClasses: Record<Tone, string> = {
  default: "border-default-200 bg-content1 text-default-700",
  danger: "border-danger-200 bg-danger-50 text-danger",
  warning: "border-warning-200 bg-warning-50 text-warning-700",
};

export function FeedbackState({
  title,
  description,
  tone = "default",
  centered = false,
  action,
  className = "",
}: FeedbackStateProps) {
  const layoutClass = centered
    ? "min-h-[50vh] flex items-center justify-center"
    : "";

  return (
    <div className={`${layoutClass} ${className}`.trim()}>
      <div
        className={`w-full rounded-large border p-4 ${toneClasses[tone]}`}
      >
        <div className={`${centered ? "text-center" : ""}`}>
          <p className="font-medium">{title}</p>
          {description ? (
            <p className="text-sm opacity-80 mt-1">{description}</p>
          ) : null}
          {action ? <div className="mt-4">{action}</div> : null}
        </div>
      </div>
    </div>
  );
}

export function LoadingState({ title = "Loading..." }: { title?: string }) {
  return <FeedbackState title={title} centered tone="default" />;
}

