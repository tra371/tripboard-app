"use client";

import useSWR from "swr";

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
  dt: string;
  activities: Activity[];
};

export type ActiveTrip = {
  title: string;
  slug: string;
  calendars: Calendar[];
  participants: Participant[];
  created_at: string;
};

export const activeTripSwrKey = "trips/meta/active";

export const useActiveTrip = () => {
  const { data, error, isLoading } = useSWR<ActiveTrip | null>(
    activeTripSwrKey,
  );
  return {
    activeTrip: data ?? null,
    isLoading,
    error,
  };
};
