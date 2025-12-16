"use client";

import { useState } from "react";
import useSWR, { useSWRConfig } from "swr";
import { useRouter } from "next/navigation";
import TripCreateModal from "@/app/(app)/trips/components/TripCreateModal";
import { constants } from "@/lib/constants";
import { activeTripSwrKey } from "@/app/hooks/useActiveTrip";

type Trip = {
  slug: string;
  title: string;
  is_active: boolean;
  created_at: string;
};

const TripsPage = () => {
  const swrKey = "trips";
  const { data, error, isLoading } = useSWR<Trip[]>(swrKey);
  const [modalOpen, setModalOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">Trips</h1>
        <p className="mt-2 text-sm text-slate-400">Loading your trips...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-3">
        <h1 className="text-2xl font-semibold tracking-tight">Trips</h1>
        <p className="mt-2 text-sm text-amber-400">
          Couldn&apos;t load trips. Please try again.
        </p>
      </div>
    );
  }

  const trips = data ?? [];

  const showEmpty = trips.length === 0;
  return (
    <>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Trips</h1>
          <p className="mt-2 text-sm text-slate-400">
            Create a trip, add dates and activities.
          </p>
        </div>

        {showEmpty ? (
          <div className="flex flex-col items-start rounded-lg border border-dashed border-slate-700 bg-slate-900/40 px-4 py-6">
            <p className="text-sm font-medium text-slate-100">
              You don&apos;t have any trips yet.
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Create your first trip to start adding calendars and activities.
            </p>
            <button
              type="button"
              className="mt-4 rounded-md bg-sky-600 px-4 py-2 text-xs font-medium text-white hover:bg-sky-700"
              onClick={() => setModalOpen(true)}
            >
              Create a trip
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-200">
                Your trips
              </h2>
              <button
                type="button"
                className="rounded-md bg-sky-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-sky-700"
                onClick={() => setModalOpen(true)}
              >
                New trip
              </button>
            </div>
            <div className="divide-y divide-slate-800 rounded-lg border border-slate-800 bg-slate-900/40">
              {trips.map((trip) => (
                <TripCard key={trip.slug} trip={trip} swrKey={swrKey} />
              ))}
            </div>
          </div>
        )}
      </div>
      <TripCreateModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
};

type TripCardProps = {
  trip: Trip;
  swrKey: string;
};

const TripCard = ({ trip, swrKey }: TripCardProps) => {
  const router = useRouter();
  const { mutate } = useSWRConfig();
  const [isEditing, setIsEditing] = useState(false);
  const [titleDraft, setTitleDraft] = useState(trip.title);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUpdateTrip = async () => {
    const trimmed = titleDraft.trim();
    if (!trimmed) {
      setError("Title is required");
      return;
    }

    setBusy(true);
    setError(null);

    try {
      const resp = await fetch(`${constants.apiBaseUrl}/trips/${trip.slug}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        credentials: "include",
        body: new URLSearchParams({
          title: trimmed,
          is_active: String(trip.is_active),
        }).toString(),
      });

      if (!resp.ok) {
        const data = await resp.json().catch(() => null);
        if (Array.isArray(data?.detail)) {
          setError(data.detail.map((d: any) => d.msg).join(", "));
        } else if (typeof data?.detail === "string") {
          setError(data.detail);
        } else {
          setError("Failed to update trip");
        }
        return;
      }

      await mutate(swrKey);
      setIsEditing(false);
    } catch {
      setError("Unexpected error while updating trip");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (
      !window.confirm(
        "Delete this trip? This may affect linked expenses later.",
      )
    ) {
      return;
    }

    setBusy(true);
    setError(null);

    try {
      const resp = await fetch(`${constants.apiBaseUrl}/trips/${trip.slug}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (!resp.ok) {
        const data = await resp.json().catch(() => null);
        if (Array.isArray(data?.detail)) {
          setError(data.detail.map((d: any) => d.msg).join(", "));
        } else if (typeof data?.detail === "string") {
          setError(data.detail);
        } else {
          setError("Failed to delete trip");
        }
        return;
      }

      await mutate(swrKey);
      await mutate(activeTripSwrKey);
    } catch {
      setError("Unexpected error while deleting trip");
    } finally {
      setBusy(false);
    }
  };

  const handleSetActive = async () => {
    if (
      !window.confirm(
        "Set this as the active trip? This will clear active status on other trips.",
      )
    ) {
      return;
    }

    setBusy(true);
    setError(null);

    try {
      const resp = await fetch(`${constants.apiBaseUrl}/trips/${trip.slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        credentials: "include",
        body: new URLSearchParams({
          title: trip.title,
          is_active: "true",
        }).toString(),
      });

      if (!resp.ok) {
        const data = await resp.json().catch(() => null);
        if (Array.isArray(data?.detail)) {
          setError(data.detail.map((d: any) => d.msg).join(", "));
        } else if (typeof data?.detail === "string") {
          setError(data.detail);
        } else {
          setError("Failed to set trip as active");
        }
        return;
      }

      await mutate(swrKey);
      await mutate(activeTripSwrKey);
    } catch {
      setError("Unexpected error while setting active trip");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900/60 hover:bg-slate-800 px-4 py-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 space-y-1">
          {isEditing ? (
            <input
              type="text"
              value={titleDraft}
              onChange={(e) => setTitleDraft(e.target.value)}
              className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-1.5 text-sm text-slate-50 focus:border-sky-500 focus:outline-none"
            />
          ) : (
            <button
              type="button"
              className="flex flex-col w-full gap-4 text-left text-sm hover:cursor-pointer"
              onClick={() => router.push(`/trips/${trip.slug}`)}
            >
              <span className="font-medium text-slate-100">{trip.title}</span>
              <span className="text-xs text-slate-500">
                {new Date(trip.created_at).toLocaleDateString()}
              </span>
            </button>
          )}
        </div>

        {/* action buttons */}
        <div className="flex flex-col md:flex-row items-end gap-1">
          {trip.is_active && !isEditing && (
            <span className="rounded-full border border-emerald-700 bg-emerald-900/40 px-2 py-0.5 text-[10px] font-semibold uppercase self-center tracking-wide select-none text-emerald-200">
              Active
            </span>
          )}
          {!trip.is_active && (
            <button
              type="button"
              disabled={busy}
              onClick={handleSetActive}
              className="rounded-md border border-emerald-700 px-2 py-1 text-[11px] text-emerald-300 hover:bg-emerald-900/40 disabled:opacity-60"
            >
              Set active
            </button>
          )}
          {isEditing ? (
            <div className="flex gap-1">
              <button
                type="button"
                disabled={busy}
                onClick={handleUpdateTrip}
                className="rounded-md bg-sky-600 px-2 py-1 text-[11px] font-medium text-white hover:bg-sky-700 disabled:opacity-60"
              >
                Save
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setIsEditing(false);
                  setTitleDraft(trip.title);
                  setError(null);
                }}
                className="rounded-md border border-slate-700 px-2 py-1 text-[11px] text-slate-300 hover:bg-slate-800 disabled:opacity-60"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={() => setIsEditing(true)}
              className="rounded-md border border-slate-700 px-2 py-1 text-[11px] text-slate-300 hover:bg-slate-800 disabled:opacity-60"
            >
              Edit
            </button>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={handleDelete}
            className="rounded-md border border-rose-700 px-2 py-1 text-[11px] text-rose-300 hover:bg-rose-900/40 disabled:opacity-60"
          >
            Delete
          </button>
        </div>
      </div>

      {error && <p className="mt-2 text-[11px] text-rose-400">{error}</p>}
    </div>
  );
};

export default TripsPage;
