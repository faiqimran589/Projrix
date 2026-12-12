import React from "react";

export function TechChip({
  name,
  onClick,
  active = false,
}: {
  name: string;
  onClick?: () => void;
  active?: boolean;
}) {
  const base =
    "inline-flex items-center border px-2.5 py-0.5 font-label text-label-md transition-colors duration-state-change";
  const style = active
    ? "border-primary bg-primary text-on-primary"
    : "border-divider-line bg-surface-container/60 text-on-surface-variant hover:border-on-surface hover:text-on-surface";

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={`${base} ${style}`}>
        {name}
      </button>
    );
  }

  return <span className={`${base} border-divider-line text-on-surface-variant`}>{name}</span>;
}
