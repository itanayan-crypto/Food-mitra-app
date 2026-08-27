import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  ShoppingBag,
  Star,
  Clock,
  Heart,
  Plus,
  Search,
  Sparkles,
  MapPin,
  X,
  ArrowRight,
  ShieldCheck,
  Facebook,
  Instagram,
  Mail,
  Phone,
  MessageSquare,
  Filter,
  ArrowUpDown,
  Leaf,
  Truck,
  IndianRupee,
  Flame,
} from "lucide-react";
import {
  Restaurant,
  MenuItem,
  CartItem,
  Order,
  OrderStatus,
  MoodRecommendation,
  MoodResult,
  UserProfile,
} from "./types";
import logo from "./assets/food_mytra_exact.svg";
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

import Navbar from "./components/Navbar";
import PromoCarousel from "./components/PromoCarousel";
import Categories from "./components/Categories";
import MoodAgent from "./components/MoodAgent";
import RestaurantDetail from "./components/RestaurantDetail";
import ServiceViews from "./components/ServiceViews";
import OrderTracker from "./components/OrderTracker";
import Offers from "./components/Offers";
import Services from "./components/Services";
import Chatbot from "./components/Chatbot";
import TopDishes from "./components/TopDishes";
import HealthyFood from "./components/HealthyFood";
import Sidebar from "./components/Sidebar";
import LoginModal from "./components/LoginModal";
import SupportTicketModal from "./components/SupportTicketModal";
import EditProfileModal from "./components/EditProfileModal";
import ProductDetail from "./components/ProductDetail";
import OrderNowRewards from "./components/OrderNowRewards";
import ConsolidatedSearch from "./components/ConsolidatedSearch";
import CheckoutView from "./components/CheckoutView";
import ExploreMoreView from "./components/ExploreMoreView";
import CategoryView from "./components/CategoryView";
import NativeNavigationStack, {
  StackRoute,
} from "./components/NativeNavigationStack";

