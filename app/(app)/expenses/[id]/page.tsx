import { ITripPageProps } from "@/app/(app)/types";
import useSWR from "swr";

const TripPage = (props: ITripPageProps) => {
  const { data, error, isLoading } = useSWR(`trips/${props.id}`);

  if (error) {
    if (error.status === 401) {
      return (
        <p className="text-sm text-amber-400">Sign in to view your trips.</p>
      );
    }
  }
  return <></>;
};
