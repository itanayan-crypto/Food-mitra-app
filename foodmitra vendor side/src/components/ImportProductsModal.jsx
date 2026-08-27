import React, { useState, useRef } from "react";
import * as XLSX from "xlsx";
import toast from "react-hot-toast";
import { Upload, X, FileSpreadsheet, Download, AlertTriangle, CheckCircle2, RefreshCw } from "lucide-react";
import { useBulkImportProducts } from "../api/hooks";

// Column names we look for in the uploaded file, case-insensitive, with a
// couple of common aliases so a real-world vendor spreadsheet ("Item Name"
// instead of "name") still works without them having to rename headers.
const COLUMN_ALIASES = {
  name: ["name", "item name", "product name", "item"],
  category: ["category", "category name"],
  price: ["price", "mrp"],
  discount: ["discount"],
  stock: ["stock", "quantity", "qty"],
  description: ["description", "desc"],
  image: ["image", "image url", "photo"],
  calories: ["calories", "kcal"],
  isVeg: ["isveg", "veg", "veg/non-veg", "type"],
};

function normalizeRow(rawRow) {
  const lowerKeyMap = {};
  Object.keys(rawRow).forEach((k) => {
    lowerKeyMap[k.trim().toLowerCase()] = rawRow[k];
  });

  const row = {};
  for (const [field, aliases] of Object.entries(COLUMN_ALIASES)) {
    for (const alias of aliases) {
      if (lowerKeyMap[alias] !== undefined && lowerKeyMap[alias] !== "") {
        row[field] = lowerKeyMap[alias];
        break;
      }
    }
  }
  return row;
}

function validateRow(row) {
  const errors = [];
  if (!row.name || !String(row.name).trim()) errors.push("Missing name");
  const price = Number(row.price);
  if (!row.price || !Number.isFinite(price) || price <= 0) errors.push("Invalid price");
  return errors;
}

const TEMPLATE_CSV = `name,category,price,discount,stock,description,image,calories,isVeg
Paneer Butter Masala,Main Course,220,0,50,Rich and creamy paneer curry,,350,true
Chicken Biryani,Main Course,280,10,30,Fragrant basmati rice with chicken,,600,false
`;

