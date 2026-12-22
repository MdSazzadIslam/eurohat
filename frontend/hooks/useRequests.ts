"use client";

import { useQuery } from "@/hooks/useQuery";
import { queryKeys } from "@/lib/queryKeys";
import { getMyRequest, listMyRequests } from "@/services/requests";

export function useMyRequests() {
  return useQuery(queryKeys.requests, listMyRequests);
}

export function useMyRequest(id: string) {
  return useQuery(queryKeys.request(id), () => getMyRequest(id));
}
