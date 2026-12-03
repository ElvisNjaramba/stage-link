import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchMe, tokenStore } from "../api/auth";

export const ME_KEY = ["me"];

/** Where each kind of user lands after signing in. */
export const homeFor = (user) =>
  user?.role === "creator" ? "/creator/dashboard" : "/";

export function useAuth() {
  const queryClient = useQueryClient();
  const hasToken = tokenStore.hasAccess();

  const { data: user, isLoading } = useQuery({
    queryKey: ME_KEY,
    queryFn: fetchMe,
    enabled: hasToken,
    staleTime: 60_000,
    retry: false,
  });

  /** Save a token pair, load the profile, and return it. */
  const signIn = useCallback(
    async (tokens) => {
      tokenStore.save(tokens);
      return queryClient.fetchQuery({ queryKey: ME_KEY, queryFn: fetchMe, staleTime: 0 });
    },
    [queryClient]
  );

  /** Forget the session and every cached query that belonged to it. */
  const signOut = useCallback(() => {
    tokenStore.clear();
    queryClient.clear();
  }, [queryClient]);

  return {
    user: hasToken ? user : undefined,
    isLoading,
    isAuthenticated: Boolean(hasToken && user),
    signIn,
    signOut,
  };
}
