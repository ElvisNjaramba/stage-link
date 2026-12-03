import api from "./axios";

// Starts the creator-activation STK push. Returns { status, transaction_id }.
export const startCreatorActivation = () =>
  api.post("payments/mpesa/").then((r) => r.data);

// Returns { id, purpose, amount, status: pending|success|failed, result_desc }.
export const fetchPaymentStatus = (id) =>
  api.get(`payments/${id}/status/`).then((r) => r.data);
