import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useAuth } from "../contexts/AuthContext";

// ==========================================
// Phase 3 (#14) — mirrors useVendorRealtime on the vendor app. The admin
// panel previously had zero real-time either: new vendor signups, support
// tickets, etc. only ever showed up after a manual refresh.
//
// Connects to `/api/sync/admin-events` (platform-wide, admin-only — see
// backend utils/sse.js broadcastToAdmins). Reacts to "notification"
// events fired by utils/notify.js's notifyAdmins() (vendor signup, new
// support ticket, etc.) by toasting + refreshing the relevant queries.
// ==========================================
export default function useAdminRealtime() {
  const { admin, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isAuthenticated || !admin) return;

    const token = localStorage.getItem("admin_token");
    if (!token) return;

    const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";
    const eventSource = new EventSource(`${API_URL}/sync/admin-events?token=${encodeURIComponent(token)}`);

    eventSource.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);

        if (payload.type === "notification") {
          toast(payload.data.title, { icon: "🔔" });
          queryClient.invalidateQueries({ queryKey: ["admin-notifications"] });

          // Refresh the specific lists these notification types relate to,
          // so e.g. a new vendor signup shows up in the verification queue
          // live, not just the bell.
          if (payload.data.type === "SUPPORT_TICKET") {
            queryClient.invalidateQueries({ queryKey: ["admin-support-tickets"] });
          } else if (payload.data.type === "VENDOR_SIGNUP") {
            queryClient.invalidateQueries({ queryKey: ["admin-vendors"] });
            queryClient.invalidateQueries({ queryKey: ["admin-dashboard-stats"] });
          }
        }
      } catch (err) {
        console.error("Admin SSE: failed to parse event", err);
      }
    };

    eventSource.onerror = () => {
      // Native EventSource auto-retries; see FoodMitra_Issues_Analysis.md
      // (#16) for why dev-mode disconnects are expected and harmless.
    };

    return () => {
      eventSource.close();
    };
  }, [isAuthenticated, admin, queryClient]);
}
