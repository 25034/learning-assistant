import { Circle, CircleCheck } from "lucide-react";
import { InactiveBadge } from "./InactiveBadge";

export interface Option {
  id: string;
  question_id: string;
  label: string;
  is_correct: boolean;
  display_order: number;
}

export interface Question {
  id: string;
  topic_id: string;
  prompt: string;
  explanation: string | null;
  difficulty: number;
  is_active: boolean;
  options: Option[];
}

interface QuestionCardProps {
  question: Question;
}

export function QuestionCard({ question }: QuestionCardProps) {
  return (
    <li className="rounded-xl border border-slate-800 bg-slate-900 p-5 shadow-lg shadow-black/20">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className={`font-medium ${question.is_active ? "text-slate-100" : "text-slate-500"}`}>
            {question.prompt}
          </p>
          {question.explanation && (
            <p className="mt-1 text-sm text-slate-400">{question.explanation}</p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {!question.is_active && <InactiveBadge />}
          <span className="rounded-full bg-slate-800 px-2 py-0.5 text-xs text-slate-300 ring-1 ring-slate-700 ring-inset">
            Difficulty {question.difficulty}/5
          </span>
        </div>
      </div>

      <ul className="grid grid-cols-2 gap-2">
        {question.options.map((option) => (
          <li
            key={option.id}
            className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${option.is_correct
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
              : "border-slate-700/60 bg-slate-800/60 text-slate-300"
              }`}
          >
            {option.is_correct ? (
              <CircleCheck size={16} className="shrink-0" />
            ) : (
              <Circle size={16} className="shrink-0 text-slate-500" />
            )}
            <span className="min-w-0 wrap-break-words">{option.label}</span>
            {option.is_correct && <span className="sr-only">(correct answer)</span>}
          </li>
        ))}
      </ul>
    </li>
  );
}
