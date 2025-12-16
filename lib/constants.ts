const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8001";

export const constants = {
  apiBaseUrl: API_BASE_URL,
  appName: "Tripboard",
};
