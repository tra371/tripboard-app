"use client";

import { FormEvent, useState } from "react";
import { useSWRConfig } from "swr";
import { constants } from "@/lib/constants";

type TripParticipantOption = {
  id: number;
  name: string;
};

type AddActivityParticipantProps = {
  tripSlug: string;
  calendarId: number;
  activitySlug: string;
  participants: TripParticipantOption[];
  swrKey: string;
};

const AddActivityParticipantForm = ({
  tripSlug,
  calendarId,
  activitySlug,
  participants,
  swrKey,
}: AddActivityParticipantProps) => {
  const { mutate } = useSWRConfig();
  const [selectedId, setSelectedId] = useState<number | "">("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (selectedId === "") {
      setError("Please choose a participant");
      return;
    }
    setIsSubmitting(true);
    setError(null);

    try {
      const resp = await fetch(
        `${constants.apiBaseUrl}/trips/${tripSlug}/calendars/${calendarId}/activities/${activitySlug}/add_participant/${selectedId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          credentials: "include",
        },
      );

      if (!resp.ok) {
        const data = await resp.json().catch(() => null);
        if (Array.isArray(data?.detail)) {
          setError(data.detail.map((d: any) => d.msg).join(", "));
        } else if (typeof data?.detail === "string") {
          setError(data.detail);
        } else {
          setError("Failed to add participant to activity");
        }

        return;
      }

      await mutate(swrKey);
      setSelectedId("");
    } catch {
      setError("Unexpected error while adding participant to activity");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-3 flex flex-wrap items-center gap-2"
    >
      <select
        value={selectedId}
        onChange={(e) =>
          setSelectedId(e.target.value === "" ? "" : Number(e.target.value))
        }
        className="w-full max-w-xs rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-50 focus:border-sky-500 focus:outline-none"
      >
        <option value="">Choose participant…</option>
        {participants.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-md bg-sky-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-sky-700 disabled:opacity-60"
      >
        {isSubmitting ? "Adding..." : "Add"}
      </button>
      {error && <p className="w-full text-xs text-rose-400">{error}</p>}
    </form>
  );
};

export default AddActivityParticipantForm;
