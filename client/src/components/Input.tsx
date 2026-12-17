import type { InputHTMLAttributes } from "react"

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
};

export const inputClassName = "rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-slate-100 placeholder:text-slate-500 transition-colors hover:border-slate-600 focus-visible:border-sky-400 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-sky-400/40 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-red-500";

export function Input({ label, id, className = "", ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-slate-300">{label}</label>

      <input
        id={id}
        className={`${inputClassName} ${className}`}
        {...props}
      />
    </div>
  );
}
