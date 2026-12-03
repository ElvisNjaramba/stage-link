import api from "./axios";

const ACCESS = "access";
const REFRESH = "refresh";

export const tokenStore = {
  save({ access, refresh }) {
    localStorage.setItem(ACCESS, access);
    localStorage.setItem(REFRESH, refresh);
  },
  clear() {
    localStorage.removeItem(ACCESS);
    localStorage.removeItem(REFRESH);
  },
  hasAccess() {
    return Boolean(localStorage.getItem(ACCESS));
  },
};

// Shapes follow docs/openapi.yaml
export const login = (credentials) =>
  api.post("auth/login/", credentials).then((r) => r.data); // { access, refresh }

export const register = (payload) =>
  api.post("auth/register/", payload).then((r) => r.data); // { tokens, role, message }

export const fetchMe = () => api.get("auth/me/").then((r) => r.data); // { id, username, email, role, can_go_live }
