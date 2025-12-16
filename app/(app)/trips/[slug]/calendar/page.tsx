"use client";

import Breadcrumbs from "@/app/components/BreadCrumbs";
import Link from "next/link";
import { useParams } from "next/navigation";
import useSWR from "swr";

type Participant = {
  id: number;
  name: string;
  createdat: string;
  updatedat: string | null;
};

type Activity = {
  title: string;
  slug: string;
  participants: Participant[];
  createdat: string;
};

type Calendar = {
  id: number;
  dt: string;
  activities: Activity[];
};

type TripDetail = {
  title: string;
  slug: string;
  calendars: Calendar[];
  participants: Participant[];
  createdat: string;
  updatedat: string | null;
};

const TripCalendarPage = () => {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;

  const swrKey = `trips/${slug}`;
  const { data, error, isLoading } = useSWR<TripDetail>(swrKey);

  if (isLoading) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-slate-400">Loading calendar...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-rose-400">
          Couldn&apos;t load this trip calendar.
        </p>
        <Link href="/trips" className="text-xs text-sky-400 hover:underline">
          Back to trips
        </Link>
      </div>
    );
  }

  const trip = data;

  const totalDays = trip.calendars.length;
  const totalActivities = trip.calendars.reduce(
    (acc, cal) => acc + cal.activities.length,
    0,
  );
  const totalParticipants = trip.participants.length;

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: "Trips", href: "/trips" },
          { label: trip.title, href: `/trips/${trip.slug}` },
          { label: "Calendar" },
        ]}
      />

      {/* Header + summary */}
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          {trip.title} — Calendar
        </h1>
        <p className="text-sm text-slate-400">
          {totalDays} day{totalDays === 1 ? "" : "s"} • {totalActivities}{" "}
          activit{totalActivities === 1 ? "y" : "ies"} • {totalParticipants}{" "}
          participant
          {totalParticipants === 1 ? "" : "s"}
        </p>
      </header>

      {/* Empty state vs day list */}
      {trip.calendars.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-700 bg-slate-900/40 px-4 py-4">
          <p className="text-xs text-slate-400">
            No days on this calendar yet. Go back to the trip page to add dates,
            then they will appear here.
          </p>
        </div>
      ) : (
        <section className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Trip days
          </h2>

          <div className="space-y-3">
            {trip.calendars.map((cal) => {
              const dateLabel = new Date(cal.dt).toLocaleDateString(undefined, {
                year: "numeric",
                month: "short",
                day: "numeric",
              });

              return (
                <Link
                  key={cal.id}
                  href={`/trips/${trip.slug}/calendar/${cal.id}`}
                  className="block rounded-lg border border-slate-800 bg-slate-900/60 px-4 py-3 hover:bg-slate-900"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-100">
                      {dateLabel}
                    </p>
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

                  {cal.activities.length === 0 && (
                    <p className="mt-2 text-[11px] text-slate-500">
                      No activities on this day yet.
                    </p>
                  )}
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};

export default TripCalendarPage;
