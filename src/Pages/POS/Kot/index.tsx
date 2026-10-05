import { useEffect, useRef, useState, useMemo } from "react";
import { useReactToPrint } from "react-to-print";
import {
  AccessTime,
  CheckCircle,
  LocalDining,
  NotificationsActive,
  NotificationsOff,
  Print,
  Refresh,
  Restaurant,
  Search,
  Timer,
  DoneAll,
  SoupKitchen,
  Fastfood,
  Person,
  BadgeOutlined,
  FlashOn,
} from "@mui/icons-material";
import { Mutations, Queries } from "../../../Api";
import KotReceipt from "../../../Components/POS/New/KotReceipt";
import type { PosOrderBase } from "../../../Types";

const playKitchenChime = () => {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
    osc.frequency.setValueAtTime(880, ctx.currentTime + 0.12); // A5

    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.4);
  } catch (err) {
    console.error("Audio chime error:", err);
  }
};

const formatElapsed = (createdAt?: string | Date, completedAt?: string | Date, isDone?: boolean) => {
  if (!createdAt) return "0m 0s";
  const start = new Date(createdAt).getTime();
  const end = isDone && completedAt ? new Date(completedAt).getTime() : isDone ? start : Date.now();
  const diffSec = Math.max(0, Math.floor((end - start) / 1000));
  const mins = Math.floor(diffSec / 60);
  const secs = diffSec % 60;
  if (mins >= 60) {
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return `${hrs}h ${remMins}m ${secs < 10 ? "0" : ""}${secs}s`;
  }
  return `${mins}m ${secs < 10 ? "0" : ""}${secs}s`;
};

const getUrgencyClass = (createdAt?: string | Date, status?: string) => {
  if (status === "delivered") return "bg-gray-800 text-gray-400 border-gray-700";
  if (status === "ready") return "bg-emerald-950/60 text-emerald-300 border-emerald-700";

  if (!createdAt) return "bg-blue-950/60 text-blue-300 border-blue-800";
  const diffMin = (Date.now() - new Date(createdAt).getTime()) / 60000;
  if (diffMin > 20) return "bg-red-950 text-red-300 border-red-700 animate-pulse";
  if (diffMin > 10) return "bg-amber-950/80 text-amber-300 border-amber-700";
  return "bg-sky-950/60 text-sky-300 border-sky-800";
};

