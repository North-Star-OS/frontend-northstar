export type SessionUser = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  status: string;
  institutionId: string | null;
  institution: { id: string; name: string; type: "school" | "college" } | null;
  role: {
    id: string;
    key?: string;
    name?: string;
    scope?: "platform" | "institution";
  };
  permissions: string[];
};

let accessToken: string | null = null;
export type SessionEvent =
  | { type: "token"; token: string }
  | { type: "logout" };
const listeners = new Set<(event: SessionEvent) => void>();
const channel = typeof BroadcastChannel === "undefined"
  ? null
  : new BroadcastChannel("northstar-session");

channel?.addEventListener("message", (message: MessageEvent<SessionEvent>) => {
  if (message.data?.type === "token") accessToken = message.data.token;
  if (message.data?.type === "logout") accessToken = null;
  listeners.forEach((listener) => listener(message.data));
});

export const session = {
  getAccessToken: () => accessToken,
  setAccessToken: (token: string | null, broadcast = true) => {
    accessToken = token;
    const event: SessionEvent = token ? { type: "token", token } : { type: "logout" };
    listeners.forEach((listener) => listener(event));
    if (broadcast) channel?.postMessage(event);
  },
  subscribe: (listener: (event: SessionEvent) => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
