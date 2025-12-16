"use client";

import { useState, FormEvent } from "react";
import { useSWRConfig } from "swr";
import { constants } from "@/lib/constants";
import { activeTripSwrKey } from "@/app/hooks/useActiveTrip";

type Props = {
  open: boolean;
  onClose: () => void;
};

const TripCreateModal = ({ open, onClose }: Props) => {
  const TRIPS_KEY = "trips";
  const { mutate } = useSWRConfig();
  const [isActive, setIsActive] = useState(false);
  const [title, setTitle] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Trip title is required");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const resp = await fetch(`${constants.apiBaseUrl}/${TRIPS_KEY}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          title: title.trim(),
          is_active: isActive ? "true" : "false",
        }).toString(),
      });

      if (!resp.ok) {
        const data = await resp.json().catch(() => null);
        setError(data?.detail ?? "Failed to create trip");
        return;
      }

      // revalidate trips list
      await mutate(TRIPS_KEY);
      await mutate(activeTripSwrKey);
      setTitle("");
      onClose();
    } catch (err) {
      setError("Unexpected error while creating trip");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center px-4 md:px-0">
      {/* backdrop */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* modal panel */}
      <div className="relative z-50 w-full max-w-md rounded-lg border border-slate-800 bg-slate-950 px-5 py-6 shadow-xl">
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-50">
              Create a trip
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Give your trip a short, descriptive name.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col gap-2">
            <label className="block text-xs font-medium text-slate-300">
              Trip title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-50 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
              placeholder="e.g. Yangon food trip"
            />
            <label className="flex items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-3 w-3 rounded border-slate-600 bg-slate-900 text-sky-500"
              />
              <span>Set this trip as active</span>
            </label>
          </div>

          {error && <p className="text-xs text-rose-400">{error}</p>}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-md bg-sky-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-sky-700 disabled:opacity-60"
            >
              {isSubmitting ? "Creating..." : "Create trip"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TripCreateModal;
