'use client';

import { useState, useEffect } from 'react';
import { apiRequest } from '@/lib/api-client';
import {
  Plus,
  Megaphone,
  Award,
  Bot,
  GripVertical,
  Edit,
  Trash2,
  Gift,
  Ticket,
  Sparkles,
  X,
  RefreshCw,
  CheckCircle2,
  Package
} from 'lucide-react';
import PageHeader from '@/components/admin/PageHeader';

interface ProductItem {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  stock?: number;
  weight?: string;
  farmSource?: string;
  tag?: string;
  image?: string;
  isFeatured?: boolean;
  freshnessScore?: number;
}

export default function MarketingProductManagementPage() {
  const [items, setItems] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [multiplier, setMultiplier] = useState(1.5);
  const [completeBasketToggle, setCompleteBasketToggle] = useState(true);
  const [seasonalityToggle, setSeasonalityToggle] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState('October 2024');

  // Modal State for Add / Edit Product
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Organic Produce');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('100');
  const [weight, setWeight] = useState('500g');
  const [farmSource, setFarmSource] = useState('Local Organic Farm');
  const [tag, setTag] = useState('Fresh Harvest');
  const [image, setImage] = useState('');
  const [binLocation, setBinLocation] = useState('Bin A-01');

  // Fetch live products from local DynamoDB via API Gateway
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const data = await apiRequest<{ status: string; products: ProductItem[] }>('/products');
      if (data && Array.isArray(data.products)) {
        setItems(data.products);
      }
    } catch (err) {
      console.warn('Failed to fetch products from DynamoDB:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const openAddModal = () => {
    setEditingProduct(null);
    setName('');
    setCategory('Fresh Produce');
    setPrice('4.99');
    setStock('120');
    setWeight('500g');
    setFarmSource('SmartRetailX Verified Supplier');
    setTag('Standard Pack');
    setImage('https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=500&auto=format&fit=crop&q=80');
    setBinLocation('UNASSIGNED');
    setShowModal(true);
  };

  const openEditModal = (prod: ProductItem & { bin_location?: string }) => {
    setEditingProduct(prod);
    setName(prod.name);
    setCategory(prod.category || 'Fresh Produce');
    setPrice(String(prod.price));
    setStock(String(prod.stock || 100));
    setWeight(prod.weight || '500g');
    setFarmSource(prod.farmSource || 'Verified Local Supplier');
    setTag(prod.tag || 'Standard Pack');
    setImage(prod.image || '');
    setBinLocation(prod.bin_location || 'UNASSIGNED');
    setShowModal(true);
  };


  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price) {
      alert('Please provide product name and price.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name,
        category,
        price: parseFloat(price),
        stock: parseInt(stock || '100', 10),
        weight,
        farmSource,
        tag,
        image: image || 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=500&auto=format&fit=crop&q=80',
        bin_location: editingProduct ? binLocation : 'UNASSIGNED',
        freshnessScore: 99
      };


      if (editingProduct) {
        // PUT update existing product
        await apiRequest(`/products/${editingProduct.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
        showToast(`✅ Product "${name}" updated successfully in DynamoDB!`);
      } else {
        // POST create new product
        await apiRequest('/products', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        showToast(`🎉 New Product "${name}" saved directly to local DynamoDB!`);
      }

      setShowModal(false);
      await fetchProducts();
    } catch (err: any) {
      alert('Error saving product: ' + (err.message || err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProduct = async (id: string, prodName: string) => {
    if (confirm(`Are you sure you want to delete "${prodName}" from local DynamoDB?`)) {
      try {
        await apiRequest(`/products/${id}`, { method: 'DELETE' });
        showToast(`🗑️ Product "${prodName}" deleted from DynamoDB.`);
        await fetchProducts();
      } catch (err: any) {
        alert('Delete failed: ' + (err.message || err));
      }
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const toggleFeatured = (id: string) => {
    setItems(items.map((i) => (i.id === id ? { ...i, isFeatured: !i.isFeatured } : i)));
  };

  return (
    <div className="min-h-screen bg-[#f7f8f6] text-[#191c1b] font-sans pb-16 relative">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#004527] text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 border border-[#aef2c4]/40 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-[#b9f474]" />
          <span className="text-xs font-bold">{toastMessage}</span>
        </div>
      )}

      <PageHeader
        eyebrowIcon={Megaphone}
        eyebrow="Growth & Merchandising"
        title="Marketing & Live Product Catalog"
        subtitle="Full CRUD management connected directly to local Amazon DynamoDB"
        actions={
          <div className="flex items-center gap-3">
            <button
              onClick={fetchProducts}
              className="px-3.5 py-2 bg-white text-[#004527] font-bold text-xs rounded-full border border-[#bfc9bf]/50 hover:bg-[#f3f4f2] transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </button>
            <button
              onClick={openAddModal}
              className="bg-[#ffa454] text-[#713b00] px-5 py-2.5 rounded-full text-xs font-extrabold flex items-center gap-2 hover:bg-[#ffb877] transition-all shadow-md cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Product
            </button>
          </div>
        }
      />

      {/* Main Content Dashboard */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 mt-6 space-y-6">

        {/* Hero Carousel Management Section */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-extrabold text-[#191c1b] tracking-tight">Hero Carousel Management</h3>
              <p className="text-xs text-[#707971]">Manage your high-impact homepage promotions.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Active Banner Preview (2/3 width) */}
            <div className="lg:col-span-2 relative group overflow-hidden rounded-xl border border-[#e4e6e2] bg-white shadow-[0_1px_2px_rgba(16,24,16,0.04),0_8px_24px_-12px_rgba(16,24,16,0.10)]">
              <div className="aspect-[21/9] w-full relative">
                <img
                  src="https://images.unsplash.com/photo-1611080626919-7cf5a9dbab5b?w=1000&auto=format&fit=crop&q=80"
                  alt="Zesty Organic Freshness"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent flex items-center p-8 lg:p-12">
                  <div className="max-w-md space-y-3 text-white">
                    <span className="bg-[#365d00] text-[#9ed85c] px-3 py-1 rounded-full text-[11px] font-extrabold inline-block">
                      LIVE CAMPAIGN
                    </span>
                    <h4 className="text-2xl lg:text-3xl font-extrabold tracking-tight">Zesty Organic Freshness</h4>
                    <p className="text-xs text-white/90 leading-relaxed">
                      Get up to 20% off all organic produce this weekend. Harvested fresh from local farms.
                    </p>
                    <button
                      onClick={openAddModal}
                      className="bg-[#ffa454] text-[#713b00] px-6 py-2.5 rounded-full text-xs font-extrabold shadow-md hover:bg-[#ffb77d] transition-all cursor-pointer mt-2 flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" /> Add Product to Campaign
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar Active Slots (1/3 width) */}
            <div className="space-y-4 flex flex-col justify-between">
              <div className="p-4 bg-[#f3f4f2] rounded-xl border border-[#bfc9bf]/40 shadow-xs space-y-3">
                <div className="flex justify-between items-center text-xs font-bold text-[#707971]">
                  <span>SLOT 2 (SCHEDULED)</span>
                  <GripVertical className="w-4 h-4 text-[#707971] cursor-move" />
                </div>
                <div className="flex gap-4 items-center">
                  <img
                    src="https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200&auto=format&fit=crop&q=80"
                    alt="Artisanal Bakery"
                    className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                  />
                  <div>
                    <h5 className="text-sm font-bold text-[#191c1b]">Artisanal Bakery Week</h5>
                    <p className="text-xs text-[#707971]">Starts: Oct 12, 2024</p>
                  </div>
                </div>
              </div>

              <div
                onClick={openAddModal}
                className="p-6 bg-white border-2 border-dashed border-[#bfc9bf] rounded-xl flex flex-col items-center justify-center py-8 text-center group cursor-pointer hover:bg-[#f3f4f2] transition-colors"
              >
                <Plus className="w-8 h-8 text-[#004527] mb-2 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-extrabold text-[#004527]">Create New Product</span>
              </div>
            </div>
          </div>
        </section>

        {/* Live Product Catalog Table */}
        <section className="bg-white rounded-2xl border border-[#e4e6e2] shadow-[0_1px_2px_rgba(16,24,16,0.04),0_8px_24px_-12px_rgba(16,24,16,0.10)] overflow-hidden">
          <div className="p-6 border-b border-[#bfc9bf]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-extrabold text-[#191c1b] tracking-tight">Active Live Product Catalog</h3>
              <p className="text-xs text-[#707971]">Real-time items stored in DynamoDB table <code className="font-mono text-[#004527] font-bold">smartretailx-products</code></p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold bg-[#004527]/10 text-[#004527] px-3 py-1 rounded-full">
                {items.length} Products Found
              </span>
              <button
                onClick={openAddModal}
                className="bg-[#004527] hover:bg-[#1b5e3b] text-white px-4 py-2 rounded-full text-xs font-bold shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[#aef2c4]" /> Add Product
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#f3f4f2] text-[#707971] text-xs font-bold uppercase tracking-wider border-b border-[#bfc9bf]/30">
                  <th className="px-6 py-4">Product Details</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Price</th>
                  <th className="px-6 py-4">Weight / Portion</th>
                  <th className="px-6 py-4">Stock Level</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#bfc9bf]/20 text-xs font-medium">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-500 font-bold">
                      <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#004527] mb-2" />
                      Fetching live catalog from DynamoDB...
                    </td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-500 font-bold">
                      No products found. Click "Add Product" to create one!
                    </td>
                  </tr>
                ) : (
                  items.map((prod) => (
                    <tr key={prod.id} className="hover:bg-[#f3f4f2]/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {prod.image ? (
                            <img src={prod.image} alt={prod.name} className="w-10 h-10 rounded-lg object-cover flex-shrink-0 border border-slate-200" />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                              <Package className="w-5 h-5" />
                            </div>
                          )}
                          <div>
                            <span className="font-mono font-bold text-[11px] text-[#004527] block">{prod.id}</span>
                            <span className="font-bold text-sm text-[#191c1b]">{prod.name}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-semibold text-[#404942]">
                        <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full text-[11px] font-bold">
                          {prod.category || 'Organic Produce'}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-extrabold text-[#004527] font-mono text-sm">
                        ${typeof prod.price === 'number' ? prod.price.toFixed(2) : prod.price}
                      </td>
                      <td className="px-6 py-4 text-slate-600 font-semibold">{prod.weight || '500g'}</td>
                      <td className="px-6 py-4">
                        <span className="font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md text-[11px]">
                          {prod.stock ?? 100} in stock
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right space-x-1">
                        <button
                          onClick={() => openEditModal(prod)}
                          className="p-2 text-[#707971] hover:text-[#004527] hover:bg-[#e2e3e1] rounded-lg transition-colors cursor-pointer"
                          title="Edit Product"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(prod.id, prod.name)}
                          className="p-2 text-[#707971] hover:text-[#ba1a1a] hover:bg-[#ffdad6] rounded-lg transition-colors cursor-pointer"
                          title="Delete Product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

      </div>

      {/* CREATE / EDIT PRODUCT MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex justify-between items-center pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#004527] text-[#aef2c4] flex items-center justify-center font-bold">
                  <Plus className="w-4 h-4" />
                </div>
                <h3 className="text-lg font-extrabold text-[#004527]">
                  {editingProduct ? 'Edit Product' : 'Create New Product'}
                </h3>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-full transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 pt-4 text-xs font-bold text-slate-700">
              <div>
                <label className="block mb-1 text-slate-800">Product Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Organic Sri Lankan Fresh Mangoes"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#004527]/30 text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1 text-slate-800">Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#004527]/30 text-slate-900 font-bold"
                  >
                    <option value="Fresh Produce">Fresh Produce</option>
                    <option value="Dairy & Eggs">Dairy & Eggs</option>
                    <option value="Bakery & Pastry">Bakery & Pastry</option>
                    <option value="Beverages & Juices">Beverages & Juices</option>
                    <option value="Pantry & Staples">Pantry & Staples</option>
                    <option value="Snacks & Confectionery">Snacks & Confectionery</option>
                    <option value="Frozen Foods">Frozen Foods</option>
                    <option value="Personal Care & Hygiene">Personal Care & Hygiene</option>
                    <option value="Household & Cleaning">Household & Cleaning</option>
                    <option value="Meat & Seafood">Meat & Seafood</option>
                    <option value="General Grocery">General Grocery</option>
                  </select>

                </div>

                <div>
                  <label className="block mb-1 text-slate-800">Price ($ USD) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="4.99"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#004527]/30 text-slate-900 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block mb-1 text-slate-800 font-bold">Stock Quantity</label>
                <input
                  type="number"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  placeholder="100"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#004527]/30 text-slate-900 font-mono"
                />
                <p className="text-[11px] text-amber-700 mt-1 font-medium">
                  ℹ️ Warehouse Bin Location will be assigned by fulfillment staff on stock arrival.
                </p>
              </div>

              <div>
                <label className="block mb-1 text-slate-800 font-bold">Weight / Portion</label>
                <input
                  type="text"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder="e.g. 500g or 1kg"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#004527]/30 text-slate-900"
                />
              </div>



              <div>
                <label className="block mb-1 text-slate-800">Product Image URL</label>
                <input
                  type="text"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#004527]/30 text-slate-900"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 text-slate-600 font-bold hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 bg-[#004527] hover:bg-[#1b5e3b] text-white font-extrabold rounded-full shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {submitting ? (
                    <RefreshCw className="w-4 h-4 animate-spin text-[#aef2c4]" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-[#aef2c4]" />
                  )}
                  {submitting ? 'Saving to DynamoDB...' : editingProduct ? 'Update Product' : 'Save to DynamoDB'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
