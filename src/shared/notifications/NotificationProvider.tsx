import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { X } from "lucide-react";

type Notice = { message: string; severity: "success" | "error" | "info" | "warning" };
type NotificationContextValue = { notify: (message: string, severity?: Notice["severity"]) => void };
const NotificationContext = createContext<NotificationContextValue | null>(null);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState<Notice | null>(null);
  const notify = useCallback((message: string, severity: Notice["severity"] = "success") => setNotice({ message, severity }), []);
  const value = useMemo(() => ({ notify }), [notify]);
  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(null), 4500);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  const colors = {
    success: "border-emerald-300 bg-emerald-700",
    error: "border-red-300 bg-red-700",
    info: "border-blue-300 bg-blue-700",
    warning: "border-amber-300 bg-amber-600",
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
      {notice && (
        <div className="fixed bottom-4 right-4 z-[100] w-[calc(100%-2rem)] max-w-sm" aria-live={notice.severity === "error" ? "assertive" : "polite"}>
          <div role={notice.severity === "error" ? "alert" : "status"} className={`flex items-start justify-between gap-4 rounded-xl border p-4 text-sm text-white shadow-lg ${colors[notice.severity]}`}>
            <p className="pt-0.5">{notice.message}</p>
            <button type="button" aria-label="Dismiss notification" onClick={() => setNotice(null)} className="grid size-6 shrink-0 place-items-center rounded text-white/80 hover:bg-white/15 hover:text-white">
              <X size={16} />
            </button>
          </div>
        </div>
      )}
    </NotificationContext.Provider>
  );
}

export function useSnackbar() {
  const context = useContext(NotificationContext);
  if (!context) throw new Error("useSnackbar must be used within NotificationProvider");
  return context;
}
