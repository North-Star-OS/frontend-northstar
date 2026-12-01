import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { Alert, Snackbar } from "@mui/material";

type Notice = { message: string; severity: "success" | "error" | "info" | "warning" };
type NotificationContextValue = { notify: (message: string, severity?: Notice["severity"]) => void };
const NotificationContext = createContext<NotificationContextValue | null>(null);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState<Notice | null>(null);
  const notify = useCallback((message: string, severity: Notice["severity"] = "success") => setNotice({ message, severity }), []);
  const value = useMemo(() => ({ notify }), [notify]);
  return <NotificationContext.Provider value={value}>{children}<Snackbar open={notice !== null} autoHideDuration={4500} onClose={() => setNotice(null)} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>{notice ? <Alert severity={notice.severity} variant="filled" onClose={() => setNotice(null)} sx={{ width: "100%" }}>{notice.message}</Alert> : undefined}</Snackbar></NotificationContext.Provider>;
}

export function useSnackbar() {
  const context = useContext(NotificationContext);
  if (!context) throw new Error("useSnackbar must be used within NotificationProvider");
  return context;
}
