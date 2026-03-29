"use client";

import { useState } from "react";

import {
  defaultGeneratorOptions,
  generatePassword,
  getPasswordStrength,
} from "@/lib/password-generator";
import type { GeneratorOptions } from "@/types";

type PasswordGeneratorPanelProps = {
  onUsePassword?: (password: string) => void;
  initialPassword?: string;
};

export function PasswordGeneratorPanel({
  onUsePassword,
  initialPassword = "",
}: PasswordGeneratorPanelProps) {
  const [options, setOptions] = useState<GeneratorOptions>(defaultGeneratorOptions);
  const [password, setPassword] = useState(initialPassword);

  const strength = getPasswordStrength(password);

  return (
    <div className="theme-panel rounded-3xl p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-(--foreground)">Password generator</h3>
          <p className="text-sm text-(--muted)">Tune the rules, then generate a new secret instantly.</p>
        </div>
        <button
          type="button"
          onClick={() => setPassword(generatePassword(options))}
          className="btn btn-secondary btn-pill"
        >
          Generate
        </button>
      </div>
      <div className="mt-5 rounded-2xl border border-(--panel-border) bg-(--panel-muted) px-4 py-4 text-sm">
        <div className="break-all font-mono">{password || "Choose at least one character rule."}</div>
        <div className="mt-2 text-xs text-(--quiet-text)">Strength: {strength.label}</div>
      </div>
      {onUsePassword ? (
        <button
          type="button"
          onClick={() => onUsePassword(password)}
          className="btn btn-outline btn-block mt-4"
        >
          Use this password
        </button>
      ) : null}
      <div className="mt-6 space-y-4 text-sm text-(--soft-text)">
        <label className="block space-y-2">
          <span className="font-medium">Length: {options.length}</span>
          <input
            type="range"
            min={8}
            max={40}
            value={options.length}
            onChange={(event) => {
              const nextOptions = { ...options, length: Number(event.target.value) };
              setOptions(nextOptions);
              setPassword(generatePassword(nextOptions));
            }}
            className="w-full"
            style={{ accentColor: "var(--control-accent)" }}
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            ["includeUppercase", "Uppercase letters"],
            ["includeLowercase", "Lowercase letters"],
            ["includeNumbers", "Numbers"],
            ["includeSymbols", "Symbols"],
            ["excludeAmbiguous", "Exclude ambiguous"],
          ].map(([key, label]) => (
            <label key={key} className="theme-panel-muted flex items-center gap-3 rounded-2xl px-4 py-3">
              <input
                type="checkbox"
                checked={options[key as keyof GeneratorOptions] as boolean}
                onChange={(event) => {
                  const nextOptions = {
                    ...options,
                    [key]: event.target.checked,
                  } as GeneratorOptions;

                  setOptions(nextOptions);
                  setPassword(generatePassword(nextOptions));
                }}
                style={{ accentColor: "var(--control-accent)" }}
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
