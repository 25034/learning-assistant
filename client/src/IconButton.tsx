import type { ButtonHTMLAttributes, ReactNode } from "react";

type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label" | "title" | "type"> & {
  label: string;
  danger?: boolean;
  children: ReactNode;
};

export function IconButton({ label, danger = false, className = "", children, ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`rounded p-1.5 text-slate-400 transition-colors hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-400 disabled:cursor-not-allowed disabled:opacity-50 ${danger ? "hover:text-red-400" : "hover:text-slate-100"
        } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
