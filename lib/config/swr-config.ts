import { constants } from "@/lib/constants";
import { SWRApiError } from "@/lib/config/types";

export const swrFetcher = async (url: string) => {
  const res = await fetch(`${constants.apiBaseUrl}/${url}`, {
    credentials: "include",
  });
  if (!res.ok) {
    let payload: any = null;
    try {
      payload = await res.json();
    } catch {}

    const err: SWRApiError = {
      status: res.status,
      message: payload?.message ?? "Request failed",
      details: payload?.details,
    };
    throw err;
  }
  return res.json();
};

export const swrConfig = {
  fetcher: swrFetcher,
  dedupingInterval: 5000,
  revalidateOnReconnect: true,
  onError: (error: any, key: string) => {
    if (error.status >= 500 || !error.staus) {
      console.error("Unexpected SWR error", { key, error });
    }
  },
};
