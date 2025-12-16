"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import useSWR, { useSWRConfig } from "swr";
import { constants } from "@/lib/constants";
import AddActivityForm from "@/app/(app)/trips/components/AddActivityForm";
import AddActivityParticipantForm from "@/app/(app)/trips/components/AddActivityParticipantForm";
import Breadcrumbs from "@/app/components/BreadCrumbs";

type ActivityParticipant = {
  id: number;
  name: string;
  createdat: string;
  updatedat: string | null;
};

type Activity = {
  title: string;
  slug: string;
  participants: ActivityParticipant[];
  createdat: string;
};

type Calendar = {
  id: number;
  dt: string;
  activities: Activity[];
};

type Participant = {
  id: number;
  name: string;
  createdat: string;
  updatedat: string | null;
};

type TripDetail = {
  title: string;
  slug: string;
  calendars: Calendar[];
  participants: Participant[];
};

const CalendarDayPage = () => {
  const params = useParams<{ slug: string; calendarId: string }>();
  const slug = params.slug;
  const calendarId = Number(params.calendarId);

  const swrKey = `trips/${slug}`;
  const { data, error, isLoading } = useSWR<TripDetail>(swrKey);

  const { mutate } = useSWRConfig();

  if (isLoading) {
    return <p className="text-sm text-slate-400">Loading day...</p>;
  }

  if (error || !data) {
    return (
      <div className="space-y-2">
        <p className="text-sm text-rose-400">Couldn&apos;t load this day.</p>
        <Link
          href={`/trips/${slug}/calendar`}
          className="text-xs text-sky-400 hover:underline"
        >
          Back to calendar
        </Link>
      </div>
    );
  }

  const trip = data;
  const calendar = trip.calendars.find((c) => c.id === calendarId);

  if (!calendar) {
    return (
      <div className="space-y-2">
        <p className="text-sm text-amber-400">
          This day was not found in the trip.
        </p>
        <Link
          href={`/trips/${slug}/calendar`}
          className="text-xs text-sky-400 hover:underline"
        >
          Back to calendar
        </Link>
      </div>
    );
  }

  const dateLabel = new Date(calendar.dt).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: "Trips", href: "/trips" },
          { label: trip.title, href: `/trips/${trip.slug}` },
          { label: "Calendar", href: `/trips/${trip.slug}/calendar` },
          { label: dateLabel },
        ]}
      />

      {/* Header */}
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">{dateLabel}</h1>
        <p className="text-sm text-slate-400">
          {calendar.activities.length} activit
          {calendar.activities.length === 1 ? "y" : "ies"} on this day.
        </p>
      </header>

      {/* Add activity form placeholder */}
      <section className="space-y-2">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          Add activity
        </h2>
        <AddActivityForm
          tripSlug={trip.slug}
          calendarId={calendar.id}
          swrKey={swrKey}
        />
      </section>

      {/* Activities list with per-activity participants */}
      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          Activities
        </h2>

        {calendar.activities.length === 0 ? (
          <p className="text-xs text-slate-500">
            No activities yet. Add your first one for this day.
          </p>
        ) : (
          <div className="space-y-3">
            {calendar.activities.map((a) => (
              <ActivityCard
                key={a.slug}
                tripSlug={trip.slug}
                calendarId={calendar.id}
                activity={a}
                tripParticipants={trip.participants}
                swrKey={swrKey}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

type ActivityCardProps = {
  tripSlug: string;
  calendarId: number;
  activity: Activity;
  tripParticipants: Participant[];
  swrKey: string;
};

const ActivityCard = ({
  tripSlug,
  calendarId,
  activity,
  tripParticipants,
  swrKey,
}: ActivityCardProps) => {
  const { mutate } = useSWRConfig();
  const [isEditing, setIsEditing] = useState(false);
  const [titleDraft, setTitleDraft] = useState(activity.title);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUpdateTitle = async () => {
    const trimmed = titleDraft.trim();
    if (!trimmed) {
      setError("Title is required");
      return;
    }

    setBusy(true);
    setError(null);

    try {
      const resp = await fetch(
        `${constants.apiBaseUrl}/trips/${tripSlug}/calendars/${calendarId}/activities/${activity.slug}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          credentials: "include",
          body: new URLSearchParams({ title: trimmed }).toString(),
        },
      );

      if (!resp.ok) {
        const data = await resp.json().catch(() => null);
        if (Array.isArray(data?.detail)) {
          setError(data.detail.map((d: any) => d.msg).join(", "));
        } else if (typeof data?.detail === "string") {
          setError(data.detail);
        } else {
          setError("Failed to update activity");
        }
        return;
      }

      await mutate(swrKey);
      setIsEditing(false);
    } catch {
      setError("Unexpected error while updating activity");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (
      !window.confirm(
        "Delete this activity? This may affect linked expenses later.",
      )
    ) {
      return;
    }

    setBusy(true);
    setError(null);

    try {
      const resp = await fetch(
        `${constants.apiBaseUrl}/trips/${tripSlug}/calendars/${calendarId}/activities/${activity.slug}`,
        {
          method: "DELETE",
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
          setError("Failed to delete activity");
        }
        return;
      }

      await mutate(swrKey);
    } catch {
      setError("Unexpected error while deleting activity");
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveParticipant = async (participantId: number) => {
    if (!window.confirm("Remove this participant from the activity?")) {
      return;
    }

    setBusy(true);
    setError(null);

    try {
      const resp = await fetch(
        `${constants.apiBaseUrl}/trips/${tripSlug}/calendars/${calendarId}/activities/${activity.slug}/remove_participant/${participantId}`,
        {
          method: "POST",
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
          setError("Failed to remove participant");
        }
        return;
      }

      await mutate(swrKey);
    } catch {
      setError("Unexpected error while removing participant");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900/60 px-4 py-3">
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
            <p className="text-sm font-medium text-slate-100">
              {activity.title}
            </p>
          )}
          <span className="text-[11px] text-slate-500">
            {activity.participants.length} participant
            {activity.participants.length === 1 ? "" : "s"}
          </span>
        </div>

        {/* action buttons */}
        <div className="flex flex-col items-end gap-1">
          {isEditing ? (
            <div className="flex gap-1">
              <button
                type="button"
                disabled={busy}
                onClick={handleUpdateTitle}
                className="rounded-md bg-sky-600 px-2 py-1 text-[11px] font-medium text-white hover:bg-sky-700 disabled:opacity-60"
              >
                Save
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setIsEditing(false);
                  setTitleDraft(activity.title);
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

      {/* Participants chips with remove buttons */}
      {activity.participants.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {activity.participants.map((p) => (
            <span
              key={p.id}
              className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-950 px-3 py-1 text-[11px] text-slate-100"
            >
              <span>{p.name}</span>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleRemoveParticipant(p.id)}
                className="rounded-full border border-slate-700 px-1 text-[10px] text-slate-400 hover:bg-slate-800 disabled:opacity-60"
                aria-label={`Remove ${p.name} from activity`}
              >
                ✕
              </button>
            </span>
          ))}
        </div>
      )}

      {/* add participant dropdown */}
      <div className="mt-3">
        <AddActivityParticipantForm
          tripSlug={tripSlug}
          calendarId={calendarId}
          activitySlug={activity.slug}
          participants={tripParticipants}
          swrKey={swrKey}
        />
      </div>

      {error && <p className="mt-2 text-[11px] text-rose-400">{error}</p>}
    </div>
  );
};

export default CalendarDayPage;
