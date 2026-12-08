import type { InputHTMLAttributes } from "react"

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
};

export function Input({ label, id, className = "", ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-slate-300">{label}</label>

      <input
        id={id}
        className={`rounded-md border border-slate-600 bg-slate-950 px-3 py-2 text-slate-100 focus-visible:border-sky-400 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-400 ${className}`}
        {...props}
      />
    </div>
  )
}
