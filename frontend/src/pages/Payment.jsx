import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchPaymentStatus, startCreatorActivation } from "../api/payments";
import { ME_KEY, useAuth } from "../hooks/useAuth";

const POLL_MS = 3000;
const GIVE_UP_MS = 120_000; // STK prompts expire well before this

export default function Payment() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [txnId, setTxnId] = useState(null);
  const [timedOut, setTimedOut] = useState(false);

  const start = useMutation({
    mutationFn: startCreatorActivation,
    onSuccess: (data) => {
      setTimedOut(false);
      setTxnId(data.transaction_id);
    },
  });

  const status = useQuery({
    queryKey: ["payment", txnId],
    queryFn: () => fetchPaymentStatus(txnId),
    enabled: txnId != null,
    staleTime: 0,
    refetchInterval: (query) => {
      const s = query.state.data?.status;
      return timedOut || (s && s !== "pending") ? false : POLL_MS;
    },
  });

  const state = status.data?.status; // pending | success | failed | undefined

  // Stop polling if the customer never answers the prompt.
  useEffect(() => {
    if (txnId == null) return undefined;
    const timer = setTimeout(() => setTimedOut(true), GIVE_UP_MS);
    return () => clearTimeout(timer);
  }, [txnId]);

  // On success, reload /me (can_go_live is now true) and enter the dashboard.
  useEffect(() => {
    if (state !== "success") return;
    queryClient
      .refetchQueries({ queryKey: ME_KEY })
      .then(() => navigate("/creator/dashboard", { replace: true }));
  }, [state, queryClient, navigate]);

  // Already activated (e.g. opened this page by hand)
  useEffect(() => {
    if (user?.can_go_live && txnId == null) navigate("/creator/dashboard", { replace: true });
  }, [user, txnId, navigate]);

  const reset = () => {
    setTxnId(null);
    setTimedOut(false);
    start.reset();
  };

  const waiting = txnId != null && (state === undefined || state === "pending") && !timedOut;
  const failed = state === "failed";
  const startError = start.error?.response?.data?.error || (start.isError && "Payment could not be started.");

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-6 rounded-lg shadow-md w-96 text-center">
        <h2 className="text-xl font-bold mb-2">Activate your creator account</h2>
        <p className="text-gray-600 text-sm mb-4">
          A one-time fee unlocks going live. You will get an M-Pesa prompt on your phone.
        </p>

        {startError && <p className="text-red-500 text-sm mb-3">{startError}</p>}
        {failed && (
          <p className="text-red-500 text-sm mb-3">
            Payment did not go through{status.data?.result_desc ? `: ${status.data.result_desc}` : ""}.
          </p>
        )}
        {timedOut && state === "pending" && (
          <p className="text-amber-600 text-sm mb-3">
            We did not get a confirmation. If you paid, give it a minute and refresh; otherwise try again.
          </p>
        )}
        {waiting && (
          <p className="text-indigo-600 text-sm mb-3">
            Check your phone and enter your M-Pesa PIN… waiting for confirmation.
          </p>
        )}

        {waiting || state === "success" ? (
          <button disabled className="w-full bg-indigo-600 text-white py-2 rounded opacity-60">
            {state === "success" ? "Payment received" : "Waiting…"}
          </button>
        ) : (
          <button
            onClick={() => {
              reset();
              start.mutate();
            }}
            disabled={start.isPending}
            className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 disabled:opacity-60"
          >
            {start.isPending ? "Sending prompt…" : failed || timedOut ? "Try again" : "Pay with M-Pesa"}
          </button>
        )}
      </div>
    </div>
  );
}
