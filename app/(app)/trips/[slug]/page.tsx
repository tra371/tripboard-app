"use client";

import useSWR from "swr";
import Link from "next/link";
import { useParams } from "next/navigation";
import AddParticipantForm from "@/app/(app)/trips/components/AddParticipantForm";
import AddCalendarForm from "@/app/(app)/trips/components/AddCalendarForm";
import Breadcrumbs from "@/app/components/BreadCrumbs";

type Participant = {
  id: number;
  name: string;
  created_at: string;
  updated_at: string | null;
};

type Activity = {
  title: string;
  slug: string;
  participants: Participant[];
  created_at: string;
};

type Calendar = {
  id: number;
  dt: string; // ISO date "YYYY-MM-DD"
  activities: Activity[];
};

type TripDetail = {
  title: string;
  slug: string;
  calendars: Calendar[];
  participants: Participant[];
  created_at: string;
};

const TripDetailPage = () => {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const swrKey = `trips/${slug}`;
  const { data, error, isLoading } = useSWR<TripDetail>(swrKey);

  if (isLoading) {
    return <p className="text-sm text-slate-400">Loading trip...</p>;
  }

  if (error || !data) {
    return (
      <div className="space-y-2">
        <p className="text-sm text-rose-400">Couldn&apos;t load this trip.</p>
        <Link href="/trips" className="text-xs text-sky-400 hover:underline">
          Back to trips
        </Link>
      </div>
    );
  }

  const trip = data;

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[{ label: "Trips", href: "/trips" }, { label: trip.title }]}
      />

      {/* Header */}
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">{trip.title}</h1>
        <p className="text-sm text-slate-400">
          {trip.participants.length} participant
          {trip.participants.length === 1 ? "" : "s"} · {trip.calendars.length}{" "}
          day
          {trip.calendars.length === 1 ? "" : "s"}
        </p>
        <Link
          href={`/trips/${trip.slug}/calendar`}
          className="rounded-md border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-100 hover:bg-slate-800"
        >
          View calendar
        </Link>
      </header>
      {/* Participants pill list */}
      <section className="space-y-2">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          Trip participants
        </h2>
        {trip.participants.length === 0 ? (
          <p className="text-xs text-slate-500">
            No participants yet. Add people to split expenses later.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {trip.participants.map((p) => (
              <span
                key={p.id}
                className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs text-slate-100"
              >
                {p.name}
              </span>
            ))}
          </div>
        )}
        <AddParticipantForm tripSlug={trip.slug} swrKey={swrKey} />
      </section>

      {/* Calendar days with activities placeholder */}
      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          Trip days
        </h2>

        {trip.calendars.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-700 bg-slate-900/40 px-4 py-4">
            <p className="text-xs text-slate-400">
              No dates yet. Add your first day to start planning activities.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {trip.calendars.map((cal) => (
              <div
                key={cal.id}
                className="rounded-lg border border-slate-800 bg-slate-900/60 px-4 py-3"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-100">{cal.dt}</p>
                  <span className="text-xs text-slate-500">
                    {cal.activities.length} activit
                    {cal.activities.length === 1 ? "y" : "ies"}
                  </span>
                </div>

                {cal.activities.length > 0 && (
                  <ul className="mt-2 space-y-1">
                    {cal.activities.map((a) => (
                      <li
                        key={a.slug}
                        className="flex items-center justify-between rounded-md bg-slate-950/60 px-3 py-2 text-xs text-slate-200"
                      >
                        <span>{a.title}</span>
                        <span className="text-[11px] text-slate-500">
                          {a.participants.length} participant
                          {a.participants.length === 1 ? "" : "s"}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}
        <AddCalendarForm tripSlug={trip.slug} swrKey={swrKey} />
      </section>
    </div>
  );
};

export default TripDetailPage;
