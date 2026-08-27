import React, { useState } from "react";
import { useOrders, useUpdateOrderStatus } from "../api/hooks";
import { Search, Filter, Eye, Download, Check, X, Phone, User, MapPin, ClipboardList, RefreshCw } from "lucide-react";
export default function OrdersView({
  restaurantId
}) {
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const {
    data: ordersData,
    isLoading,
    refetch
  } = useOrders({
    restaurantId,
    status: status || undefined,
    search: search || undefined,
    page
  });
  const updateStatusMutation = useUpdateOrderStatus();
  const handleStatusChange = (orderId, newStatus) => {
    updateStatusMutation.mutate({
      id: orderId,
      status: newStatus
    }, {
      onSuccess: () => {
        if (selectedOrder && selectedOrder.id === orderId) {
          setSelectedOrder(prev => ({
            ...prev,
            status: newStatus
          }));
        }
      }
    });
  };
  const handleExportCSV = () => {
    // Generate simple local CSV of current loaded orders to make it robust and client-side instantly exportable
    if (!ordersData?.items || ordersData.items.length === 0) return;
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Order Number,Customer Name,Customer Email,Status,Payment Method,Payment Status,Subtotal,Discount,Tax,Total,Date\n";
    ordersData.items.forEach(o => {
  const row = [o.orderNumber, o.customerName, o.customerPhone, o.status, o.totalAmount, o.discountAmount, o.createdAt].map(v => `"${v}"`).join(",");
      csvContent += row + "\n";
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `orders_restaurant_${restaurantId}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  const formatINR = value => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(value);
  };
  return <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Orders Management</h1>
          <p className="text-xs text-neutral-400">Accept, dispatch, cancel and trace active and completed orders.</p>
        </div>
        <div className="flex items-center space-x-2">
          <button onClick={() => refetch()} className="p-3 bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white rounded-xl transition-colors hover:border-neutral-700" title="Refresh order logs">
            <RefreshCw className="w-4 h-4" />
          </button>
          <button onClick={handleExportCSV} className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-4 py-3 rounded-xl shadow-lg shadow-emerald-950/40 transition-all">
            <Download className="w-4 h-4" />
            <span>Export to CSV</span>
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-neutral-900 border border-neutral-800 p-4 rounded-2xl">
        {/* Search */}
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-neutral-500">
            <Search className="w-4 h-4" />
          </span>
          <input type="text" placeholder="Search Order ID, Customer, Phone..." value={search} onChange={e => {
          setSearch(e.target.value);
          setPage(1);
        }} className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-neutral-200 placeholder-neutral-600 focus:outline-none focus:border-emerald-500 transition-colors" />
        </div>

        {/* Status Dropdown */}
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-neutral-500">
            <Filter className="w-4 h-4" />
          </span>
          <select value={status} onChange={e => {
          setStatus(e.target.value);
          setPage(1);
        }} className="w-full appearance-none bg-neutral-950 border border-neutral-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-neutral-200 focus:outline-none focus:border-emerald-500 transition-colors cursor-pointer">
            <option value="">All Orders (Any Stage)</option>
            <option value="PENDING">Pending Approval</option>
            <option value="ACCEPTED">Accepted / Readying</option>
            <option value="PROCESSING">Preparing Meal</option>
            <option value="OUT_FOR_DELIVERY">Out For Delivery</option>
            <option value="COMPLETED">Completed / Delivered</option>
            <option value="CANCELLED">Cancelled / Refunded</option>
            <option value="REJECTED">Rejected by Kitchen</option>
          </select>
        </div>

        {/* Page / Info summary */}
        <div className="flex items-center justify-end px-2 text-xs text-neutral-500">
          Showing current loaded database query.
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden">
        {isLoading ? <div className="flex items-center justify-center p-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
          </div> : ordersData?.items && ordersData.items.length > 0 ? <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-neutral-800 text-neutral-400 font-semibold bg-neutral-950/40">
                  <th className="p-4">ORDER NUMBER</th>
                  <th className="p-4">CUSTOMER</th>
                  <th className="p-4">DATE & TIME</th>
                  <th className="p-4">TOTAL PRICE</th>
                  <th className="p-4">PAYMENT</th>
                  <th className="p-4">STATUS</th>
                  <th className="p-4 text-center">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/60">
                {ordersData.items.map((order, idx) => <tr key={idx} className="hover:bg-neutral-800/20 transition-colors">
                    <td className="p-4 font-bold text-white font-mono">{order.orderNumber}</td>
                    <td className="p-4">
                      <div>
                        <p className="font-semibold text-neutral-200">{order.customerName}</p>
                        <p className="text-[10px] text-neutral-500">{order.customerPhone}</p>
                      </div>
                    </td>
                    <td className="p-4 text-neutral-400">
                      {new Date(order.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit"
                })}
                    </td>
                    <td className="p-4 font-bold text-white">{formatINR(order.totalAmount)}</td>
                    
                  <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${order.status === "delivered" ? "bg-emerald-950 text-emerald-400 border border-emerald-900/40" : order.status === "pending" ? "bg-amber-950 text-amber-400 border border-amber-900/40 animate-pulse" : order.status === "cancelled" ? "bg-red-950 text-red-400 border border-red-900/40" : "bg-blue-950 text-blue-400 border border-blue-900/40"}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-center space-x-2">
                        <button onClick={() => setSelectedOrder(order)} className="p-1.5 bg-neutral-950 border border-neutral-800 hover:border-neutral-700 text-neutral-300 rounded-lg hover:text-white transition-colors" title="View order summary">
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        
                        {/* Quick action controls based on stage */}
                        {order.status === "pending" && <>
                            <button onClick={() => handleStatusChange(order.id, "preparing")} className="p-1.5 bg-emerald-950 border border-emerald-900/30 text-emerald-400 hover:bg-emerald-900/40 rounded-lg transition-colors" title="Accept Order">
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => handleStatusChange(order.id, "cancelled")} className="p-1.5 bg-red-950 border border-red-900/30 text-red-400 hover:bg-red-900/40 rounded-lg transition-colors" title="Reject Order">
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </>}

                        {order.status === "preparing" && <button onClick={() => handleStatusChange(order.id, "out_for_delivery")} className="text-[10px] font-bold px-2 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors">
                            Dispatch
                          </button>}

                        {order.status === "out_for_delivery" && <button onClick={() => handleStatusChange(order.id, "delivered")} className="text-[10px] font-bold px-2 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors">
                            Complete
                          </button>}
                      </div>
                    </td>
                  </tr>)}
              </tbody>
            </table>
          </div> : <div className="p-12 text-center text-neutral-500 text-xs">
            No orders yet — new orders placed by customers will show up here automatically.
          </div>}
      </div>

      {/* Order Details Modal */}
      {selectedOrder && <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl text-xs text-neutral-200">
            {/* Header */}
            <div className="bg-neutral-950 p-4 border-b border-neutral-800 flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <ClipboardList className="w-4 h-4 text-emerald-500" />
                <span className="font-bold text-white text-sm">Order ID: {selectedOrder.orderNumber}</span>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="text-neutral-500 hover:text-white font-bold">
                <X className="w-4 h-4" />
              </button>
            </div>

           <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
              {/* Customer and Delivery info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-neutral-950 p-4 rounded-xl border border-neutral-800/60">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2 text-neutral-400 font-semibold uppercase tracking-wider text-[10px]">
                    <User className="w-3 h-3" />
                    <span>Customer Details</span>
                  </div>
                  <p className="font-bold text-white">{selectedOrder.customerName}</p>
                  <p className="text-neutral-400 flex items-center space-x-1">
                    <Phone className="w-3 h-3 text-neutral-500" />
                    <span>{selectedOrder.customerPhone}</span>
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center space-x-2 text-neutral-400 font-semibold uppercase tracking-wider text-[10px]">
                    <MapPin className="w-3 h-3" />
                    <span>Delivery Address</span>
                  </div>
                  {selectedOrder.deliveryAddress ? <p className="text-neutral-300 leading-relaxed">
                      {selectedOrder.deliveryAddress.addressLine1}, <br />
                      {selectedOrder.deliveryAddress.addressLine2 && `${selectedOrder.deliveryAddress.addressLine2}, `}
                      {selectedOrder.deliveryAddress.city}, {selectedOrder.deliveryAddress.state} - {selectedOrder.deliveryAddress.postalCode}
                    </p> : <p className="text-neutral-500">Address detail unavailable.</p>}
                </div>
              </div>

              {/* Order Notes */}
              {selectedOrder.notes && <div className="p-3 bg-amber-500/5 border border-amber-500/20 rounded-xl text-amber-300">
                  <p className="font-bold uppercase text-[9px] mb-1">Rider / Kitchen Note:</p>
                  <p className="italic font-medium">"{selectedOrder.notes}"</p>
                </div>}

              {/* Items Breakdown */}
              <div className="space-y-3">
                <h4 className="font-bold text-white uppercase tracking-wider text-[10px] text-neutral-400">Items Ordered</h4>
                <div className="space-y-2">
                  {selectedOrder.items && selectedOrder.items.map((item, idx) => <div key={idx} className="flex justify-between items-center p-3 bg-neutral-950 rounded-xl border border-neutral-800/50">
                      <div>
                        <p className="font-bold text-white">{item.menuItem?.name || "Dish Item"}</p>
                        <p className="text-[10px] text-neutral-500">
                          {formatINR(item.menuItem?.price)} × {item.quantity} units
                        </p>
                      </div>
                      <span className="font-semibold text-white">{formatINR((item.menuItem?.price || 0) * item.quantity)}</span>
                    </div>)}
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="border-t border-neutral-800 pt-4 space-y-2">
                {selectedOrder.discountAmount > 0 && <div className="flex justify-between text-emerald-400">
                    <span>Discount Applied</span>
                    <span>-{formatINR(selectedOrder.discountAmount)}</span>
                  </div>}
                <div className="flex justify-between text-white font-bold text-sm border-t border-neutral-800 pt-2">
                  <span>Grand Total</span>
                  <span>{formatINR(selectedOrder.totalAmount)}</span>
                </div>
              </div>

              {/* Status Update Dropdown in modal */}
              <div className="border-t border-neutral-800 pt-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <p className="font-bold uppercase text-[9px] text-neutral-400 mb-1">Update Status</p>
                  <span className="text-neutral-500">Change progress level of this kitchen run.</span>
                </div>
                <select value={selectedOrder.status} onChange={e => handleStatusChange(selectedOrder.id, e.target.value)} className="bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-500 cursor-pointer text-white font-semibold">
                  <option value="pending">PENDING</option>
                  <option value="preparing">PREPARING</option>
                  <option value="out_for_delivery">OUT FOR DELIVERY</option>
                  <option value="delivered">DELIVERED</option>
                  <option value="cancelled">CANCELLED</option>
                </select>
              </div>
            </div>
          </div>
        </div>}
    </div>;
}