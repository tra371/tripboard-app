"use client";

import { FormEvent, useState } from "react";
import { useSWRConfig } from "swr";
import { constants } from "@/lib/constants";

type Props = {
  tripSlug: string;
  swrKey: string;
};

const AddCalendarForm = ({ tripSlug, swrKey }: Props) => {
  const { mutate } = useSWRConfig();
  const [dt, setDt] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!dt) {
      setError("Date is required");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const resp = await fetch(
        `${constants.apiBaseUrl}/trips/${tripSlug}/calendars`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({ dt }).toString(),
          credentials: "include",
        },
      );

      if (!resp.ok) {
        const data = await resp.json().catch(() => null);
        setError(data?.detail ?? "Failed to add day");
        return;
      }

      await mutate(swrKey);
      setDt("");
    } catch {
      setError("Unexpected error while adding day");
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
        type="date"
        value={dt}
        onChange={(e) => setDt(e.target.value)}
        className="w-full max-w-xs rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-50 focus:border-sky-500 focus:outline-none"
      />
      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-md bg-sky-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-sky-700 disabled:opacity-60"
      >
        {isSubmitting ? "Adding..." : "Add day"}
      </button>
      {error && <p className="w-full text-xs text-rose-400">{error}</p>}
    </form>
  );
};

export default AddCalendarForm;
