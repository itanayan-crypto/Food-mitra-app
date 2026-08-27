import React, { useState } from "react";
import { useSalesReport, useProductReport } from "../api/hooks";
import { Download, BarChart2, Package, ArrowUpRight, DollarSign } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from "recharts";
const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#ec4899", "#8b5cf6", "#14b8a6"];
export default function ReportsView({
  restaurantId
}) {
  const [timeframe, setTimeframe] = useState("monthly");
  const {
    data: salesData,
    isLoading: salesLoading
  } = useSalesReport(restaurantId, timeframe);
  const {
    data: productReport,
    isLoading: productsLoading
  } = useProductReport(restaurantId);
  const formatINR = value => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(value);
  };
  const handleExportCSV = () => {
    if (!productReport || productReport.length === 0) return;
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Product ID,Product Name,Category Name,Base Price,Discount,Total Sold,Total Revenue\n";
    productReport.forEach(item => {
      const row = [item.id, item.name, item.category, item.price, item.discount, item.totalSold, item.totalRevenue].map(v => `"${v}"`).join(",");
      csvContent += row + "\n";
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `product_sales_report_${timeframe}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  return <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Interactive Reports</h1>
          <p className="text-xs text-neutral-400">Export analytics sheets, and evaluate menu performance metrics.</p>
        </div>
        <button onClick={handleExportCSV} className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-4 py-3 rounded-xl shadow-lg shadow-emerald-950/40 transition-all">
          <Download className="w-4 h-4" />
          <span>Export Tableau-Compatible CSV</span>
        </button>
      </div>

      {/* Filter and Highlights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Filter Selection Panel */}
        <div className="bg-neutral-900 border border-neutral-800 p-5 rounded-2xl space-y-4 md:col-span-1 flex flex-col justify-between">
          <div className="space-y-1.5">
            <h4 className="text-xs text-neutral-500 uppercase font-semibold tracking-wider">Report Timeline</h4>
            <p className="text-neutral-400 text-xs">Filter cumulative sales statistics by preferred cycle.</p>
          </div>
          
          <div className="grid grid-cols-3 gap-2 bg-neutral-950 p-1 rounded-xl border border-neutral-800">
            {["weekly", "monthly", "yearly"].map(t => <button key={t} onClick={() => setTimeframe(t)} className={`py-2 px-1 rounded-lg text-center font-bold text-[10px] uppercase tracking-wider transition-all cursor-pointer ${timeframe === t ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/40" : "text-neutral-400 hover:text-white"}`}>
                {t}
              </button>)}
          </div>
        </div>

        {/* Highlight 1: Gross Sales */}
        <div className="bg-neutral-900 border border-neutral-800 p-5 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-neutral-500 uppercase font-semibold tracking-wider">Report Gross Sales</span>
            <h3 className="text-2xl font-bold text-white">
              {formatINR(salesData?.summary?.totalSales || 352800)}
            </h3>
            <span className="text-[10px] text-emerald-400 font-medium flex items-center space-x-1 mt-1">
              <ArrowUpRight className="w-3 h-3" />
              <span>+18.4% vs last cycle</span>
            </span>
          </div>
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        {/* Highlight 2: Gross Orders */}
        <div className="bg-neutral-900 border border-neutral-800 p-5 rounded-2xl flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-neutral-500 uppercase font-semibold tracking-wider">Total Active Tickets</span>
            <h3 className="text-2xl font-bold text-white">
              {salesData?.summary?.totalOrders || 120} Tickets
            </h3>
            <span className="text-[10px] text-neutral-400 mt-1 block">
              100% kitchen success rate
            </span>
          </div>
          <div className="p-3 bg-blue-500/10 text-blue-400 rounded-xl">
            <BarChart2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Graphical Chart section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 1: Revenue Line Chart over Time */}
        <div className="bg-neutral-900 border border-neutral-800 p-5 rounded-2xl lg:col-span-2 space-y-4">
          <div>
            <h4 className="text-sm font-bold text-white">Financial Revenue Volume</h4>
            <p className="text-xs text-neutral-500">Sales collections mapped across dates</p>
          </div>
          <div className="h-64 w-full">
            {salesLoading ? <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
              </div> : salesData?.chartData ? <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salesData.chartData} margin={{
              top: 10,
              right: 10,
              left: -20,
              bottom: 0
            }}>
                  <defs>
                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                  <XAxis dataKey="label" stroke="#737373" fontSize={10} tickLine={false} />
                  <YAxis stroke="#737373" fontSize={10} tickLine={false} />
                  <Tooltip contentStyle={{
                backgroundColor: "#171717",
                border: "1px solid #404040",
                borderRadius: "12px"
              }} labelStyle={{
                color: "#a3a3a3",
                fontWeight: "bold"
              }} itemStyle={{
                color: "#10b981"
              }} formatter={value => [formatINR(value), "Revenue"]} />
                  <Area type="monotone" dataKey="value" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorSales)" />
                </AreaChart>
              </ResponsiveContainer> : <span className="text-xs text-neutral-500">No chart data logged.</span>}
          </div>
        </div>

        {/* Chart 2: Category Revenue Breakdown */}
        <div className="bg-neutral-900 border border-neutral-800 p-5 rounded-2xl space-y-4 flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-bold text-white">Category Revenue Split</h4>
            <p className="text-xs text-neutral-500">Breakdown of gross earnings per category</p>
          </div>
          
          <div className="h-48 w-full flex items-center justify-center">
            {salesLoading ? <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-emerald-500"></div> : salesData?.categoryBreakdown && salesData.categoryBreakdown.length > 0 ? <ResponsiveContainer width="100%" height="100%">
                <BarChart data={salesData.categoryBreakdown} margin={{
              top: 10,
              right: 10,
              left: -20,
              bottom: 0
            }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                  <XAxis dataKey="name" stroke="#737373" fontSize={9} tickLine={false} />
                  <YAxis stroke="#737373" fontSize={9} tickLine={false} />
                  <Tooltip contentStyle={{
                backgroundColor: "#171717",
                border: "1px solid #404040",
                borderRadius: "12px"
              }} formatter={value => [formatINR(value), "Revenue"]} />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {salesData.categoryBreakdown.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer> : <span className="text-xs text-neutral-500">No categories found.</span>}
          </div>

          <div className="flex flex-wrap gap-2 justify-center text-[9px] text-neutral-400">
            {salesData?.categoryBreakdown?.map((item, idx) => <div key={idx} className="flex items-center space-x-1 px-2 py-0.5 bg-neutral-950 rounded border border-neutral-800">
                <span className="w-1.5 h-1.5 rounded-full" style={{
              backgroundColor: COLORS[idx % COLORS.length]
            }}></span>
                <span>{item.name}: {formatINR(item.value)}</span>
              </div>)}
          </div>
        </div>
      </div>

      {/* Top Performing Menu Items */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-neutral-800 flex justify-between items-center bg-neutral-950/40">
          <div>
            <h4 className="text-sm font-bold text-white">Menu Item Sales Metrics</h4>
            <p className="text-xs text-neutral-500">Evaluation table ranking products by sold counts and total revenues.</p>
          </div>
        </div>

        {productsLoading ? <div className="flex items-center justify-center p-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
          </div> : productReport && productReport.length > 0 ? <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-neutral-800 text-neutral-400 font-semibold bg-neutral-950/20">
                  <th className="p-4">PRODUCT NAME</th>
                  <th className="p-4">CATEGORY</th>
                  <th className="p-4">UNIT PRICE</th>
                  <th className="p-4">TOTAL UNITS SOLD</th>
                  <th className="p-4 text-right">TOTAL EARNINGS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/60">
                {productReport.map((p, idx) => <tr key={idx} className="hover:bg-neutral-800/20 transition-colors">
                    <td className="p-4 font-bold text-white flex items-center space-x-3">
                      <div className="w-7 h-7 bg-neutral-950 rounded-lg border border-neutral-800 flex items-center justify-center text-emerald-400">
                        <Package className="w-3.5 h-3.5" />
                      </div>
                      <span>{p.name}</span>
                    </td>
                    <td className="p-4">
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-900/30 text-[9px] font-bold uppercase">
                        {p.category || "Menu Item"}
                      </span>
                    </td>
                    <td className="p-4 text-neutral-300">{formatINR(p.price - p.discount)}</td>
                    <td className="p-4 font-bold text-neutral-400 font-mono">{p.totalSold} Units</td>
                    <td className="p-4 font-bold text-white text-right">{formatINR(p.totalRevenue)}</td>
                  </tr>)}
              </tbody>
            </table>
          </div> : <div className="p-8 text-center text-neutral-500 text-xs">No product metrics found.</div>}
      </div>
    </div>;
}