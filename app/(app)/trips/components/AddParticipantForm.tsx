"use client";

import { FormEvent, useState } from "react";
import { useSWRConfig } from "swr";
import { constants } from "@/lib/constants";

type AddParticipantProps = {
  tripSlug: string;
  swrKey: string;
};

const AddParticipantForm = ({ tripSlug, swrKey }: AddParticipantProps) => {
  const { mutate } = useSWRConfig();
  const [name, setName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Name is required");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const resp = await fetch(
        `${constants.apiBaseUrl}/trips/${tripSlug}/participants`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({ name: trimmed }).toString(),
          credentials: "include",
        },
      );

      if (!resp.ok) {
        const data = await resp.json().catch(() => null);
        setError(data?.detail ?? "Failed to add participant");
        return;
      }

      await mutate(swrKey);
      setName("");
    } catch {
      setError("Unexpected error while adding participant");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-3 flex flex-wrap items-center gap-2"
    >
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="w-full max-w-xs rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-50 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
        placeholder="Add participant name"
      />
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

export default AddParticipantForm;
