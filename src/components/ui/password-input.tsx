"use client";

import { useId, useState, type InputHTMLAttributes } from "react";

export function PasswordInput({
  className = "",
  id,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="relative">
      <input
        {...props}
        id={inputId}
        type={isVisible ? "text" : "password"}
        className={`${className} pr-14`}
      />
      <button
        type="button"
        onClick={() => setIsVisible((current) => !current)}
        aria-label={isVisible ? "Hide password" : "Show password"}
        aria-pressed={isVisible}
        title={isVisible ? "Hide password" : "Show password"}
        className="absolute inset-y-0 right-4 inline-flex items-center text-(--quiet-text) transition hover:text-(--foreground)"
      >
        {isVisible ? (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 3l18 18" />
            <path d="M10.6 10.7a2 2 0 0 0 2.8 2.8" />
            <path d="M9.4 5.1A10.9 10.9 0 0 1 12 4.8c5 0 8.8 3 10 7.2a11.8 11.8 0 0 1-4 5.5" />
            <path d="M6.7 6.7A11.8 11.8 0 0 0 2 12c.8 2.7 2.8 4.9 5.4 6.2" />
          </svg>
        ) : (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M2 12s3.6-7.2 10-7.2S22 12 22 12s-3.6 7.2-10 7.2S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        )}
      </button>
    </div>
  );
}