export default function App() {
  // Navigation & View States
  const [activeTab, setActiveTab] = useState<string>("home");
  const [stackHistory, setStackHistory] = useState<StackRoute[]>([
    { id: "home", title: "FoodMitra Home", tabKey: "home" },
  ]);
  const [selectedCity, setSelectedCity] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  // Footer visibility observer to hide bottom tab & chatbot when footer is scrolled into view
  const footerRef = useRef<HTMLElement | null>(null);
  const [isFooterVisible, setIsFooterVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsFooterVisible(entry.isIntersecting);
      },
      { threshold: 0.05 },
    );

    if (footerRef.current) {
      observer.observe(footerRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, []);

  // User Authentication State
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem("fm_logged_in_user");
      if (saved) {
        const parsed = JSON.parse(saved);
        // Ensure location is not pre-populated upon session start
        return { ...parsed, address: "", city: "" };
      }
      return null;
    } catch (e) {
      return null;
    }
  });

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);
  const [isEditProfileModalOpen, setIsEditProfileModalOpen] = useState(false);

  const handleSaveProfile = (updatedProfile: UserProfile) => {
    setUser(updatedProfile);
    localStorage.setItem("fm_logged_in_user", JSON.stringify(updatedProfile));

    // Sync with fm_users list if present
    try {
      const users: any[] = JSON.parse(localStorage.getItem("fm_users") || "[]");
      const idx = users.findIndex((u: any) => u.email === updatedProfile.email);
      if (idx !== -1) {
        users[idx] = { ...users[idx], ...updatedProfile };
        localStorage.setItem("fm_users", JSON.stringify(users));
      }
    } catch (e) {
      // Ignore
    }

    showToast("Personal profile updated successfully!");
  };

  // Loyalty Reward Points State
  const [rewardPoints, setRewardPoints] = useState<number>(() => {
    try {
      const saved = localStorage.getItem("fm_reward_points");
      return saved ? parseInt(saved, 10) : 1420;
    } catch (e) {
      return 1420;
    }
  });

  useEffect(() => {
    localStorage.setItem("fm_reward_points", rewardPoints.toString());
  }, [rewardPoints]);

  const handleLogout = () => {
    localStorage.removeItem("fm_logged_in_user");
    localStorage.removeItem("fm_refresh_token");
    localStorage.removeItem("fm_access_token");
    setUser(null);
    setSelectedCity("");
    setIsSidebarOpen(false);
    showToast("Logged out successfully.");
  };

  const handleScrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // Helper function for smart navigation: navigates to home tab first, then scrolls to section if needed
  const navigateToSection = (tabName: string, sectionId?: string) => {
    handleNativeTabChange(tabName);

    // If a section ID is provided and we're on home tab, scroll to it after a small delay to ensure DOM is ready
    if (sectionId && tabName === "home") {
      setTimeout(() => {
        const element = document.getElementById(sectionId);
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 300);
    }
  };

  const handleNativeTabChange = (tabKey: string) => {
    setActiveTab(tabKey);
    setSelectedProduct(null);
    setSelectedRestaurant(null);
    window.scrollTo({ top: 0, behavior: "smooth" });

    const tabTitle =
      tabKey === "home"
        ? "FoodMitra Home"
        : tabKey === "arcade"
          ? "Spin & Win Arcade"
          : tabKey === "services"
            ? "Services & Mood AI"
            : tabKey === "tracker"
              ? "Orders & Tracker"
              : tabKey === "loyalty"
                ? "Rewards & Coins"
                : tabKey === "checkout"
                  ? "Cart & Checkout"
                  : tabKey.toUpperCase();

    setStackHistory((prev) => [
      ...prev,
      { id: tabKey, title: tabTitle, tabKey },
    ]);
  };

  const handlePopNativeScreen = () => {
    if (selectedProduct) {
      setSelectedProduct(null);
      return;
    }
    if (selectedRestaurant) {
      setSelectedRestaurant(null);
      return;
    }
    if (stackHistory.length > 1) {
      const nextHistory = stackHistory.slice(0, stackHistory.length - 1);
      setStackHistory(nextHistory);
      const topRoute = nextHistory[nextHistory.length - 1];
      if (topRoute.tabKey) {
        setActiveTab(topRoute.tabKey);
      }
    }
  };

  // Theme State
  const [theme, setTheme] = useState<"light" | "dark" | "warm">(() => {
    const saved = localStorage.getItem("foodmitra_theme");
    return (saved as "light" | "dark" | "warm") || "light";
  });

  // Sync Theme to localstorage and document element
  useEffect(() => {
    localStorage.setItem("foodmitra_theme", theme);
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  // Filter & Sorting States
  const [vegOnly, setVegOnly] = useState(false);
  const [sortBy, setSortBy] = useState<
    "rating" | "deliveryTime" | "priceAsc" | "priceDesc" | ""
  >("");
  const [priceFilter, setPriceFilter] = useState<
    "under200" | "200to300" | "above300" | ""
  >("");
  const [freeDeliveryOnly, setFreeDeliveryOnly] = useState(false);
  const [restaurantPage, setRestaurantPage] = useState(1);

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    setRestaurantPage(1);
  };

  // Reset page when filters change
  useEffect(() => {
    setRestaurantPage(1);
  }, [
    vegOnly,
    sortBy,
    priceFilter,
    freeDeliveryOnly,
    selectedCategory,
    searchQuery,
  ]);

  // Domain States
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [selectedRestaurant, setSelectedRestaurant] =
    useState<Restaurant | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<{
    item: MenuItem;
    restaurantId: string;
    restaurantName: string;
  } | null>(null);
  const [orderNowFlow, setOrderNowFlow] = useState<{
    item: MenuItem;
    restaurantId: string;
    restaurantName: string;
    quantity: number;
  } | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  // Cart Drawer State
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem("foodmitra_cart");
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      localStorage.removeItem("foodmitra_cart");
      return [];
    }
  });
  const [appliedPromo, setAppliedPromo] = useState<string>("");
  // Discount amount for the applied coupon, as computed and returned by the
  // backend's /api/coupons/validate endpoint (never trust a client-side number).
  const [appliedCouponDiscount, setAppliedCouponDiscount] = useState<number>(0);

  // Coupon In-Context States
  const [couponInput, setCouponInput] = useState("");
  const [couponStatus, setCouponStatus] = useState<
    "none" | "success" | "error" | "checking"
  >("none");
  const [showCouponsDropdown, setShowCouponsDropdown] = useState(false);
  const [shakeCouponInput, setShakeCouponInput] = useState(false);

  // AI Agent States
  const [feelingInput, setFeelingInput] = useState("");
  const [dietPreference, setDietPreference] = useState("Any Diet");
  const [maxCalories, setMaxCalories] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [moodResult, setMoodResult] = useState<MoodResult | null>(null);

  // Sync Cart to LocalStorage
  useEffect(() => {
    localStorage.setItem("foodmitra_cart", JSON.stringify(cart));
  }, [cart]);

  // Establish Real-Time SSE synchronization
  useEffect(() => {
    // Fetch initial orders and restaurants from backend (customer's orders)
    (async () => {
      try {
        const api = (await import("./api/axios")).default;

        // fetch restaurants first so we can normalize any saved cart (mock -> DB ids)
        const r = await api.get("/restaurants");
        const restaurantsData = r.data?.data?.restaurants || r.data || [];
        if (Array.isArray(restaurantsData) && restaurantsData.length > 0) {
          setRestaurants(restaurantsData);

          // reconcile local cart items saved with mock ids to DB ids when possible
          try {
            const saved = localStorage.getItem("foodmitra_cart");
            if (saved) {
              const savedCart = JSON.parse(saved);
              // improved fuzzy matching: score candidate matches across all restaurants
              const normalize = (s = '') =>
                s
                  .toString()
                  .toLowerCase()
                  .replace(/[^a-z0-9\s]/g, '')
                  .trim();

              const scoreMatch = (
                ci: CartItem,
                ciItemName: string,
                ciPrice: number | undefined,
                menuItem: any,
              ) => {
                let score = 0;
                const a = normalize(ciItemName || '');
                const b = normalize(menuItem.name || '');

                if (!a || !b) return 0;

                if (menuItem.id === ci.menuItem?.id) score += 200;
                if (menuItem.name === ci.menuItem?.name) score += 120;
                if (a === b) score += 100;
                if (b.includes(a) || a.includes(b)) score += 60;
                // token overlap
                const aTokens = new Set(a.split(/\s+/));
                const bTokens = b.split(/\s+/);
                let overlap = 0;
                for (const t of bTokens) if (aTokens.has(t)) overlap++;
                score += overlap * 8;

                // price proximity (exact match higher weight)
                if (typeof ciPrice === 'number' && typeof menuItem.price === 'number') {
                  if (ciPrice === menuItem.price) score += 20;
                  else if (Math.abs(ciPrice - menuItem.price) <= 10) score += 8;
                }

                return score;
              };

              const normalized = (savedCart || []).map((ci: CartItem) => {
                const ciName = ci.menuItem?.name || '';
                const ciPrice = ci.menuItem?.price;

                let best = {
                  score: 0,
                  restaurant: null as Restaurant | null,
                  product: null as MenuItem | null,
                };

                for (const rr of restaurantsData) {
                  // restaurant name similarity bonus
                  const rNameScore = normalize(rr.name || '') === normalize(ci.restaurantName || '') ? 30 : 0;
                  for (const pm of rr.menu) {
                    const s = scoreMatch(ci, ciName, ciPrice, pm) + rNameScore;
                    if (s > best.score) {
                      best = { score: s, restaurant: rr, product: pm };
                    }
                  }
                }

                // threshold to accept a match
                if (best.score > 40 && best.restaurant && best.product) {
                  return {
                    ...ci,
                    menuItem: { ...best.product },
                    restaurantId: best.restaurant.id,
                    restaurantName: best.restaurant.name,
                  };
                }

                // fallback: if we can at least resolve restaurant by slug/name
                const restByName = restaurantsData.find(
                  (x) => normalize(x.name) === normalize(ci.restaurantName) || (x.id === ci.restaurantId),
                );
                if (restByName) {
                  // try to best-match product within this restaurant only
                  let bestLocal = { score: 0, product: null as MenuItem | null };
                  for (const pm of restByName.menu) {
                    const s = scoreMatch(ci, ciName, ciPrice, pm);
                    if (s > bestLocal.score) bestLocal = { score: s, product: pm };
                  }
                  if (bestLocal.score > 20 && bestLocal.product) {
                    return {
                      ...ci,
                      menuItem: { ...bestLocal.product },
                      restaurantId: restByName.id,
                      restaurantName: restByName.name,
                    };
                  }

                  // if no product match, at least update restaurant id
                  return { ...ci, restaurantId: restByName.id, restaurantName: restByName.name };
                }

                // no match found, return original
                return ci;
              });

              // if any normalized ids changed, persist them
              const changed =
                JSON.stringify(normalized) !==
                JSON.stringify(JSON.parse(saved));
              if (changed) {
                localStorage.setItem(
                  "foodmitra_cart",
                  JSON.stringify(normalized),
                );
                setCart(normalized);
              }
            }
          } catch (e) {
            console.warn("Cart normalization failed:", e);
          }
        } else {
          // still set restaurants to empty array so UI knows we attempted fetch
          setRestaurants([]);
        }

        // fetch orders separately (only if the customer is actually logged in —
        // calling this as a guest is a guaranteed 401 + failed refresh attempt)
        try {
          if (localStorage.getItem("fm_access_token")) {
            const o = await api.get("/orders/mine");
            const ordersData = o.data?.data || o.data;
            if (Array.isArray(ordersData)) setOrders(ordersData);
          }
        } catch (err) {
          console.warn(
            "Unable to fetch initial orders (maybe unauthenticated):",
            err,
          );
        }
      } catch (err) {
        console.warn(
          "Unable to fetch restaurants/orders (offline or unauthenticated):",
          err,
        );
      }
    })();

    // Phase 3 (#15): broadcasts are now scoped per-customer instead of
    // global (previously every open browser tab of every customer received
    // every customer's order updates — a privacy leak). EventSource can't
    // send an Authorization header, so the access token is passed as a
    // `?token=` query param instead — same pattern the vendor/admin apps
    // use for their own realtime streams.
    //
    // If there's no token yet (not logged in when this effect first runs),
    // the connection still opens but won't receive any order events until
    // the next reload after logging in — consistent with the "maybe
    // unauthenticated" tolerance already used a few lines above for
    // /orders/mine.
    const sseToken = localStorage.getItem("fm_access_token");
    const sseUrl = sseToken
      ? `${API_URL}/sync/events?token=${encodeURIComponent(sseToken)}`
      : `${API_URL}/sync/events`;
    const eventSource = new EventSource(sseUrl, {
      withCredentials: true,
    });

    eventSource.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (
          payload.type === "sync_initial" ||
          payload.type === "order_updates" ||
          payload.type === "orders_reset"
        ) {
          setOrders(payload.data);
        } else if (payload.type === "order_created") {
          setOrders((prev) => {
            if (prev.some((o) => o.id === payload.data.id)) return prev;
            return [payload.data, ...prev];
          });
        }
      } catch (err) {
        console.error("Error parsing SSE event data:", err);
      }
    };

    eventSource.onerror = (err) => {
      console.warn("SSE disconnected, retrying...", err);
    };

    return () => {
      eventSource.close();
    };
  }, [user?.email]);

  // (Restaurants are fetched and normalized in the SSE/init effect)

  // Helper Toast Notification
  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast(null);
    }, 3000);
  }, []);

  // Coupon Validation Engine — validates against the real vendor-created
  // Coupon records via the backend, instead of a hardcoded client-side list.
  const handleApplyCoupon = async (code: string) => {
    const upperCode = code.trim().toUpperCase();
    if (!upperCode) return;
    if (cart.length === 0) {
      showToast("Add items to your basket before applying a coupon.");
      return;
    }

    const restaurantId = cart[0].restaurantId;
    const subtotal = cart.reduce(
      (acc, ci) => acc + ci.menuItem.price * ci.quantity,
      0,
    );

    setCouponStatus("checking");
    try {
      const api = (await import("./api/axios")).default;
      const res = await api.post("/coupons/validate", {
        code: upperCode,
        restaurantId,
        subtotal,
      });
      const { discount } = res.data.data;

      setAppliedPromo(upperCode);
      setAppliedCouponDiscount(discount);
      setCouponInput(upperCode);
      setCouponStatus("success");
      showToast(`Promo ${upperCode} applied successfully! 🎉`);
    } catch (err: any) {
      setAppliedCouponDiscount(0);
      setCouponStatus("error");
      setShakeCouponInput(true);
      const message =
        err?.response?.data?.message || "Invalid or expired coupon code.";
      showToast(message);
      setTimeout(() => {
        setShakeCouponInput(false);
        setCouponStatus("none");
      }, 1500);
    }
  };

  // Add Item to Shopping Cart (Handles quantities and restaurant match safeguards)
  const handleAddToCart = useCallback(
    (item: MenuItem, restaurantId: string, restaurantName: string) => {
      setCart((prevCart) => {
        const existingIdx = prevCart.findIndex(
          (ci) => ci.menuItem.id === item.id,
        );

        // Prevent ordering from multiple restaurants in a single cart for ordering integrity
        const differentRestIdx = prevCart.findIndex(
          (ci) => ci.restaurantId !== restaurantId,
        );
        if (differentRestIdx !== -1) {
          showToast(
            `Cleared previous items from ${prevCart[0].restaurantName} first!`,
          );
          return [
            { menuItem: item, quantity: 1, restaurantId, restaurantName },
          ];
        }

        if (existingIdx !== -1) {
          const currentQty = prevCart[existingIdx].quantity;
          // Decrement toggle if quantity is decreased, otherwise increment
          const nextCart = [...prevCart];
          nextCart[existingIdx] = {
            ...nextCart[existingIdx],
            quantity: currentQty + 1,
          };
          showToast(`Added another ${item.name} to Basket!`);
          return nextCart;
        } else {
          showToast(`Added ${item.name} to Basket!`);
          return [
            ...prevCart,
            { menuItem: item, quantity: 1, restaurantId, restaurantName },
          ];
        }
      });
    },
    [showToast],
  );

  // Direct reordering of all items from a past order
  const handleReorder = (orderItems: CartItem[]) => {
    setCart(orderItems);
    setIsCartOpen(true);
    setIsSidebarOpen(false);
    showToast("Loaded all items from previous order into your basket!");
  };

  // Order Cancellation Handler
  const handleCancelOrder = async (orderId: string, reason?: string) => {
    try {
      const api = (await import("./api/axios")).default;
      const res = await api.post(`/orders/${orderId}/cancel`, { reason });
      if (res.status >= 200 && res.status < 300) {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  status: "cancelled" as OrderStatus,
                  cancellationReason: reason || "Cancelled by customer",
                }
              : o,
          ),
        );
        showToast(`Order ${orderId} has been cancelled successfully.`);
      } else {
        showToast("Unable to cancel order.");
      }
    } catch (err) {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: "cancelled" as OrderStatus,
                cancellationReason: reason || "Cancelled by customer",
              }
            : o,
        ),
      );
      showToast(`Order ${orderId} has been cancelled.`);
    }
  };

  // Dedicated direct quantity controls in Cart panel
  const updateCartQuantity = (itemId: string, delta: number) => {
    setCart((prevCart) => {
      const idx = prevCart.findIndex((ci) => ci.menuItem.id === itemId);
      if (idx === -1) return prevCart;

      const nextCart = [...prevCart];
      const newQty = nextCart[idx].quantity + delta;

      if (newQty <= 0) {
        showToast(`Removed ${nextCart[idx].menuItem.name} from Basket`);
        nextCart.splice(idx, 1);
      } else {
        nextCart[idx] = { ...nextCart[idx], quantity: newQty };
      }
      return nextCart;
    });
  };

  // Handles placing order
  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;

    const summary = calculateBill();
    const orderPayload = {
      items: cart,
      restaurantId: cart[0].restaurantId,
      restaurantName: cart[0].restaurantName,
      paymentMethod: "CASH",
      deliveryAddress: {
        label: user?.address || "Current Location",
        city: user?.city || "Nagpur",
        addressLine1: user?.address || "Current Location",
        addressType: "HOME",
      },
      notes: "Order placed from FoodMitra app",
      promoCode: appliedPromo || undefined,
      discountAmount: summary.discount,
      totalAmount: summary.total,
    };

    try {
      const api = (await import("./api/axios")).default;
      const res = await api.post("/orders", orderPayload);
      if (res.status >= 200 && res.status < 300) {
        showToast("Order Placed! Real-time delivery tracker initiated.");
        setCart([]); // Clear Cart
        setAppliedPromo("");
        setAppliedCouponDiscount(0);
        setIsCartOpen(false);
        setActiveTab("orders"); // Jump directly to live sync map view
      } else {
        showToast("Failed to place order. Try again.");
      }
    } catch (err) {
      console.error(err);
      showToast("Connection error. Please try again.");
    }
  };

  // Clear/Reset Active Orders Sync
  const handleClearOrders = async () => {
    try {
      const api = (await import("./api/axios")).default;
      await api.post("/orders/reset");
      showToast("Order history and simulation reset successfully.");
    } catch (err) {
      console.error(err);
    }
  };

  // Trigger AI recommendation from client input
  const handleGenerateMoodPlate = async (customFeeling?: string | any) => {
    const isStringFeeling = typeof customFeeling === "string";
    const query = isStringFeeling ? customFeeling : feelingInput;

    if (!query || typeof query !== "string" || !query.trim()) return;

    if (isStringFeeling) {
      setFeelingInput(customFeeling);
    }

    setIsGenerating(true);
    setMoodResult(null);

    try {
      const api = (await import("./api/axios")).default;
      const res = await api.post("/gemini/generate", {
        feeling: query,
        dietPreference,
        maxCalories: maxCalories || undefined,
      });
      if (res.status >= 200 && res.status < 300) {
        setMoodResult(res.data);
        showToast("Gemini has prepared your Mood Plate! 🍳");
      } else {
        showToast("Error consulting Gemini Culinary Agent.");
      }
    } catch (err) {
      console.error(err);
      showToast("Failed to connect to the Gemini server.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Add Recommended Dish to Cart
  const handleAddRecommendedToCart = (rec: MoodRecommendation) => {
    // Try to resolve the recommendation to a real product from the fetched restaurants
    const rest = restaurants.find(
      (r) => r.id === rec.restaurantId || r.name === rec.restaurantName,
    );
    if (rest) {
      const prod = rest.menu.find(
        (m) =>
          m.name === rec.dishName ||
          m.name.toLowerCase().includes(rec.dishName.toLowerCase().slice(0, 8)),
      );
      if (prod) {
        handleAddToCart(prod, rest.id, rest.name);
        return;
      }
    }

    // Fallback to a synthetic menu item (only used if backend product not found)
    const fakeMenuItem: MenuItem = {
      id: `rec-${Math.random().toString(36).substr(2, 9)}`,
      name: rec.dishName,
      description: rec.description,
      price: rec.price,
      category: "AI Recommendation",
      image:
        "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=400&auto=format&fit=crop&q=60",
      calories: rec.calories,
      rating: 4.8,
      isVeg:
        rec.dietType.toLowerCase().includes("veg") &&
        !rec.dietType.toLowerCase().includes("non"),
    };

    handleAddToCart(fakeMenuItem, rec.restaurantId, rec.restaurantName);
  };

  // Calculate bill with promo discounts applied dynamically
  const calculateBill = () => {
    const subtotal = cart.reduce(
      (acc, ci) => acc + ci.menuItem.price * ci.quantity,
      0,
    );
    const deliveryFee = subtotal > 0 ? 40 : 0;
    // Discount comes from the backend's validated Coupon record, not a
    // client-side guess — see handleApplyCoupon / POST /api/coupons/validate.
    const discount = appliedPromo ? appliedCouponDiscount : 0;

    const gst = Math.round(subtotal * 0.05);
    const total = Math.max(0, subtotal - discount + deliveryFee + gst);

    return { subtotal, discount, deliveryFee, gst, total };
  };

  const billSummary = calculateBill();

  // Search, Category, Veg, Price, and Free Delivery Filters
  const normalizedSearchQuery = searchQuery.trim().toLowerCase();

  let filteredRestaurants = restaurants.filter((rest) => {
    if (!normalizedSearchQuery) return true;

    const matchesRestaurant = [rest.name, rest.cuisine].some((value) =>
      value.toLowerCase().includes(normalizedSearchQuery),
    );
    const matchesDish = rest.menu.some((menuItem) =>
      [menuItem.name, menuItem.category, menuItem.description].some((value) =>
        value.toLowerCase().includes(normalizedSearchQuery),
      ),
    );
    const matchesSearch = matchesRestaurant || matchesDish;

    const matchesCategory =
      selectedCategory === "" ||
      rest.menu.some((m) =>
        m.category.toLowerCase().includes(selectedCategory.toLowerCase()),
      ) ||
      rest.cuisine.toLowerCase().includes(selectedCategory.toLowerCase());

    const matchesVeg = !vegOnly || rest.menu.some((m) => m.isVeg);

    const matchesFreeDelivery = !freeDeliveryOnly || rest.freeDelivery;

    let matchesPrice = true;
    if (priceFilter === "under200") {
      matchesPrice = rest.priceForTwo < 200;
    } else if (priceFilter === "200to300") {
      matchesPrice = rest.priceForTwo >= 200 && rest.priceForTwo <= 300;
    } else if (priceFilter === "above300") {
      matchesPrice = rest.priceForTwo > 300;
    }

    return (
      matchesSearch &&
      matchesCategory &&
      matchesVeg &&
      matchesFreeDelivery &&
      matchesPrice
    );
  });

  // Apply Sorting
  if (sortBy === "rating") {
    filteredRestaurants = [...filteredRestaurants].sort(
      (a, b) => b.rating - a.rating,
    );
  } else if (sortBy === "deliveryTime") {
    filteredRestaurants = [...filteredRestaurants].sort(
      (a, b) => a.deliveryTime - b.deliveryTime,
    );
  } else if (sortBy === "priceAsc") {
    filteredRestaurants = [...filteredRestaurants].sort(
      (a, b) => a.priceForTwo - b.priceForTwo,
    );
  } else if (sortBy === "priceDesc") {
    filteredRestaurants = [...filteredRestaurants].sort(
      (a, b) => b.priceForTwo - a.priceForTwo,
    );
  }

  const RESTAURANTS_PER_PAGE = 3;
  const totalRestaurantPages = Math.ceil(
    filteredRestaurants.length / RESTAURANTS_PER_PAGE,
  );

  // Fallback safeguard to handle zero-result filters and prevent undefined pagination indices
  const validRestaurantPage =
    totalRestaurantPages === 0
      ? 1
      : Math.min(Math.max(1, restaurantPage), totalRestaurantPages);

  useEffect(() => {
    if (totalRestaurantPages === 0 && restaurantPage !== 1) {
      setRestaurantPage(1);
    } else if (
      totalRestaurantPages > 0 &&
      restaurantPage > totalRestaurantPages
    ) {
      setRestaurantPage(totalRestaurantPages);
    }
  }, [totalRestaurantPages, restaurantPage]);

  const paginatedRestaurants = filteredRestaurants.slice(
    (validRestaurantPage - 1) * RESTAURANTS_PER_PAGE,
    validRestaurantPage * RESTAURANTS_PER_PAGE,
  );

  return (
    <div
      className={`min-h-screen flex flex-col font-sans select-none antialiased transition-colors duration-300 ${
        theme === "light"
          ? "bg-slate-50 text-slate-800"
          : theme === "dark"
            ? "bg-slate-950 text-slate-100 dark"
            : "bg-[#fffbeb] text-[#451a03]"
      }`}
    >
      {/* Navbar Header */}
      <Navbar
        cartCount={cart.reduce((sum, ci) => sum + ci.quantity, 0)}
        onOpenCart={() => setIsCartOpen(true)}
        onTabChange={(tab) => {
          handleNativeTabChange(tab);
        }}
        activeTab={activeTab}
        selectedCity={selectedCity}
        onSelectCity={setSelectedCity}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        activeOrdersCount={
          orders.filter(
            (o) => o.status !== "delivered" && o.status !== "cancelled",
          ).length
        }
        theme={theme}
        onThemeChange={setTheme}
        onOpenSidebar={() => setIsSidebarOpen(true)}
        user={user}
        onOpenLogin={() => setIsLoginModalOpen(true)}
        onLogout={handleLogout}
        onScrollToSection={handleScrollToSection}
        rewardPoints={rewardPoints}
      />

      {/* Primary Layout Frame */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-24 w-full flex flex-col gap-10">
        {orderNowFlow ? (
          <OrderNowRewards
            item={orderNowFlow.item}
            restaurantId={orderNowFlow.restaurantId}
            restaurantName={orderNowFlow.restaurantName}
            quantity={orderNowFlow.quantity}
            user={user}
            theme={theme}
            rewardPoints={rewardPoints}
            onClose={() => {
              setOrderNowFlow(null);
              setActiveTab("home");
            }}
            onOrderPlaced={(newOrderId, newRewardTotal) => {
              setOrders((prev) => {
                if (prev.some((o) => o.id === newOrderId)) return prev;
                return prev;
              });
              setRewardPoints(newRewardTotal);
            }}
            onShowToast={showToast}
          />
        ) : selectedProduct ? (
          <ProductDetail
            product={selectedProduct}
            onClose={() => setSelectedProduct(null)}
            onAddToCart={(item, restId, restName) =>
              handleAddToCart(item, restId, restName)
            }
            theme={theme}
            onOrderAndSpinWheel={(configuredItem, restId, restName, qty) => {
              setOrderNowFlow({
                item: configuredItem,
                restaurantId: restId,
                restaurantName: restName,
                quantity: qty,
              });
              setSelectedProduct(null);
              setSelectedRestaurant(null);
            }}
          />
        ) : selectedRestaurant ? (
          <RestaurantDetail
            restaurant={selectedRestaurant}
            onClose={() => setSelectedRestaurant(null)}
            onAddToCart={(item, restId, restName) =>
              handleAddToCart(item, restId, restName)
            }
            cartItems={cart}
            theme={theme}
            onSelectProduct={(item, restId, restName) =>
              setSelectedProduct({
                item,
                restaurantId: restId,
                restaurantName: restName,
              })
            }
          />
        ) : activeTab === "home" ? (
          <>
            {/* Consolidated Intelligent Global Search Bar */}
            <div className="w-full max-w-2xl mx-auto mb-7">
              <ConsolidatedSearch
                searchQuery={searchQuery}
                onSearchChange={handleSearchChange}
                onGenerateMoodPlate={(feeling) =>
                  handleGenerateMoodPlate(feeling)
                }
                isGenerating={isGenerating}
                theme={theme}
                onShowToast={showToast}
              />
            </div>

            {/* Promo slider */}
            <PromoCarousel
              onPromoClick={(presetText) => {
                setFeelingInput(presetText);
                // Scroll smoothly to mood selector
                document
                  .getElementById("mood-culinary-panel")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            />

            {/* Horizontal Categories Row */}
            <div id="categories-section">
              <Categories
                selectedCategory={selectedCategory}
                onSelectCategory={(catName, keyword) => {
                  setSelectedCategory(catName);
                  setFeelingInput(keyword);
                  handleNativeTabChange("category-detail");
                }}
              />
            </div>

            {/* Filter and Sort Bar */}
            <div
              className={`flex flex-col gap-4 p-4 sm:p-5 border rounded-3xl shadow-2xs transition-all ${
                theme === "dark"
                  ? "bg-slate-900 border-slate-800 text-white shadow-slate-950/20"
                  : theme === "warm"
                    ? "bg-amber-100/40 border-amber-200/60 text-[#451a03]"
                    : "bg-white border-slate-100 text-slate-800"
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                {/* Left Side: Title & Status */}
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-orange-50 text-orange-600 rounded-xl">
                    <Filter className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-extrabold">
                      Refine Your Choice
                    </h4>
                    <p
                      className={`text-xs font-semibold ${
                        theme === "dark"
                          ? "text-slate-400"
                          : theme === "warm"
                            ? "text-[#854d0e]/80"
                            : "text-slate-400"
                      }`}
                    >
                      {filteredRestaurants.length} delicious kitchen
                      {filteredRestaurants.length !== 1 && "s"} available
                    </p>
                  </div>
                  {(vegOnly ||
                    freeDeliveryOnly ||
                    priceFilter !== "" ||
                    sortBy !== "" ||
                    selectedCategory !== "" ||
                    searchQuery !== "") && (
                    <span className="ml-2 px-2.5 py-1 bg-orange-500 text-white text-[10px] font-extrabold rounded-full animate-pulse">
                      Active
                    </span>
                  )}
                </div>

                {/* Right Side: Clear All Button */}
                {(vegOnly ||
                  freeDeliveryOnly ||
                  priceFilter !== "" ||
                  sortBy !== "") && (
                  <button
                    onClick={() => {
                      setVegOnly(false);
                      setSortBy("");
                      setPriceFilter("");
                      setFreeDeliveryOnly(false);
                      showToast("All culinary filters reset.");
                    }}
                    className="self-end md:self-auto text-xs text-rose-500 hover:text-rose-600 font-extrabold flex items-center gap-1 cursor-pointer hover:underline transition-all"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Reset Filters</span>
                  </button>
                )}
              </div>

              {/* Filter Actions Row */}
              <div
                className={`flex flex-col gap-3 pt-3 border-t ${
                  theme === "dark"
                    ? "border-slate-800"
                    : theme === "warm"
                      ? "border-amber-200/55"
                      : "border-slate-100"
                }`}
              >
                {/* Category 1: Preferences & Badges */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    className={`text-[11px] font-mono font-extrabold uppercase tracking-wider mr-1 ${
                      theme === "dark" ? "text-slate-500" : "text-slate-400"
                    }`}
                  >
                    Diet:
                  </span>

                  {/* Veg Only Toggle */}
                  <button
                    onClick={() => {
                      setVegOnly(!vegOnly);
                      showToast(
                        vegOnly
                          ? "Showing all dishes"
                          : "Filtered to Vegetarian options only! 🥦",
                      );
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer flex items-center gap-1.5 border ${
                      vegOnly
                        ? "bg-emerald-50 border-emerald-200 text-emerald-700 shadow-xs ring-2 ring-emerald-500/10"
                        : theme === "dark"
                          ? "bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300"
                          : theme === "warm"
                            ? "bg-[#fdfbf7] hover:bg-[#fcf3e3] border-amber-200 text-[#451a03]"
                            : "bg-slate-50 hover:bg-slate-100 border-slate-100 text-slate-600"
                    }`}
                  >
                    <Leaf
                      className={`w-3.5 h-3.5 ${vegOnly ? "text-emerald-500 fill-emerald-500" : "text-slate-400"}`}
                    />
                    <span>Pure Veg</span>
                  </button>

                  {/* Free Delivery Toggle */}
                  <button
                    onClick={() => {
                      setFreeDeliveryOnly(!freeDeliveryOnly);
                      showToast(
                        freeDeliveryOnly
                          ? "Showing all delivery types"
                          : "Showing Free Delivery kitchens! 🚚",
                      );
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer flex items-center gap-1.5 border ${
                      freeDeliveryOnly
                        ? "bg-amber-50 border-amber-200 text-amber-700 shadow-xs ring-2 ring-amber-500/10"
                        : theme === "dark"
                          ? "bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300"
                          : theme === "warm"
                            ? "bg-[#fdfbf7] hover:bg-[#fcf3e3] border-amber-200 text-[#451a03]"
                            : "bg-slate-50 hover:bg-slate-100 border-slate-100 text-slate-600"
                    }`}
                  >
                    <Truck
                      className={`w-3.5 h-3.5 ${freeDeliveryOnly ? "text-amber-500" : "text-slate-400"}`}
                    />
                    <span>Free Delivery</span>
                  </button>
                </div>

                {/* Category 2: Price Filters */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    className={`text-[11px] font-mono font-extrabold uppercase tracking-wider mr-1 ${
                      theme === "dark" ? "text-slate-500" : "text-slate-400"
                    }`}
                  >
                    Budget (For Two):
                  </span>

                  <button
                    onClick={() => {
                      setPriceFilter(
                        priceFilter === "under200" ? "" : "under200",
                      );
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer border ${
                      priceFilter === "under200"
                        ? "bg-orange-500 border-orange-600 text-white shadow-xs"
                        : theme === "dark"
                          ? "bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300"
                          : theme === "warm"
                            ? "bg-[#fdfbf7] hover:bg-[#fcf3e3] border-amber-200 text-[#451a03]"
                            : "bg-slate-50 hover:bg-slate-100 border-slate-100 text-slate-600"
                    }`}
                  >
                    Under ₹200
                  </button>

                  <button
                    onClick={() => {
                      setPriceFilter(
                        priceFilter === "200to300" ? "" : "200to300",
                      );
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer border ${
                      priceFilter === "200to300"
                        ? "bg-orange-500 border-orange-600 text-white shadow-xs"
                        : theme === "dark"
                          ? "bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300"
                          : theme === "warm"
                            ? "bg-[#fdfbf7] hover:bg-[#fcf3e3] border-amber-200 text-[#451a03]"
                            : "bg-slate-50 hover:bg-slate-100 border-slate-100 text-slate-600"
                    }`}
                  >
                    ₹200 - ₹300
                  </button>

                  <button
                    onClick={() => {
                      setPriceFilter(
                        priceFilter === "above300" ? "" : "above300",
                      );
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer border ${
                      priceFilter === "above300"
                        ? "bg-orange-500 border-orange-600 text-white shadow-xs"
                        : theme === "dark"
                          ? "bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300"
                          : theme === "warm"
                            ? "bg-[#fdfbf7] hover:bg-[#fcf3e3] border-amber-200 text-[#451a03]"
                            : "bg-slate-50 hover:bg-slate-100 border-slate-100 text-slate-600"
                    }`}
                  >
                    Above ₹300
                  </button>
                </div>

                {/* Category 3: Sorting Options */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    className={`text-[11px] font-mono font-extrabold uppercase tracking-wider mr-1 ${
                      theme === "dark" ? "text-slate-500" : "text-slate-400"
                    }`}
                  >
                    Sort By:
                  </span>

                  {/* Delivery Time */}
                  <button
                    onClick={() =>
                      setSortBy(sortBy === "deliveryTime" ? "" : "deliveryTime")
                    }
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer flex items-center gap-1 border ${
                      sortBy === "deliveryTime"
                        ? "bg-slate-800 border-slate-900 text-white shadow-xs"
                        : theme === "dark"
                          ? "bg-slate-800 hover:bg-slate-700 border-slate-750 text-slate-300"
                          : theme === "warm"
                            ? "bg-[#fdfbf7] hover:bg-[#fcf3e3] border-amber-200 text-[#451a03]"
                            : "bg-slate-50 hover:bg-slate-100 border-slate-100 text-slate-600"
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>Delivery Time</span>
                  </button>

                  {/* Rating */}
                  <button
                    onClick={() =>
                      setSortBy(sortBy === "rating" ? "" : "rating")
                    }
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer flex items-center gap-1 border ${
                      sortBy === "rating"
                        ? "bg-slate-800 border-slate-900 text-white shadow-xs"
                        : theme === "dark"
                          ? "bg-slate-800 hover:bg-slate-700 border-slate-750 text-slate-300"
                          : theme === "warm"
                            ? "bg-[#fdfbf7] hover:bg-[#fcf3e3] border-amber-200 text-[#451a03]"
                            : "bg-slate-50 hover:bg-slate-100 border-slate-100 text-slate-600"
                    }`}
                  >
                    <Star
                      className={`w-3.5 h-3.5 ${sortBy === "rating" ? "fill-amber-400 stroke-none" : ""}`}
                    />
                    <span>Rating</span>
                  </button>

                  {/* Price low to high */}
                  <button
                    onClick={() =>
                      setSortBy(sortBy === "priceAsc" ? "" : "priceAsc")
                    }
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer flex items-center gap-1 border ${
                      sortBy === "priceAsc"
                        ? "bg-slate-800 border-slate-900 text-white shadow-xs"
                        : theme === "dark"
                          ? "bg-slate-800 hover:bg-slate-700 border-slate-750 text-slate-300"
                          : theme === "warm"
                            ? "bg-[#fdfbf7] hover:bg-[#fcf3e3] border-amber-200 text-[#451a03]"
                            : "bg-slate-50 hover:bg-slate-100 border-slate-100 text-slate-600"
                    }`}
                  >
                    <ArrowUpDown className="w-3.5 h-3.5" />
                    <span>Cost: Low to High</span>
                  </button>

                  {/* Price high to low */}
                  <button
                    onClick={() =>
                      setSortBy(sortBy === "priceDesc" ? "" : "priceDesc")
                    }
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer flex items-center gap-1 border ${
                      sortBy === "priceDesc"
                        ? "bg-slate-800 border-slate-900 text-white shadow-xs"
                        : theme === "dark"
                          ? "bg-slate-800 hover:bg-slate-700 border-slate-750 text-slate-300"
                          : theme === "warm"
                            ? "bg-[#fdfbf7] hover:bg-[#fcf3e3] border-amber-200 text-[#451a03]"
                            : "bg-slate-50 hover:bg-slate-100 border-slate-100 text-slate-600"
                    }`}
                  >
                    <ArrowUpDown className="w-3.5 h-3.5" />
                    <span>Cost: High to Low</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Top Ordered Dishes Section */}
            <TopDishes
              onAddToCart={handleAddToCart}
              theme={theme}
              onSelectProduct={(item, restId, restName) =>
                setSelectedProduct({
                  item,
                  restaurantId: restId,
                  restaurantName: restName,
                })
              }
              onShowToast={showToast}
              onViewMore={() => setActiveTab("explore-dishes")}
            />

            {/* Curated Healthy Food Section */}
            <HealthyFood
              onAddToCart={handleAddToCart}
              theme={theme}
              onSelectProduct={(item, restId, restName) =>
                setSelectedProduct({
                  item,
                  restaurantId: restId,
                  restaurantName: restName,
                })
              }
              onShowToast={showToast}
            />

            {/* Popular Restaurants section */}
            <section id="explore-restaurants" className="flex flex-col gap-6">
              <div className="flex justify-between items-end w-full gap-4">
                <div>
                  <h3
                    className={`text-xl sm:text-2xl font-extrabold tracking-tight ${
                      theme === "dark"
                        ? "text-white"
                        : theme === "warm"
                          ? "text-[#451a03]"
                          : "text-slate-800"
                    }`}
                  >
                    Popular Restaurants{" "}
                    {selectedCategory && `serving ${selectedCategory}`}
                  </h3>
                  <p
                    className={`text-xs sm:text-sm font-medium ${
                      theme === "dark"
                        ? "text-slate-400"
                        : theme === "warm"
                          ? "text-amber-800/80"
                          : "text-slate-500"
                    }`}
                  >
                    {" "}
                    Nagpur's top local kitchens with certified gourmet menus
                  </p>
                </div>
                <button
                  onClick={() => {
                    setActiveTab("explore-restaurants");
                  }}
                  className="text-xs font-bold text-orange-500 hover:text-orange-600 cursor-pointer flex items-center gap-1 bg-orange-500/5 px-3 py-1.5 rounded-xl border border-orange-500/10 hover:bg-orange-500/10 transition-all hover:scale-102 shrink-0 mb-1"
                >
                  <span>View More</span>
                  <span className="text-[10px] font-mono font-bold">→</span>
                </button>
              </div>

              {filteredRestaurants.length === 0 ? (
                <div
                  className={`border rounded-3xl p-8 text-center max-w-md mx-auto w-full ${
                    theme === "dark"
                      ? "bg-slate-900 border-slate-800"
                      : theme === "warm"
                        ? "bg-[#fffdf9] border-amber-200"
                        : "bg-white border-slate-100"
                  }`}
                >
                  <p className="text-sm font-bold">
                    No restaurants match your filters.
                  </p>
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      setSelectedCategory("");
                      setVegOnly(false);
                      setSortBy("");
                      setPriceFilter("");
                      setFreeDeliveryOnly(false);
                    }}
                    className="mt-3 text-xs text-orange-600 font-bold hover:underline cursor-pointer"
                  >
                    Clear All Filters
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-6">
                  <div
                    key={`page-${validRestaurantPage}`}
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in transition-all duration-300 min-h-[360px]"
                  >
                    {paginatedRestaurants.map((rest) => (
                      <div
                        key={rest.id}
                        onClick={() => setSelectedRestaurant(rest)}
                        className={`rounded-3xl overflow-hidden border shadow-xs hover:shadow-md transition-all group cursor-pointer ${
                          theme === "dark"
                            ? "bg-slate-900 border-slate-800/60 hover:border-orange-500/30"
                            : theme === "warm"
                              ? "bg-[#fffdf9] border-amber-200/70 text-[#451a03]"
                              : "bg-white border-slate-100 text-slate-800"
                        }`}
                      >
                        {/* Image & Discount Cover */}
                        <div className="relative h-48 overflow-hidden">
                          <img
                            src={rest.image || "https://placehold.co/800x480?text=Restaurant+Photo"}
                            alt={rest.name}
                            onError={(event) => {
                              event.currentTarget.src = "https://placehold.co/800x480?text=Restaurant+Photo";
                            }}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent" />
                          <span className="absolute bottom-3 left-4 bg-orange-500 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-lg uppercase tracking-wider shadow-sm">
                            {rest.discount}
                          </span>
                        </div>

                        {/* Content */}
                        <div className="p-5 flex flex-col gap-3">
                          <div className="flex justify-between items-start gap-2">
                            <h4
                              className={`text-base sm:text-lg font-extrabold group-hover:text-orange-500 transition-colors ${
                                theme === "dark"
                                  ? "text-white"
                                  : theme === "warm"
                                    ? "text-[#451a03]"
                                    : "text-slate-800"
                              }`}
                            >
                              {rest.name}
                            </h4>
                            <div className="flex items-center gap-1 bg-emerald-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-md shrink-0">
                              <Star className="w-3.5 h-3.5 fill-white stroke-none" />
                              <span>{rest.rating}</span>
                            </div>
                          </div>

                          <p
                            className={`text-xs font-semibold truncate ${
                              theme === "dark"
                                ? "text-slate-400"
                                : theme === "warm"
                                  ? "text-[#854d0e]/80"
                                  : "text-slate-400"
                            }`}
                          >
                            {rest.cuisine}
                          </p>

                          <div
                            className={`flex items-center justify-between pt-3 border-t text-[11px] font-mono font-bold ${
                              theme === "dark"
                                ? "border-slate-800 text-slate-400"
                                : theme === "warm"
                                  ? "border-amber-200 text-[#854d0e]"
                                  : "border-slate-50/80 text-slate-500"
                            }`}
                          >
                            <div className="flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-slate-400" />
                              <span>{rest.deliveryTime} mins</span>
                            </div>
                            <span>₹{rest.priceForTwo} for two</span>
                          </div>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedRestaurant(rest);
                            }}
                            className={`w-full mt-2 py-2.5 font-extrabold text-xs rounded-xl tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                              theme === "dark"
                                ? "bg-slate-800 hover:bg-slate-750 text-orange-400 hover:text-orange-300"
                                : theme === "warm"
                                  ? "bg-amber-100 hover:bg-amber-200 text-[#92400e]"
                                  : "bg-orange-50 hover:bg-orange-100 text-orange-600 hover:text-orange-700"
                            }`}
                          >
                            <span>Order From Menu</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Pagination Controls */}
                  {totalRestaurantPages > 1 && (
                    <div
                      className={`flex flex-col sm:flex-row items-center justify-between border-t pt-6 mt-2 gap-4 ${
                        theme === "dark"
                          ? "border-slate-800"
                          : theme === "warm"
                            ? "border-amber-200/55"
                            : "border-slate-100"
                      }`}
                    >
                      <span
                        className={`text-xs font-semibold ${
                          theme === "dark"
                            ? "text-slate-400"
                            : theme === "warm"
                              ? "text-[#854d0e]/80"
                              : "text-slate-500"
                        }`}
                      >
                        Showing{" "}
                        <span className="font-bold text-orange-500">
                          {(validRestaurantPage - 1) * RESTAURANTS_PER_PAGE + 1}
                        </span>{" "}
                        to{" "}
                        <span className="font-bold text-orange-500">
                          {Math.min(
                            validRestaurantPage * RESTAURANTS_PER_PAGE,
                            filteredRestaurants.length,
                          )}
                        </span>{" "}
                        of{" "}
                        <span className="font-bold text-orange-500">
                          {filteredRestaurants.length}
                        </span>{" "}
                        kitchens
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() =>
                            setRestaurantPage((prev) => Math.max(prev - 1, 1))
                          }
                          disabled={restaurantPage === 1}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed ${
                            theme === "dark"
                              ? "bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800"
                              : theme === "warm"
                                ? "bg-[#fdfbf7] hover:bg-[#fcf3e3] border-amber-200 text-[#451a03]"
                                : "bg-white border-slate-150 text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          ← Prev
                        </button>

                        {Array.from(
                          { length: totalRestaurantPages },
                          (_, i) => i + 1,
                        ).map((p) => (
                          <button
                            key={p}
                            onClick={() => setRestaurantPage(p)}
                            className={`w-9 h-9 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center justify-center ${
                              restaurantPage === p
                                ? "bg-orange-500 border-orange-600 text-white shadow-xs"
                                : theme === "dark"
                                  ? "bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800"
                                  : theme === "warm"
                                    ? "bg-[#fdfbf7] hover:bg-[#fcf3e3] border-amber-200 text-[#451a03]"
                                    : "bg-white border-slate-150 text-slate-700 hover:bg-slate-50"
                            }`}
                          >
                            {p}
                          </button>
                        ))}

                        <button
                          onClick={() =>
                            setRestaurantPage((prev) =>
                              Math.min(prev + 1, totalRestaurantPages),
                            )
                          }
                          disabled={restaurantPage === totalRestaurantPages}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed ${
                            theme === "dark"
                              ? "bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800"
                              : theme === "warm"
                                ? "bg-[#fdfbf7] hover:bg-[#fcf3e3] border-[#fcf3e3] text-[#451a03]"
                                : "bg-white border-slate-150 text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          Next →
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* AI Mood Culinary Agent section */}
            <section id="mood-culinary-panel" className="scroll-mt-24">
              <MoodAgent
                feelingInput={feelingInput}
                onFeelingInputChange={setFeelingInput}
                dietPreference={dietPreference}
                onDietPreferenceChange={setDietPreference}
                maxCalories={maxCalories}
                onMaxCaloriesChange={setMaxCalories}
                onGenerate={handleGenerateMoodPlate}
                isGenerating={isGenerating}
                moodResult={moodResult}
                onAddRecommendedToCart={handleAddRecommendedToCart}
                onSelectRestaurant={(restId) => {
                  const restObj = restaurants.find((r) => r.id === restId);
                  if (restObj) setSelectedRestaurant(restObj);
                }}
              />
            </section>

            {/* Offers grid */}
            <div id="offers-section">
              <Offers
                activePromo={appliedPromo}
                onApplyPromo={(code) => {
                  if (appliedPromo === code) {
                    setAppliedPromo("");
                    setAppliedCouponDiscount(0);
                    showToast("Promo code removed.");
                  } else if (cart.length === 0) {
                    showToast("Add items to your basket first, then apply this code at checkout.");
                  } else {
                    handleApplyCoupon(code);
                  }
                }}
              />
            </div>

            {/* Services info block */}
            <div id="all-services-panel" className="scroll-mt-24">
              <Services
                onSelectService={(id) => setActiveTab(id)}
                theme={theme}
              />
            </div>
          </>
        ) : activeTab === "checkout" ? (
          <CheckoutView
            user={user}
            onOpenLogin={() => setIsLoginModalOpen(true)}
            onShowToast={showToast}
            cartItems={cart}
            onUpdateQuantity={updateCartQuantity}
            onPlaceOrder={async (payload) => {
              const orderPayload = {
                items: payload.items,
                restaurantId: payload.items[0].restaurantId,
                restaurantName: payload.items[0].restaurantName,
                paymentMethod: payload.paymentMethod,
                deliveryAddress: payload.deliveryAddress,
                notes: `Delivery slot: ${payload.deliverySlot}; Redeemed points: ${payload.redeemedPoints}`,
                promoCode: payload.promoCode || undefined,
                discountAmount: payload.discountAmount,
                totalAmount: payload.totalAmount,
              };

              const api = (await import("./api/axios")).default;
              const res = await api.post("/orders", orderPayload);

              if (res.status >= 200 && res.status < 300) {
                const newOrder = res.data?.data || res.data;
                setOrders((prev) => {
                  if (prev.some((o) => o.id === newOrder.id)) return prev;
                  return [newOrder, ...prev];
                });
                return newOrder;
              } else {
                throw new Error("Failed to place order");
              }
            }}
            theme={theme}
            rewardPoints={rewardPoints}
            setRewardPoints={setRewardPoints}
            appliedPromo={appliedPromo}
            promoDiscount={billSummary.discount}
            onClearCart={() => {
              setCart([]);
              setAppliedPromo("");
              setAppliedCouponDiscount(0);
            }}
            onBackToHome={() => setActiveTab("home")}
            onViewOrders={() => setActiveTab("orders")}
          />
        ) : activeTab === "category-detail" ? (
          <CategoryView
            categoryName={selectedCategory || "Pizza"}
            restaurants={restaurants}
            cart={cart}
            onAddToCart={handleAddToCart}
            onUpdateCartQuantity={updateCartQuantity}
            onSelectProduct={(item, restId, restName) =>
              setSelectedProduct({
                item,
                restaurantId: restId,
                restaurantName: restName,
              })
            }
            onSelectRestaurant={(id) => {
              const r = restaurants.find((x) => x.id === id);
              if (r) {
                setSelectedRestaurant(r);
                setActiveTab("home");
              }
            }}
            onSelectCategory={(catName) => {
              setSelectedCategory(catName);
            }}
            theme={theme}
            onBackToHome={() => setActiveTab("home")}
            onShowToast={showToast}
          />
        ) : activeTab === "explore-dishes" ||
          activeTab === "explore-restaurants" ? (
          <ExploreMoreView
            initialTab={
              activeTab === "explore-restaurants" ? "restaurants" : "dishes"
            }
            restaurants={restaurants}
            onAddToCart={handleAddToCart}
            onSelectProduct={(item, restId, restName) =>
              setSelectedProduct({
                item,
                restaurantId: restId,
                restaurantName: restName,
              })
            }
            onSelectRestaurant={(id) => {
              const r = restaurants.find((x) => x.id === id);
              if (r) {
                setSelectedRestaurant(r);
                setActiveTab("home");
              }
            }}
            theme={theme}
            onBackToHome={() => setActiveTab("home")}
            onShowToast={showToast}
          />
        ) : activeTab === "orders" ? (
          /* Live Order Tracking tab */
          <OrderTracker
            orders={orders}
            onClearOrders={handleClearOrders}
            onCancelOrder={handleCancelOrder}
            onReorder={handleReorder}
          />
        ) : (
          /* Interactive Sidebar Service Pages */
          <ServiceViews
            view={activeTab}
            onBackToHome={() => setActiveTab("home")}
            onAddToCart={(item, restId, restName) =>
              handleAddToCart(item, restId, restName)
            }
            theme={theme}
            restaurants={restaurants}
            rewardPoints={rewardPoints}
            setRewardPoints={setRewardPoints}
            feelingInput={feelingInput}
            setFeelingInput={setFeelingInput}
            dietPreference={dietPreference}
            setDietPreference={setDietPreference}
            maxCalories={maxCalories}
            setMaxCalories={setMaxCalories}
            onGenerateMoodPlate={handleGenerateMoodPlate}
            isGeneratingMoodPlate={isGenerating}
            moodResult={moodResult}
            onAddRecommendedToCart={handleAddRecommendedToCart}
            onSelectRestaurant={(restId) => {
              const restObj = restaurants.find((r) => r.id === restId);
              if (restObj) {
                setSelectedRestaurant(restObj);
                setActiveTab("home");
              }
            }}
            onShowToast={showToast}
          />
        )}
      </main>

      {/* Floating Dynamic Notification Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[90] bg-slate-900 border border-slate-800 text-white px-5 py-3 rounded-2xl flex items-center gap-2.5 shadow-xl font-medium text-xs animate-fade-in">
          <div className="w-4 h-4 rounded-full bg-orange-500 flex items-center justify-center text-[10px] text-white">
            ✓
          </div>
          <span>{toast}</span>
        </div>
      )}

      {/* Side Basket Slider */}
      {isCartOpen && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs"
            onClick={() => setIsCartOpen(false)}
          />

          <div className="relative w-full max-w-md h-full bg-white shadow-2xl flex flex-col z-10 animate-slide-in">
            {/* Cart Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5.5 h-5.5 text-orange-500" />
                <h4 className="text-lg font-bold text-slate-800">
                  Your Basket
                </h4>
                <span className="bg-slate-100 text-slate-600 text-xs px-2 py-0.5 rounded-full font-bold">
                  {cart.reduce((sum, ci) => sum + ci.quantity, 0)}
                </span>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="w-8 h-8 hover:bg-slate-50 text-slate-400 hover:text-slate-600 rounded-full flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cart Contents */}
            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center gap-3">
                  <div className="w-16 h-16 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <h5 className="text-sm font-bold text-slate-700">
                    Your basket is empty
                  </h5>
                  <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
                    Add delicious culinary recommendations or dishes from
                    restaurants to unlock Nagpur's elite delivery.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  <div className="bg-slate-50 rounded-xl p-3 flex items-center gap-2 border border-slate-100 text-[11px] font-mono text-slate-500 mb-2">
                    <span>🛒 Ordering from:</span>
                    <span className="font-bold text-slate-700">
                      {cart[0].restaurantName}
                    </span>
                  </div>

                  {cart.map((item) => (
                    <div
                      key={item.menuItem.id}
                      className="flex gap-3 justify-between items-center bg-slate-50/40 border border-slate-100 p-3 rounded-xl hover:border-slate-200/80 transition-all"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`w-2.5 h-2.5 border rounded-xs shrink-0 ${
                              item.menuItem.isVeg
                                ? "border-emerald-500 bg-emerald-500"
                                : "border-red-500 bg-red-500"
                            }`}
                          />
                          <h5 className="text-xs sm:text-sm font-bold text-slate-800 truncate">
                            {item.menuItem.name}
                          </h5>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-0.5 font-mono">
                          ₹{item.menuItem.price} each
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        {/* Quantity Controls */}
                        <div className="flex items-center bg-white border border-slate-200 rounded-lg py-1 px-2 gap-2 shadow-xs text-xs">
                          <button
                            onClick={() =>
                              updateCartQuantity(item.menuItem.id, -1)
                            }
                            className="text-slate-400 hover:text-slate-700 font-black px-1"
                          >
                            -
                          </button>
                          <span className="w-4 text-center font-bold text-slate-700 font-mono">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateCartQuantity(item.menuItem.id, 1)
                            }
                            className="text-slate-400 hover:text-slate-700 font-black px-1"
                          >
                            +
                          </button>
                        </div>

                        <span className="font-mono text-xs font-black text-slate-800 shrink-0 w-12 text-right">
                          ₹{item.menuItem.price * item.quantity}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Bill Summary Footer */}
            {cart.length > 0 && (
              <div className="p-6 bg-slate-50 border-t border-slate-100 shrink-0 flex flex-col gap-4">
                {/* Interactive Coupon Validation with dropdown */}
                <div className="relative">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-mono font-black uppercase tracking-wider text-slate-500">
                      Apply Promo Code
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setShowCouponsDropdown(!showCouponsDropdown)
                      }
                      className="text-xs font-bold text-orange-500 hover:text-orange-600 flex items-center gap-1 cursor-pointer"
                    >
                      <span>% View Available Coupons</span>
                    </button>
                  </div>

                  <div
                    className={`flex gap-2 ${shakeCouponInput ? "animate-shake" : ""}`}
                  >
                    <div className="relative flex-1">
                      <input
                        type="text"
                        placeholder="e.g. FOOD50"
                        value={couponInput}
                        onChange={(e) => {
                          setCouponInput(e.target.value);
                          if (couponStatus !== "none") setCouponStatus("none");
                        }}
                        className={`w-full px-3 py-2 text-sm font-bold border rounded-xl focus:outline-hidden transition-all ${
                          couponStatus === "success"
                            ? "border-emerald-500 bg-emerald-50 text-emerald-800 focus:ring-2 focus:ring-emerald-500/20"
                            : couponStatus === "error"
                              ? "border-rose-500 bg-rose-50 text-rose-800 focus:ring-2 focus:ring-rose-500/20"
                              : "border-slate-200 bg-white text-slate-800 focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                        }`}
                      />
                      {/* Floating Indicator icon */}
                      {couponStatus === "success" && (
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-600 font-bold text-sm">
                          ✓
                        </span>
                      )}
                      {couponStatus === "error" && (
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-rose-600 font-bold text-sm">
                          ✗
                        </span>
                      )}
                    </div>

                    {appliedPromo &&
                    couponInput.toUpperCase() === appliedPromo ? (
                      <button
                        type="button"
                        onClick={() => {
                          setAppliedPromo("");
                          setAppliedCouponDiscount(0);
                          setCouponInput("");
                          setCouponStatus("none");
                          showToast("Promo code removed.");
                        }}
                        className="p-2 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-extrabold rounded-xl transition-all cursor-pointer"
                      >
                        Clear
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleApplyCoupon(couponInput)}
                        className="px-4.5 py-2 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white text-xs font-black rounded-xl transition-all cursor-pointer"
                      >
                        Apply
                      </button>
                    )}
                  </div>

                  {/* Micro-Dropdown of available coupons */}
                  {showCouponsDropdown && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setShowCouponsDropdown(false)}
                      />
                      <div className="absolute left-0 right-0 bottom-full mb-2 bg-white border border-slate-150 rounded-2xl shadow-xl p-3.5 z-50 flex flex-col gap-2 animate-slide-down">
                        <div className="flex justify-between items-center pb-1.5 border-b border-slate-100">
                          <span className="text-xs font-black text-slate-700">
                            Available Promo Deals
                          </span>
                          <span className="text-[10px] font-mono text-slate-400">
                            Tap to apply
                          </span>
                        </div>

                        <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto">
                          {/* Code 1: FOOD50 */}
                          <div
                            onClick={() => {
                              handleApplyCoupon("FOOD50");
                              setShowCouponsDropdown(false);
                            }}
                            className="p-2 bg-orange-50/50 hover:bg-orange-50 border border-orange-100 rounded-xl cursor-pointer transition-all hover:scale-101"
                          >
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-black text-orange-600">
                                FOOD50
                              </span>
                              <span className="text-[9px] font-mono font-bold bg-orange-500 text-white px-1.5 py-0.5 rounded-md">
                                50% OFF
                              </span>
                            </div>
                            <p className="text-[10px] font-semibold text-slate-500 mt-1">
                              Get 50% discount up to ₹150 on your delicious
                              orders.
                            </p>
                          </div>

                          {/* Code 2: FLAT100 */}
                          <div
                            onClick={() => {
                              handleApplyCoupon("FLAT100");
                              setShowCouponsDropdown(false);
                            }}
                            className="p-2 bg-amber-50/50 hover:bg-amber-50 border border-amber-100 rounded-xl cursor-pointer transition-all hover:scale-101"
                          >
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-black text-amber-700">
                                FLAT100
                              </span>
                              <span className="text-[9px] font-mono font-bold bg-amber-500 text-white px-1.5 py-0.5 rounded-md">
                                ₹100 OFF
                              </span>
                            </div>
                            <p className="text-[10px] font-semibold text-slate-500 mt-1">
                              Flat ₹100 discount. Requires minimum subtotal of
                              ₹399.
                            </p>
                          </div>

                          {/* Code 3: FREE */}
                          <div
                            onClick={() => {
                              handleApplyCoupon("FREE");
                              setShowCouponsDropdown(false);
                            }}
                            className="p-2 bg-emerald-50/50 hover:bg-emerald-50 border border-emerald-100 rounded-xl cursor-pointer transition-all hover:scale-101"
                          >
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-black text-emerald-700">
                                FREE
                              </span>
                              <span className="text-[9px] font-mono font-bold bg-emerald-500 text-white px-1.5 py-0.5 rounded-md">
                                FREE SHIPPING
                              </span>
                            </div>
                            <p className="text-[10px] font-semibold text-slate-500 mt-1">
                              Saves ₹40 delivery fee. Requires minimum subtotal
                              of ₹199.
                            </p>
                          </div>

                          {/* Code 4: BOGO */}
                          <div
                            onClick={() => {
                              handleApplyCoupon("BOGO");
                              setShowCouponsDropdown(false);
                            }}
                            className="p-2 bg-blue-50/50 hover:bg-blue-50 border border-blue-100 rounded-xl cursor-pointer transition-all hover:scale-101"
                          >
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-black text-blue-700">
                                BOGO
                              </span>
                              <span className="text-[9px] font-mono font-bold bg-blue-500 text-white px-1.5 py-0.5 rounded-md">
                                BUY 1 GET 1
                              </span>
                            </div>
                            <p className="text-[10px] font-semibold text-slate-500 mt-1">
                              Get the cheapest item in your cart fully
                              discounted!
                            </p>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                <div className="flex flex-col gap-2 text-xs font-medium text-slate-500 font-mono">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="text-slate-700">
                      ₹{billSummary.subtotal}
                    </span>
                  </div>
                  {billSummary.discount > 0 && (
                    <div className="flex justify-between text-orange-600 font-bold">
                      <span>Promo Discount ({appliedPromo})</span>
                      <span>-₹{billSummary.discount}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Delivery Fee</span>
                    <span className="text-slate-700">
                      {billSummary.deliveryFee === 0 ? (
                        <span className="text-emerald-600 font-bold">FREE</span>
                      ) : (
                        `₹${billSummary.deliveryFee}`
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>GST (5%)</span>
                    <span className="text-slate-700">₹{billSummary.gst}</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200/60 flex justify-between items-center font-black text-slate-800">
                  <span className="text-sm font-bold uppercase tracking-wider font-mono">
                    To Pay
                  </span>
                  <span className="text-xl text-orange-600 font-mono">
                    ₹{billSummary.total}
                  </span>
                </div>

                <button
                  onClick={() => {
                    setIsCartOpen(false);
                    setActiveTab("checkout");
                  }}
                  className="w-full py-3.5 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white font-extrabold text-sm sm:text-base rounded-xl shadow-lg shadow-orange-500/10 transition-all flex items-center justify-center gap-2 cursor-pointer mt-2 uppercase tracking-wider"
                >
                  <ShoppingBag className="w-5 h-5" />
                  <span>Proceed to Checkout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* High Fidelity Responsive Footer matching the user's screenshot - hidden on mobile frame */}
      <footer
        ref={footerRef}
        className="hidden md:block bg-[#0b0f19] text-slate-300 text-sm pt-16 pb-8 border-t border-slate-900 shrink-0 mt-auto font-sans"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-12 pb-12 border-b border-slate-800/60">
            {/* Logo & Platform Summary Column */}
            <div className="lg:col-span-4 flex flex-col gap-4">
              <div
                className="flex items-center gap-2.5 cursor-pointer"
                onClick={() => {
                  setActiveTab("home");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                <div className="w-13 h-13 bg-white rounded-2xl flex items-center justify-center shrink-0 shadow-md overflow-hidden">
                  <img src={logo} alt="FoodMitra logo" className="w-full h-full object-contain" />
                </div>
                <div>
                  <span className="text-2xl font-black tracking-tight text-white">
                    Food<span className="text-[#f43f5e]">Mitra</span>
                  </span>
                </div>
              </div>
              <p className="text-slate-400 text-xs sm:text-sm leading-relaxed mt-2 font-medium">
                FoodMitra is your trusted food delivery platform offering
                delicious meals, groceries, tiffin services, catering, and
                lightning-fast delivery.
              </p>

              {/* Social links */}
              <div className="flex items-center gap-3 mt-4">
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-[#1877F2] hover:scale-105 hover:brightness-110 rounded-full flex items-center justify-center text-white shadow-md transition-all"
                >
                  <Facebook className="w-5 h-5 fill-white stroke-none" />
                </a>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] hover:scale-105 rounded-full flex items-center justify-center text-white shadow-md transition-all"
                >
                  <Instagram className="w-5 h-5" />
                </a>
                <a
                  href="https://wa.me/919876543210"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-[#25D366] hover:scale-105 hover:brightness-110 rounded-full flex items-center justify-center text-white shadow-md transition-all"
                >
                  <MessageSquare className="w-5 h-5 fill-white stroke-none" />
                </a>
              </div>
            </div>

            {/* Quick Links Column */}
            <div className="lg:col-span-2 flex flex-col gap-4">
              <h4 className="text-white text-base font-extrabold tracking-tight">
                Quick Links
              </h4>
              <ul className="flex flex-col gap-2.5 font-semibold text-slate-400 text-xs sm:text-sm">
                <li>
                  <button
                    onClick={() => navigateToSection("home")}
                    className="hover:text-orange-500 transition-colors cursor-pointer text-left"
                  >
                    Home
                  </button>
                </li>
                <li>
                  <button
                    onClick={() =>
                      navigateToSection("home", "explore-restaurants")
                    }
                    className="hover:text-orange-500 transition-colors cursor-pointer text-left"
                  >
                    Restaurants
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => navigateToSection("home", "offers-section")}
                    className="hover:text-orange-500 transition-colors cursor-pointer text-left"
                  >
                    Offers
                  </button>
                </li>
                <li>
                  <button
                    onClick={() =>
                      navigateToSection("home", "categories-section")
                    }
                    className="hover:text-orange-500 transition-colors cursor-pointer text-left"
                  >
                    Categories
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setIsCartOpen(true)}
                    className="hover:text-orange-500 transition-colors cursor-pointer text-left"
                  >
                    Cart
                  </button>
                </li>
              </ul>
            </div>

            {/* Customer Support Column */}
            <div className="lg:col-span-3 flex flex-col gap-4">
              <h4 className="text-white text-base font-extrabold tracking-tight">
                Customer Support
              </h4>
              <ul className="flex flex-col gap-2.5 font-semibold text-slate-400 text-xs sm:text-sm">
                <li>
                  <button
                    onClick={() => setIsSupportModalOpen(true)}
                    className="hover:text-orange-500 transition-colors cursor-pointer text-left"
                  >
                    Help Center
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => navigateToSection("orders")}
                    className="hover:text-orange-500 transition-colors cursor-pointer text-left"
                  >
                    Track Order
                  </button>
                </li>
                <li>
                  <a
                    href="#refund"
                    className="hover:text-orange-500 transition-colors"
                  >
                    Refund Policy
                  </a>
                </li>
                <li>
                  <a
                    href="#privacy"
                    className="hover:text-orange-500 transition-colors"
                  >
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a
                    href="#terms"
                    className="hover:text-orange-500 transition-colors"
                  >
                    Terms & Conditions
                  </a>
                </li>
              </ul>
            </div>

            {/* Contact Us Column */}
            <div className="lg:col-span-3 flex flex-col gap-4">
              <h4 className="text-white text-base font-extrabold tracking-tight">
                Contact Us
              </h4>
              <ul className="flex flex-col gap-3 font-semibold text-slate-400 text-xs sm:text-sm">
                <li className="flex items-center gap-2.5">
                  <MapPin className="w-5 h-5 text-orange-500 shrink-0" />
                  <span>Nagpur, Maharashtra</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="w-5 h-5 text-orange-500 shrink-0" />
                  <a
                    href="mailto:support@foodmitra.com"
                    className="hover:text-orange-500 transition-colors"
                  >
                    support@foodmitra.com
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="w-5 h-5 text-orange-500 shrink-0" />
                  <a
                    href="tel:+919876543210"
                    className="hover:text-orange-500 transition-colors"
                  >
                    +91 98765 43210
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Clock className="w-5 h-5 text-orange-500 shrink-0" />
                  <span>24×7 Support</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Copyright Section */}
          <div className="pt-8 flex flex-col items-center justify-center text-center">
            <p className="text-xs sm:text-sm font-semibold text-slate-500">
              © 2026 FoodMitra | Made with ❤️ in India
            </p>
          </div>
        </div>
      </footer>

      {/* Sticky Bottom Tab Navigation */}
      <NativeNavigationStack
        currentTab={activeTab}
        onTabChange={(tabKey) => {
          let mappedTab = tabKey;
          if (tabKey === "arcade") mappedTab = "rewards-points";
          if (tabKey === "tracker") mappedTab = "orders";
          if (tabKey === "loyalty") mappedTab = "rewards-points";
          if (tabKey === "services") mappedTab = "all-services";
          handleNativeTabChange(mappedTab);
        }}
        stackHistory={stackHistory}
        onPopScreen={handlePopNativeScreen}
        cartCount={cart.reduce((sum, ci) => sum + ci.quantity, 0)}
        onOpenCart={() => setIsCartOpen(true)}
        rewardPoints={rewardPoints}
        activeOrdersCount={
          orders.filter(
            (o) => o.status !== "delivered" && o.status !== "cancelled",
          ).length
        }
        theme={theme}
        onThemeChange={setTheme}
        user={user}
        onOpenLogin={() => setIsLoginModalOpen(true)}
        onOpenSidebar={() => setIsSidebarOpen(true)}
        isFooterVisible={isFooterVisible}
      />

      {/* Interactive Chatbot */}
      <Chatbot isFooterVisible={isFooterVisible} />

      {/* Sidebar Navigation */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        user={user}
        onOpenLogin={() => setIsLoginModalOpen(true)}
        onLogout={handleLogout}
        onTabChange={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onOpenCart={() => setIsCartOpen(true)}
        theme={theme}
        onScrollToSection={handleScrollToSection}
        rewardPoints={rewardPoints}
        orders={orders}
        onReorder={handleReorder}
        onOpenEditProfile={() => setIsEditProfileModalOpen(true)}
      />

      {/* Login / Register Modal Dialog */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={(userData) => {
          const userWithoutPresetLocation = {
            ...userData,
            address: "",
            city: "",
          };
          setUser(userWithoutPresetLocation);
          setSelectedCity("");
          setIsLoginModalOpen(false);
          showToast(`Successfully logged in as ${userData.name}!`);
        }}
        theme={theme}
      />

      {/* Support Ticket Modal */}
      <SupportTicketModal
        isOpen={isSupportModalOpen}
        onClose={() => setIsSupportModalOpen(false)}
        isLoggedIn={!!user}
        onRequireLogin={() => setIsLoginModalOpen(true)}
        theme={theme}
      />

      {/* Edit Profile Modal */}
      <EditProfileModal
        isOpen={isEditProfileModalOpen}
        onClose={() => setIsEditProfileModalOpen(false)}
        user={user}
        onSaveProfile={handleSaveProfile}
        theme={theme}
      />
    </div>
  );
}