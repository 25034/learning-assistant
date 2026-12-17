import { useState } from "react";
import { Check, Eye, EyeOff, PenSquare, Trash2, X } from "lucide-react";
import { IconButton } from "./IconButton";
import { InactiveBadge } from "./InactiveBadge";
import { getErrorMessage } from "../getErrorMessage";
import axios from "axios";

export interface Topic {
  id: string;
  name: string;
  is_active: boolean;
}

interface TopicRowProps {
  topic: Topic;
  selected: boolean;
  onSelect: () => void;
  onUpdated: (topic: Topic) => void;
  onError: (message: string | null) => void;
}

export type TopicChanges = Partial<Pick<Topic, "name" | "is_active">>;

export async function patchTopic(id: string, changes: TopicChanges): Promise<Topic> {
  const response = await axios.patch<{ message: string; topic: Topic }>(
    `/api/admin/topics/${id}`,
    changes
  );
  return response.data.topic;
}

export function TopicRow({ topic, selected, onSelect, onUpdated, onError }: TopicRowProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(topic.name);
  const [busy, setBusy] = useState(false);

  async function update(changes: TopicChanges): Promise<boolean> {
    setBusy(true);
    try {
      const updated = await patchTopic(topic.id, changes);
      onUpdated(updated);
      onError(null);
      return true;
    } catch (err) {
      onError(getErrorMessage(err));
      return false;
    } finally {
      setBusy(false);
    }
  }

  function toggleActive() {
    return update({ is_active: !topic.is_active });
  }

  function startEditing() {
    setDraft(topic.name);
    setIsEditing(true);
  }

  function cancelEditing() {
    setIsEditing(false);
  }

  async function saveName() {
    const newName = draft.trim();
    if (!newName || newName === topic.name) {
      cancelEditing();
      return;
    }
    if (await update({ name: newName })) {
      setIsEditing(false);
    }
  }

  const rowColors = selected
    ? "border-sky-500/50 bg-sky-500/10"
    : "border-slate-700/60 bg-slate-800/60 hover:border-slate-600";

  const nameColors = selected
    ? "font-medium text-sky-300"
    : topic.is_active ? "text-slate-200" : "text-slate-500";

  return (
    <li className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2 transition-colors ${rowColors}`}>
      {isEditing ? (
        <>
          <input
            autoFocus
            type="text"
            value={draft}
            maxLength={64}
            disabled={busy}
            aria-label={`New name for ${topic.name}`}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") saveName();
              if (e.key === "Escape") cancelEditing();
            }}
            className="min-w-0 flex-1 rounded-md border border-slate-600 bg-slate-950 px-2 py-1 text-slate-100 focus-visible:border-sky-400 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-400 disabled:opacity-60"
          />

          <div className="flex shrink-0 items-center gap-1">
            <IconButton label={`Save name for ${topic.name}`} onClick={saveName} disabled={busy}>
              <Check size={16} />
            </IconButton>
            <IconButton label="Cancel rename" onClick={cancelEditing} disabled={busy}>
              <X size={16} />
            </IconButton>
          </div>
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={onSelect}
            aria-current={selected ? "true" : undefined}
            className={`min-w-0 flex-1 cursor-pointer truncate rounded text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${nameColors}`}
          >
            {topic.name}
          </button>

          <div className="flex shrink-0 items-center gap-1">
            {!topic.is_active && (
              <span className="mr-1">
                <InactiveBadge />
              </span>
            )}

            <IconButton
              label={topic.is_active ? `Deactivate ${topic.name}` : `Activate ${topic.name}`}
              onClick={toggleActive}
              disabled={busy}
            >
              {topic.is_active ? <Eye size={16} /> : <EyeOff size={16} />}
            </IconButton>

            <IconButton label={`Rename ${topic.name}`} onClick={startEditing} disabled={busy}>
              <PenSquare size={16} />
            </IconButton>

            {/* <IconButton label={`Delete ${topic.name}`} danger disabled={busy}> */}
            {/*   <Trash2 size={16} /> */}
            {/* </IconButton> */}
          </div>
        </>
      )}
    </li>
  );
}