export default function ImportProductsModal({ isOpen, onClose, restaurantId }) {
  const [rows, setRows] = useState([]); // normalized + validated rows
  const [fileName, setFileName] = useState("");
  const [isParsing, setIsParsing] = useState(false);
  const [result, setResult] = useState(null); // { created, failed, errors }
  const fileInputRef = useRef(null);
  const bulkImport = useBulkImportProducts();

  if (!isOpen) return null;

  const reset = () => {
    setRows([]);
    setFileName("");
    setResult(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsParsing(true);
    setResult(null);
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const workbook = XLSX.read(evt.target.result, { type: "binary" });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rawRows = XLSX.utils.sheet_to_json(sheet, { defval: "" });

        if (rawRows.length === 0) {
          toast.error("That file doesn't have any rows in it.");
          setIsParsing(false);
          return;
        }
        if (rawRows.length > 500) {
          toast.error("Import is limited to 500 rows at a time — please split the file.");
          setIsParsing(false);
          return;
        }

        const normalized = rawRows.map((r) => {
          const row = normalizeRow(r);
          return { ...row, __errors: validateRow(row) };
        });

        setRows(normalized);
      } catch (err) {
        console.error(err);
        toast.error("Couldn't read that file — make sure it's a valid .csv or .xlsx export.");
      } finally {
        setIsParsing(false);
      }
    };
    reader.onerror = () => {
      toast.error("Couldn't read that file.");
      setIsParsing(false);
    };
    reader.readAsBinaryString(file);
  };

  const validRows = rows.filter((r) => r.__errors.length === 0);
  const invalidCount = rows.length - validRows.length;

  const handleImport = async () => {
    if (validRows.length === 0) return;
    try {
      const payload = validRows.map(({ __errors, ...row }) => row);
      const res = await bulkImport.mutateAsync({ restaurantId, products: payload });
      setResult(res.data);
      if (res.data.created > 0) {
        toast.success(`${res.data.created} item${res.data.created === 1 ? "" : "s"} added to your menu.`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Import failed. Please try again.");
    }
  };

  const downloadTemplate = () => {
    const blob = new Blob([TEMPLATE_CSV], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "foodmitra-menu-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
      <div className="w-full max-w-2xl max-h-[85vh] flex flex-col bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-800">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-emerald-500" />
            <h2 className="text-white font-bold">Import Menu Items</h2>
          </div>
          <button onClick={handleClose} className="p-1.5 rounded-lg hover:bg-neutral-800 text-neutral-400">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {!result && (
            <>
              <p className="text-xs text-neutral-400">
                Upload a CSV or Excel file with your menu items. Required columns: <b>name</b>, <b>price</b>.
                Optional: category, discount, stock, description, image, calories, isVeg.
              </p>

              <button
                onClick={downloadTemplate}
                className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download a sample template</span>
              </button>

              <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-neutral-700 hover:border-emerald-600 rounded-xl py-8 cursor-pointer transition-colors">
                <Upload className="w-6 h-6 text-neutral-500" />
                <span className="text-xs text-neutral-400">
                  {fileName || "Click to choose a .csv or .xlsx file"}
                </span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              {isParsing && (
                <div className="flex items-center gap-2 text-xs text-neutral-400">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Reading file...</span>
                </div>
              )}

              {rows.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-3 text-xs">
                    <span className="text-emerald-400 font-semibold">{validRows.length} ready to import</span>
                    {invalidCount > 0 && (
                      <span className="text-rose-400 font-semibold">{invalidCount} will be skipped</span>
                    )}
                  </div>
                  <div className="max-h-64 overflow-y-auto border border-neutral-800 rounded-xl">
                    <table className="w-full text-xs">
                      <thead className="bg-neutral-950 text-neutral-500 sticky top-0">
                        <tr>
                          <th className="text-left px-3 py-2">Name</th>
                          <th className="text-left px-3 py-2">Category</th>
                          <th className="text-left px-3 py-2">Price</th>
                          <th className="text-left px-3 py-2">Stock</th>
                          <th className="text-left px-3 py-2">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((r, idx) => (
                          <tr key={idx} className="border-t border-neutral-800/60">
                            <td className="px-3 py-2 text-neutral-200">{r.name || "—"}</td>
                            <td className="px-3 py-2 text-neutral-400">{r.category || "Uncategorized"}</td>
                            <td className="px-3 py-2 text-neutral-400">{r.price || "—"}</td>
                            <td className="px-3 py-2 text-neutral-400">{r.stock || 0}</td>
                            <td className="px-3 py-2">
                              {r.__errors.length === 0 ? (
                                <span className="flex items-center gap-1 text-emerald-400">
                                  <CheckCircle2 className="w-3.5 h-3.5" /> OK
                                </span>
                              ) : (
                                <span className="flex items-center gap-1 text-rose-400" title={r.__errors.join(", ")}>
                                  <AlertTriangle className="w-3.5 h-3.5" /> {r.__errors.join(", ")}
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}

          {result && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-emerald-400 font-bold">
                <CheckCircle2 className="w-5 h-5" />
                <span>{result.created} item{result.created === 1 ? "" : "s"} imported</span>
              </div>
              {result.failed > 0 && (
                <div className="space-y-1.5">
                  <p className="text-rose-400 text-xs font-bold">{result.failed} row{result.failed === 1 ? "" : "s"} failed:</p>
                  <div className="max-h-48 overflow-y-auto space-y-1">
                    {result.errors.map((e, idx) => (
                      <p key={idx} className="text-xs text-neutral-400">
                        Row {e.row} ({e.name}): <span className="text-rose-400">{e.message}</span>
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 px-6 py-4 border-t border-neutral-800">
          <button
            onClick={handleClose}
            className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-semibold rounded-xl"
          >
            {result ? "Close" : "Cancel"}
          </button>
          {!result && (
            <button
              onClick={handleImport}
              disabled={validRows.length === 0 || bulkImport.isPending}
              className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-semibold rounded-xl"
            >
              {bulkImport.isPending && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
              <span>Import {validRows.length > 0 ? `${validRows.length} Item${validRows.length === 1 ? "" : "s"}` : ""}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
