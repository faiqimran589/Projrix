"use client";

import React, { useMemo, useState } from "react";
import { University } from "@/lib/api";

interface UniversityComboboxProps {
  value: string;
  onChange: (name: string) => void;
  universities: University[];
  placeholder?: string;
  className?: string;
}

export function UniversityCombobox({
  value,
  onChange,
  universities,
  placeholder = "Type or select your university...",
  className = "rounded border border-divider-line bg-pure-white px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none w-full",
}: UniversityComboboxProps) {
  const [open, setOpen] = useState(false);

  const suggestions = useMemo(() => {
    const q = (value || "").trim().toLowerCase();
    if (!q) return universities.slice(0, 8);
    return universities
      .filter((u) => u.name.toLowerCase().includes(q))
      .slice(0, 8);
  }, [value, universities]);

  const exactMatch = useMemo(() => {
    const q = (value || "").trim().toLowerCase();
    return universities.find((u) => u.name.toLowerCase() === q) || null;
  }, [value, universities]);

  return (
    <div className="relative">
      <input
        type="text"
        value={value}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 160)}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        placeholder={placeholder}
        autoComplete="off"
        className={className}
      />
      {open && (suggestions.length > 0 || (value.trim().length > 1 && !exactMatch)) && (
        <div className="absolute left-0 right-0 top-full mt-1 z-30 bg-pure-white border border-on-surface max-h-52 overflow-y-auto shadow-lg">
          {suggestions.map((u) => (
            <button
              key={u.id}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                onChange(u.name);
                setOpen(false);
              }}
              className="w-full text-left px-3.5 py-2 font-body text-body-sm text-on-surface hover:bg-surface-container flex items-center justify-between"
            >
              <span>{u.name}</span>
              <span className="text-on-surface-variant text-label-sm">{u.city}</span>
            </button>
          ))}
          {value.trim().length > 1 && !exactMatch && (
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                onChange(value.trim());
                setOpen(false);
              }}
              className="w-full text-left px-3.5 py-2 font-body text-body-sm text-primary bg-primary-tint/40 border-t border-divider-line"
            >
              Add &ldquo;{value.trim()}&rdquo; as a new university
            </button>
          )}
        </div>
      )}
    </div>
  );
}