const KitchenDisplay = () => {
  const [selectedStatus, setSelectedStatus] = useState<string>("active");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [printOrder, setPrintOrder] = useState<PosOrderBase | null>(null);
  const [, setTick] = useState<number>(0);

  // Loading state for specific action buttons
  const [loadingOrderId, setLoadingOrderId] = useState<string | null>(null);
  const [loadingAction, setLoadingAction] = useState<string | null>(null);

  // Optimistic UI for instant 0ms checkbox toggle & status transitions
  const [optimisticItems, setOptimisticItems] = useState<Record<string, boolean>>({});
  const [optimisticStatus, setOptimisticStatus] = useState<Record<string, string>>({});

  const prevOrderCountRef = useRef<number>(0);
  const receiptRef = useRef<HTMLDivElement>(null);

  // Periodic timer for live elapsed time updates
  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch KOT Orders (automatically refetched every 10s by react-query)
  const { data: kotResponse, isLoading, isFetching, refetch } = Queries.useGetKotOrders({
    status: selectedStatus === "active" ? undefined : selectedStatus,
    search: searchQuery || undefined,
  });

  const orders: PosOrderBase[] = kotResponse?.data || [];

  // Helper to get effective order status (optimistic or server)
  const getOrderStatus = (order: any) => {
    return optimisticStatus[order._id] || order.kotStatus || "pending";
  };

  // Clean up optimistic status keys when server response catches up
  useEffect(() => {
    if (orders.length > 0 && Object.keys(optimisticStatus).length > 0) {
      setOptimisticStatus((prev) => {
        let changed = false;
        const copy = { ...prev };
        orders.forEach((o: any) => {
          if (copy[o._id] && copy[o._id] === o.kotStatus) {
            delete copy[o._id];
            changed = true;
          }
        });
        return changed ? copy : prev;
      });
    }
  }, [orders, optimisticStatus]);

  // Play sound on new orders
  useEffect(() => {
    const activeCount = orders.filter((o: any) => getOrderStatus(o) === "pending").length;
    if (soundEnabled && prevOrderCountRef.current > 0 && activeCount > prevOrderCountRef.current) {
      playKitchenChime();
    }
    prevOrderCountRef.current = activeCount;
  }, [orders, soundEnabled, optimisticStatus]);

  // Mutations for updating status
  const updateStatusMutation = Mutations.useUpdateKotStatus();
  const updateItemMutation = Mutations.useUpdateKotItemStatus();

  // Print KOT
  const handlePrint = useReactToPrint({
    contentRef: receiptRef,
    onAfterPrint: () => setPrintOrder(null),
    onPrintError: () => setPrintOrder(null),
  });

  const triggerPrint = (order: PosOrderBase) => {
    setPrintOrder(order);
    setTimeout(() => {
      handlePrint();
    }, 200);
  };

  // Counts for tabs (using optimistic status for 0ms counter response)
  const pendingCount = useMemo(() => orders.filter((o: any) => getOrderStatus(o) === "pending").length, [orders, optimisticStatus]);
  const preparingCount = useMemo(() => orders.filter((o: any) => getOrderStatus(o) === "preparing").length, [orders, optimisticStatus]);
  const readyCount = useMemo(() => orders.filter((o: any) => getOrderStatus(o) === "ready").length, [orders, optimisticStatus]);

  // Orders to display for current tab (filters with optimistic status immediately)
  const displayOrders = useMemo(() => {
    return orders.filter((order: any) => {
      const status = getOrderStatus(order);
      if (selectedStatus === "active") {
        return status !== "delivered" && status !== "cancelled";
      }
      if (selectedStatus === "all") return true;
      return status === selectedStatus;
    });
  }, [orders, selectedStatus, optimisticStatus]);

  // Handle advancing status (Start Preparing -> Mark Ready -> Deliver)
  const handleAdvanceStatus = (order: any, targetAction?: string) => {
    const current = getOrderStatus(order);
    let next = "preparing";
    if (current === "pending") next = "preparing";
    else if (current === "preparing") next = "ready";
    else if (current === "ready") next = "delivered";

    const action = targetAction || next;
    setLoadingOrderId(order._id);
    setLoadingAction(action);

    // 0ms Optimistic UI transition!
    setOptimisticStatus((prev) => ({ ...prev, [order._id]: next }));

    updateStatusMutation.mutate(
      { id: order._id, kotStatus: next },
      {
        onSuccess: () => {
          refetch();
        },
        onError: () => {
          setOptimisticStatus((prev) => {
            const copy = { ...prev };
            delete copy[order._id];
            return copy;
          });
        },
        onSettled: () => {
          setLoadingOrderId(null);
          setLoadingAction(null);
        },
      }
    );
  };

  // Handle DIRECT COMPLETE (Jump directly to delivered from anywhere)
  const handleDirectComplete = (orderId: string) => {
    setLoadingOrderId(orderId);
    setLoadingAction("direct_complete");

    // 0ms Optimistic UI transition!
    setOptimisticStatus((prev) => ({ ...prev, [orderId]: "delivered" }));

    updateStatusMutation.mutate(
      { id: orderId, kotStatus: "delivered" },
      {
        onSuccess: () => {
          refetch();
        },
        onError: () => {
          setOptimisticStatus((prev) => {
            const copy = { ...prev };
            delete copy[orderId];
            return copy;
          });
        },
        onSettled: () => {
          setLoadingOrderId(null);
          setLoadingAction(null);
        },
      }
    );
  };

  // Optimistic 0ms checkbox toggle
  const handleToggleItem = (orderId: string, itemIndex: number, currentVal: boolean) => {
    const key = `${orderId}-${itemIndex}`;
    const newVal = !currentVal;

    // 1. Instant local state update (0ms UI feedback)
    setOptimisticItems((prev) => ({ ...prev, [key]: newVal }));

    // 2. Background server update
    updateItemMutation.mutate(
      {
        id: orderId,
        itemIndex,
        isPrepared: newVal,
      },
      {
        onError: () => {
          // Revert in case of network failure
          setOptimisticItems((prev) => ({ ...prev, [key]: currentVal }));
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-3 sm:p-4 md:p-6 lg:p-8 font-sans max-w-[2560px] mx-auto">
      {/* Hidden printable KOT receipt */}
      <div className="hidden">
        {printOrder && <KotReceipt ref={receiptRef} bill={printOrder} />}
      </div>

      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 mb-4 sm:mb-6 border-b border-slate-800">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="p-2 sm:p-2.5 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-600/30 shrink-0">
            <SoupKitchen className="text-white text-xl sm:text-2xl" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl md:text-2xl font-extrabold tracking-tight text-white flex items-center gap-2">
              KOT Display (KDS)
              <span className="text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                Live Kitchen
              </span>
            </h1>
            <p className="text-[11px] sm:text-xs text-slate-400">Kitchen Order Tokens & Mobile Verification</p>
          </div>
        </div>

        {/* Action controls */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          {/* Quick Search */}
          <div className="relative flex-1 sm:w-56 md:w-64 flex items-center">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm pointer-events-none" />
            <input
              type="text"
              placeholder="Token No / Order #..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-7 py-2 text-xs sm:text-sm bg-slate-900 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all leading-normal"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white"
              >
                ✕
              </button>
            )}
          </div>

          {/* Sound Toggle */}
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            title={soundEnabled ? "Mute kitchen bell" : "Enable kitchen bell"}
            className={`p-2 rounded-xl border transition-all shrink-0 ${
              soundEnabled
                ? "bg-slate-900 border-slate-800 text-indigo-400 hover:bg-slate-800"
                : "bg-red-950/40 border-red-800/60 text-red-400 hover:bg-red-950/80"
            }`}
          >
            {soundEnabled ? <NotificationsActive fontSize="small" /> : <NotificationsOff fontSize="small" />}
          </button>

          {/* Refresh button */}
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-semibold text-slate-200 transition-all active:scale-95 shrink-0"
          >
            <Refresh fontSize="small" className={isFetching ? "animate-spin" : ""} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs & Quick Counters: Horizontal Snap Scroll on Mobile, Flex on Desktop */}
      <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent snap-x mb-4 sm:mb-6">
        {[
          { key: "active", label: "Active Orders", count: pendingCount + preparingCount + readyCount, icon: <Restaurant fontSize="small" /> },
          { key: "pending", label: "New Pending", count: pendingCount, color: "text-sky-400", icon: <Timer fontSize="small" /> },
          { key: "preparing", label: "In Kitchen", count: preparingCount, color: "text-amber-400", icon: <LocalDining fontSize="small" /> },
          { key: "ready", label: "Ready for Pickup", count: readyCount, color: "text-emerald-400", icon: <CheckCircle fontSize="small" /> },
          { key: "delivered", label: "Completed", icon: <DoneAll fontSize="small" /> },
          { key: "all", label: "All Today" },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setSelectedStatus(tab.key)}
            className={`snap-start whitespace-nowrap flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs font-semibold transition-all shrink-0 ${
              selectedStatus === tab.key
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30 font-bold"
                : "bg-slate-900/90 text-slate-300 hover:bg-slate-850 border border-slate-800"
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span
                className={`ml-1 px-1.5 py-0.2 rounded-full text-[11px] font-bold ${
                  selectedStatus === tab.key ? "bg-white/20 text-white" : "bg-slate-800 text-slate-300"
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Content Area */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-24 text-slate-400">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-3"></div>
          <p className="text-sm font-medium">Loading kitchen orders...</p>
        </div>
      ) : displayOrders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-slate-900/40 rounded-2xl border border-dashed border-slate-800 text-slate-400">
          <Fastfood className="text-5xl text-slate-600 mb-3" />
          <h3 className="text-base font-bold text-slate-300">No Orders in this view</h3>
          <p className="text-xs text-slate-500 mt-1">New POS orders with tokens will automatically appear here live.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 3xl:grid-cols-6 gap-3 sm:gap-4">
          {displayOrders.map((order: any) => {
            const status = getOrderStatus(order);
            const isCompleted = status === "delivered";
            const urgencyClass = getUrgencyClass(order.createdAt, status);

            // Completion time calculation (stops timer when delivered)
            const completedAt = order.kotDeliveredAt || order.updatedAt;
            const completionDuration = formatElapsed(order.createdAt, completedAt, isCompleted);

            // User / Salesman / Cashier name
            const cashierName =
              order.salesManId?.fullName ||
              order.salesManId?.name ||
              order.createdBy?.fullName ||
              order.createdBy?.name ||
              order.salesManId?.username ||
              order.createdBy?.username ||
              "Counter";

            // Customer name
            const customerName =
              order.customerId?.companyName ||
              `${order.customerId?.firstName || ""} ${order.customerId?.lastName || ""}`.trim() ||
              "Walk-in Customer";

            const isThisOrderLoading = loadingOrderId === order._id;

            return (
              <div
                key={order._id}
                className={`flex flex-col bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-lg transition-all hover:border-slate-700 ${
                  isCompleted ? "opacity-60" : ""
                }`}
              >
                {/* Card Top: Token Banner */}
                <div className="flex items-center justify-between p-3 bg-slate-850 border-b border-slate-800/80">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center justify-center bg-indigo-600 text-white font-black text-base sm:text-lg px-2.5 py-0.5 rounded-xl shadow">
                      #{order.tokenNumber || "—"}
                    </div>
                    <div>
                      <div className="text-[11px] sm:text-xs font-bold text-white uppercase tracking-wide">
                        {order.orderType?.replace("_", " ") || "Walk-In"}
                      </div>
                      {order.tableNumber && (
                        <div className="text-[10px] font-semibold text-indigo-300">
                          Table: {order.tableNumber}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Elapsed Timer / Completed Duration */}
                  {isCompleted ? (
                    <div
                      className="flex items-center gap-1 px-2 py-1 rounded-lg border text-[10px] sm:text-[11px] font-bold bg-emerald-950/80 text-emerald-300 border-emerald-700/80"
                      title={`Completed at ${completedAt ? new Date(completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Delivered'}`}
                    >
                      <CheckCircle style={{ fontSize: 13 }} className="text-emerald-400" />
                      <span>Done in {completionDuration}</span>
                    </div>
                  ) : (
                    <div
                      className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[10px] sm:text-[11px] font-bold ${urgencyClass}`}
                      title="Time since order was placed"
                    >
                      <AccessTime style={{ fontSize: 13 }} />
                      <span>{formatElapsed(order.createdAt)}</span>
                    </div>
                  )}
                </div>

                {/* Sub-header info: Customer & User/Cashier Name */}
                <div className="flex flex-col gap-1 px-3 py-2 bg-slate-850/80 border-b border-slate-800/60 text-[11px]">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-400">#{order.orderNo}</span>
                    <span className="flex items-center gap-1 font-semibold text-slate-200">
                      <Person style={{ fontSize: 13 }} className="text-indigo-400" />
                      <span className="truncate max-w-[120px] sm:max-w-[140px]" title={customerName}>
                        {customerName}
                      </span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 pt-0.5 border-t border-slate-800/40">
                    <span className="flex items-center gap-1 text-slate-400">
                      <BadgeOutlined style={{ fontSize: 12 }} className="text-slate-500" />
                      <span>Cashier:</span>
                      <span className="text-slate-200 font-semibold">{cashierName}</span>
                    </span>
                    {order.customerId?.phoneNo?.phoneNo && (
                      <span className="text-slate-400">Ph: {order.customerId.phoneNo.phoneNo}</span>
                    )}
                  </div>
                </div>

                {/* Items List */}
                <div className="flex-1 p-2.5 sm:p-3 space-y-1.5 sm:space-y-2 overflow-y-auto max-h-60 sm:max-h-64">
                  {order.items?.map((item: any, idx: number) => {
                    const optKey = `${order._id}-${idx}`;
                    const isItemReady =
                      optimisticItems[optKey] !== undefined
                        ? optimisticItems[optKey]
                        : !!item.isPrepared;

                    return (
                      <div
                        key={idx}
                        onClick={() => handleToggleItem(order._id, idx, isItemReady)}
                        className={`flex items-start justify-between p-2 rounded-xl cursor-pointer select-none transition-all border ${
                          isItemReady
                            ? "bg-slate-900/90 border-slate-800 text-slate-500 line-through"
                            : "bg-slate-800/60 border-slate-750 text-slate-200 hover:bg-slate-800 active:scale-[0.99]"
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          <input
                            type="checkbox"
                            checked={!!isItemReady}
                            onChange={() => {}} // Handled by parent onClick for 0ms response
                            className="mt-0.5 h-4 w-4 rounded accent-indigo-500 cursor-pointer"
                          />
                          <div>
                            <span className="font-semibold text-xs sm:text-sm leading-tight block">
                              {item.productId?.name || "Item"}
                            </span>
                            {item.productId?.variant && (
                              <span className="text-[10px] text-slate-400 block">
                                {item.productId.variant}
                              </span>
                            )}
                            {item.notes && (
                              <span className="text-[10px] font-medium text-amber-400 block mt-0.5">
                                Note: {item.notes}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="font-black text-sm sm:text-base px-2 py-0.5 bg-slate-950/70 rounded-lg text-slate-100 ml-2 whitespace-nowrap">
                          {item.qty}
                        </div>
                      </div>
                    );
                  })}

                  {/* Order special instructions */}
                  {order.cookingNotes && (
                    <div className="mt-2 p-2 rounded-xl bg-amber-950/40 border border-amber-800/40 text-[11px] text-amber-300">
                      <span className="font-bold block">Chef Instructions:</span>
                      {order.cookingNotes}
                    </div>
                  )}
                </div>

                {/* Footer Actions */}
                <div className="p-2.5 sm:p-3 bg-slate-850 border-t border-slate-800/80 flex items-center gap-1.5 sm:gap-2">
                  {/* Print KOT */}
                  <button
                    onClick={() => triggerPrint(order)}
                    title="Print KOT Slip"
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 border border-slate-700/60 transition-all active:scale-95 shrink-0"
                  >
                    <Print fontSize="small" />
                  </button>

                  {/* Main Status Advance Button */}
                  {status === "pending" && (
                    <button
                      onClick={() => handleAdvanceStatus(order, "preparing")}
                      disabled={isThisOrderLoading}
                      className="flex-1 py-2 px-2 sm:px-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow transition-all active:scale-95 disabled:opacity-50 whitespace-nowrap"
                    >
                      {isThisOrderLoading && loadingAction === "preparing" ? (
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <LocalDining fontSize="small" />
                      )}
                      <span>Start Prep</span>
                    </button>
                  )}

                  {status === "preparing" && (
                    <button
                      onClick={() => handleAdvanceStatus(order, "ready")}
                      disabled={isThisOrderLoading}
                      className="flex-1 py-2 px-2 sm:px-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow transition-all active:scale-95 disabled:opacity-50 whitespace-nowrap"
                    >
                      {isThisOrderLoading && loadingAction === "ready" ? (
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <CheckCircle fontSize="small" />
                      )}
                      <span>Mark Ready</span>
                    </button>
                  )}

                  {status === "ready" && (
                    <button
                      onClick={() => handleAdvanceStatus(order, "delivered")}
                      disabled={isThisOrderLoading}
                      className="flex-1 py-2 px-2 sm:px-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow transition-all active:scale-95 disabled:opacity-50 whitespace-nowrap"
                    >
                      {isThisOrderLoading && loadingAction === "delivered" ? (
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <DoneAll fontSize="small" />
                      )}
                      <span>Complete</span>
                    </button>
                  )}

                  {/* Direct Complete Button (Available on all active statuses: Pending & Preparing) */}
                  {status !== "delivered" && status !== "ready" && (
                    <button
                      onClick={() => handleDirectComplete(order._id)}
                      disabled={isThisOrderLoading}
                      title="Quick Direct Complete: skip directly to delivered"
                      className="py-2 px-2 sm:px-2.5 rounded-xl bg-slate-800 hover:bg-emerald-700/80 border border-slate-700 hover:border-emerald-600 text-emerald-400 hover:text-white font-bold text-xs flex items-center gap-1 shadow-xs transition-all active:scale-95 disabled:opacity-50 shrink-0"
                    >
                      {isThisOrderLoading && loadingAction === "direct_complete" ? (
                        <div className="w-3.5 h-3.5 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <FlashOn fontSize="small" />
                      )}
                      <span>Direct</span>
                    </button>
                  )}

                  {status === "delivered" && (
                    <div className="flex-1 text-center py-1.5 text-xs text-emerald-400 font-bold bg-emerald-950/40 rounded-xl border border-emerald-800/50">
                      ✓ Delivered in {completionDuration}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default KitchenDisplay;
