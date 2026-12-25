import { submitVoteApi, visitorApi } from "#/api/dashboard.api";
import { useMutation } from "@tanstack/react-query";

export function useVisitorApi() {
  return useMutation({
    mutationFn: visitorApi,
  });
}

export function useSubmitVoteApi() {
  return useMutation({
    mutationFn: submitVoteApi,
  });
}