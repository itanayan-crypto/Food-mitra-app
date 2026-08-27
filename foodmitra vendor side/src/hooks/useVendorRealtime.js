import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useAuth } from "../contexts/AuthContext";

// ==========================================
// Phase 3 (#14) — the vendor panel previously had zero real-time: no SSE,
// no WebSocket, not even polling. A new order or a status change from
// another tab only ever showed up after a manual page refresh.
//
// This hook opens a Server-Sent Events connection to the new
// `/api/sync/vendor-events` backend endpoint (scoped to this vendor only
// — see Phase 3 #15) and reacts to two event types:
//   - "notification"   → a Notification row was just created for this
//                         vendor (new order, review, payout approval, etc.
//                         — see backend utils/notify.js). Shows a toast
//                         and refreshes the notifications list.
//   - "order_created" / "order_updates" → refreshes the orders list and
//                         dashboard stats so they update live.
//
// Mount this once, near the top of the authenticated part of the app
// (MainLayout), so it's active on every vendor page, not just Orders.
// ==========================================
export default function useVendorRealtime() {
  const { vendor, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isAuthenticated || !vendor?.restaurantId) return;

    const token = localStorage.getItem("vendor_token");
    if (!token) return;

    const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";
    const eventSource = new EventSource(`${API_URL}/sync/vendor-events?token=${encodeURIComponent(token)}`);

    eventSource.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);

        if (payload.type === "notification") {
          toast(payload.data.title, { icon: "🔔" });
          queryClient.invalidateQueries({ queryKey: ["notifications"] });

          if (payload.data.type === "NEW_ORDER") {
            queryClient.invalidateQueries({ queryKey: ["orders"] });
            queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
          }
        } else if (payload.type === "order_created" || payload.type === "order_updates") {
          queryClient.invalidateQueries({ queryKey: ["orders"] });
          queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
        }
        // "sync_initial" needs no action — the notifications list is
        // already fetched via useNotifications(); this stream is for
        // live updates after the page has loaded.
      } catch (err) {
        console.error("Vendor SSE: failed to parse event", err);
      }
    };

    eventSource.onerror = () => {
      // The browser's native EventSource retries automatically; nothing
      // to do here beyond letting it. See FoodMitra_Issues_Analysis.md
      // (#16) for why this fires often in dev (nodemon restarts,
      // StrictMode) and is expected.
    };

    return () => {
      eventSource.close();
    };
  }, [isAuthenticated, vendor?.restaurantId, queryClient]);
}
