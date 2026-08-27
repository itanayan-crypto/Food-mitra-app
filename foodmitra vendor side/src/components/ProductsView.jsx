import React, { useState } from "react";
import { useProducts, useCategories, useAddProduct, useEditProduct, useDeleteProduct } from "../api/hooks";
import { Plus, Search, Edit2, Trash2, Filter, X, Package, Upload } from "lucide-react";
import ImportProductsModal from "./ImportProductsModal";
export default function ProductsView({
  restaurantId
}) {
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Form Fields State
  const [formName, setFormName] = useState("");
  const [formCategory, setFormCategory] = useState("");
  const [formPrice, setFormPrice] = useState(0);
  const [formDiscount, setFormDiscount] = useState(0);
  const [formStock, setFormStock] = useState(100);
  const [formSku, setFormSku] = useState("");
  const [formImage, setFormImage] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formStatus, setFormStatus] = useState("ACTIVE");
  const {
    data: productsData,
    isLoading
  } = useProducts({
    restaurantId,
    categoryId: categoryId || undefined,
    status: status || undefined,
    search: search || undefined,
    page
  });
  const {
    data: categories
  } = useCategories(restaurantId);
  const addMutation = useAddProduct();
  const editMutation = useEditProduct();
  const deleteMutation = useDeleteProduct();
  const handleOpenAddModal = () => {
    setFormName("");
    setFormCategory(categories && categories.length > 0 ? categories[0].id : "");
    setFormPrice(150);
    setFormDiscount(0);
    setFormStock(50);
    setFormSku(`SKU-DEL-${Math.floor(1000 + Math.random() * 9000)}`);
    setFormImage("");
    setFormDesc("");
    setFormStatus("ACTIVE");
    setIsAddModalOpen(true);
  };
  const handleOpenEditModal = product => {
    setSelectedProduct(product);
    setFormName(product.name);
    setFormCategory(product.categoryId);
    setFormPrice(product.price);
    setFormDiscount(product.discount);
    setFormStock(product.stock);
    setFormSku(product.sku);
    setFormImage(product.image || "");
    setFormDesc(product.description || "");
    setFormStatus(product.status);
    setIsEditModalOpen(true);
  };
  const handleAddSubmit = e => {
    e.preventDefault();
    addMutation.mutate({
      restaurantId,
      categoryId: formCategory,
      name: formName,
      description: formDesc,
      price: Number(formPrice),
      discount: Number(formDiscount),
      stock: Number(formStock),
      sku: formSku,
      image: formImage,
      status: formStatus
    }, {
      onSuccess: () => {
        setIsAddModalOpen(false);
      }
    });
  };
  const handleEditSubmit = e => {
    e.preventDefault();
    editMutation.mutate({
      id: selectedProduct.id,
      data: {
        categoryId: formCategory,
        name: formName,
        description: formDesc,
        price: Number(formPrice),
        discount: Number(formDiscount),
        stock: Number(formStock),
        sku: formSku,
        image: formImage,
        status: formStatus
      }
    }, {
      onSuccess: () => {
        setIsEditModalOpen(false);
      }
    });
  };
  const handleDelete = productId => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      deleteMutation.mutate(productId);
    }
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
          <h1 className="text-2xl font-bold text-white tracking-tight">Food Menu Catalogs</h1>
          <p className="text-xs text-neutral-400">Configure your tiffin dishes, custom items, pricing and active warehouse stock.</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setIsImportModalOpen(true)} className="flex items-center space-x-2 bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-white text-xs font-semibold px-4 py-3 rounded-xl transition-all">
            <Upload className="w-4 h-4" />
            <span>Import</span>
          </button>
          <button onClick={handleOpenAddModal} className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-4 py-3 rounded-xl shadow-lg shadow-emerald-950/40 transition-all">
            <Plus className="w-4 h-4" />
            <span>Add Menu Item</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-neutral-900 border border-neutral-800 p-4 rounded-2xl">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-neutral-500">
            <Search className="w-4 h-4" />
          </span>
          <input type="text" placeholder="Search menu items..." value={search} onChange={e => {
          setSearch(e.target.value);
          setPage(1);
        }} className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-neutral-200 placeholder-neutral-600 focus:outline-none focus:border-emerald-500 transition-colors" />
        </div>

        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-neutral-500">
            <Filter className="w-4 h-4" />
          </span>
          <select value={categoryId} onChange={e => {
          setCategoryId(e.target.value);
          setPage(1);
        }} className="w-full appearance-none bg-neutral-950 border border-neutral-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-neutral-200 focus:outline-none focus:border-emerald-500 transition-colors cursor-pointer">
            <option value="">All Categories</option>
            {categories && categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
          </select>
        </div>

        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-neutral-500">
            <Package className="w-4 h-4" />
          </span>
          <select value={status} onChange={e => {
          setStatus(e.target.value);
          setPage(1);
        }} className="w-full appearance-none bg-neutral-950 border border-neutral-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-neutral-200 focus:outline-none focus:border-emerald-500 transition-colors cursor-pointer">
            <option value="">All Availability Statuses</option>
            <option value="ACTIVE">Active (In Menu)</option>
            <option value="OUT_OF_STOCK">Out of Stock</option>
            <option value="INACTIVE">Hidden (Unlisted)</option>
          </select>
        </div>
      </div>

      {/* Grid of Products */}
      {isLoading ? <div className="flex items-center justify-center p-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
        </div> : productsData && productsData.length > 0 ? <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {productsData.map(prod => <div key={prod.id} className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden hover:border-neutral-700 transition-all flex flex-col justify-between">
              {/* Product Image */}
              <div className="h-44 bg-neutral-950/80 overflow-hidden">
                <img src={prod.image || "https://via.placeholder.com/400x300?text=No+Image"} alt={prod.name} className="w-full h-full object-cover" />
              </div>
              <div className="p-5 space-y-4">
                <div className="flex justify-between items-start gap-2">
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-emerald-400 bg-emerald-950 border border-emerald-900/40 px-2 py-0.5 rounded-full uppercase tracking-wider">
                      {prod.category?.name || "Kitchen Item"}
                    </span>
                    <h3 className="text-sm font-bold text-white line-clamp-1">{prod.name}</h3>
                    <p className="text-[10px] text-neutral-500 font-mono">SKU: {prod.sku}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${prod.status === "ACTIVE" ? "bg-emerald-950 text-emerald-400" : prod.status === "OUT_OF_STOCK" ? "bg-amber-950 text-amber-400" : "bg-neutral-950 text-neutral-500"}`}>
                    {prod.status}
                  </span>
                </div>

                <p className="text-neutral-400 text-[11px] line-clamp-2 h-8 leading-relaxed">
                  {prod.description || "No description loaded."}
                </p>

                {/* Pricing info */}
                <div className="flex items-center space-x-3">
                  <span className="text-lg font-bold text-white">{formatINR(prod.price - prod.discount)}</span>
                  {prod.discount > 0 && <>
                      <span className="text-xs text-neutral-500 line-through">{formatINR(prod.price)}</span>
                      <span className="text-[10px] text-emerald-400 font-semibold">Save {formatINR(prod.discount)}</span>
                    </>}
                </div>
              </div>

              {/* Product Footer controls */}
              <div className="px-5 py-3.5 bg-neutral-950/40 border-t border-neutral-800 flex items-center justify-between text-xs">
                <span className={`font-mono font-semibold ${prod.stock < 10 ? "text-amber-500" : "text-neutral-400"}`}>
                  Stock: <span className="font-bold text-white">{prod.stock}</span>
                </span>
                
                <div className="flex items-center space-x-2">
                  <button onClick={() => handleOpenEditModal(prod)} className="p-1.5 bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white rounded-lg hover:border-neutral-700 transition-all" title="Edit Item">
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDelete(prod.id)} className="p-1.5 bg-neutral-900 border border-red-900/40 text-red-400 hover:bg-red-950/20 rounded-lg transition-all" title="Delete Item">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>)}
        </div> : <div className="p-12 text-center text-neutral-500 text-xs bg-neutral-900 border border-neutral-800 rounded-2xl">
          No food items matching those criteria are currently in the menu.
        </div>}

      {/* Add Product Modal */}
      {isAddModalOpen && <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl text-xs text-neutral-200">
            <div className="bg-neutral-950 p-4 border-b border-neutral-800 flex justify-between items-center">
              <span className="font-bold text-white text-sm">Add New Menu Product</span>
              <button onClick={() => setIsAddModalOpen(false)} className="text-neutral-500 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleAddSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">Product Name</label>
                <input type="text" required placeholder="e.g. Kadai Paneer" value={formName} onChange={e => setFormName(e.target.value)} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-neutral-200 focus:outline-none transition-colors" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">Category</label>
                  <select value={formCategory} onChange={e => setFormCategory(e.target.value)} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-neutral-200 focus:outline-none transition-colors">
                    {categories && categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">SKU Code</label>
                  <input type="text" required value={formSku} onChange={e => setFormSku(e.target.value)} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-neutral-200 focus:outline-none transition-colors" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">Image URL</label>
                <input type="url" placeholder="https://example.com/image.jpg" value={formImage} onChange={e => setFormImage(e.target.value)} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-neutral-200 focus:outline-none transition-colors" />
                {formImage && <p className="mt-2 text-[10px] text-neutral-500 truncate">{formImage}</p>}
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">Base Price (₹)</label>
                  <input type="number" required value={formPrice} onChange={e => setFormPrice(Number(e.target.value))} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-neutral-200 focus:outline-none transition-colors" />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">Discount (₹)</label>
                  <input type="number" value={formDiscount} onChange={e => setFormDiscount(Number(e.target.value))} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-neutral-200 focus:outline-none transition-colors" />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">Stock Level</label>
                  <input type="number" value={formStock} onChange={e => setFormStock(Number(e.target.value))} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-neutral-200 focus:outline-none transition-colors" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">Dish Status</label>
                <select value={formStatus} onChange={e => setFormStatus(e.target.value)} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-neutral-200 focus:outline-none transition-colors">
                  <option value="ACTIVE">ACTIVE (In Menu list)</option>
                  <option value="OUT_OF_STOCK">OUT_OF_STOCK (Sold Out)</option>
                  <option value="INACTIVE">INACTIVE (Hidden)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">Description</label>
                <textarea rows={3} placeholder="Write a tasty description of ingredients, spices, or details..." value={formDesc} onChange={e => setFormDesc(e.target.value)} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2 text-xs text-neutral-200 focus:outline-none transition-colors resize-none" />
              </div>

              <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl shadow-lg transition-all">
                Create Menu Item
              </button>
            </form>
          </div>
        </div>}

      {/* Edit Product Modal */}
      {isEditModalOpen && <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl text-xs text-neutral-200">
            <div className="bg-neutral-950 p-4 border-b border-neutral-800 flex justify-between items-center">
              <span className="font-bold text-white text-sm">Edit Menu Product</span>
              <button onClick={() => setIsEditModalOpen(false)} className="text-neutral-500 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleEditSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">Product Name</label>
                <input type="text" required placeholder="e.g. Kadai Paneer" value={formName} onChange={e => setFormName(e.target.value)} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-neutral-200 focus:outline-none transition-colors" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">Category</label>
                  <select value={formCategory} onChange={e => setFormCategory(e.target.value)} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-neutral-200 focus:outline-none transition-colors">
                    {categories && categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">SKU Code</label>
                  <input type="text" required value={formSku} onChange={e => setFormSku(e.target.value)} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-neutral-200 focus:outline-none transition-colors" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">Image URL</label>
                <input type="url" placeholder="https://example.com/image.jpg" value={formImage} onChange={e => setFormImage(e.target.value)} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-neutral-200 focus:outline-none transition-colors" />
                {formImage && <p className="mt-2 text-[10px] text-neutral-500 truncate">{formImage}</p>}
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">Base Price (₹)</label>
                  <input type="number" required value={formPrice} onChange={e => setFormPrice(Number(e.target.value))} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-neutral-200 focus:outline-none transition-colors" />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">Discount (₹)</label>
                  <input type="number" value={formDiscount} onChange={e => setFormDiscount(Number(e.target.value))} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-neutral-200 focus:outline-none transition-colors" />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">Stock Level</label>
                  <input type="number" value={formStock} onChange={e => setFormStock(Number(e.target.value))} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-neutral-200 focus:outline-none transition-colors" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">Dish Status</label>
                <select value={formStatus} onChange={e => setFormStatus(e.target.value)} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2.5 text-xs text-neutral-200 focus:outline-none transition-colors">
                  <option value="ACTIVE">ACTIVE (In Menu list)</option>
                  <option value="OUT_OF_STOCK">OUT_OF_STOCK (Sold Out)</option>
                  <option value="INACTIVE">INACTIVE (Hidden)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5">Description</label>
                <textarea rows={3} placeholder="Write a tasty description of ingredients, spices, or details..." value={formDesc} onChange={e => setFormDesc(e.target.value)} className="w-full bg-neutral-950 border border-neutral-800 focus:border-emerald-500 rounded-xl px-4 py-2 text-xs text-neutral-200 focus:outline-none transition-colors resize-none" />
              </div>

              <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl shadow-lg transition-all">
                Save Product Changes
              </button>
            </form>
          </div>
        </div>}

      <ImportProductsModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        restaurantId={restaurantId}
      />
    </div>;
}