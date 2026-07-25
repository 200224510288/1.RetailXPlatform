'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Plus,
  Sparkles,
  Layers,
  Award,
  Bot,
  Calendar as CalendarIcon,
  Search,
  Bell,
  GripVertical,
  Check,
  Edit,
  Trash2,
  Gift,
  Ticket,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  ArrowRight
} from 'lucide-react';

const catalogItems = [
  { id: 'prod-1', name: 'Artisanal Whole Grain Sourdough Loaf', category: 'Bakery', price: 5.99, farmSource: 'Oakhaven Artisan Bakery', isFeatured: true },
  { id: 'prod-2', name: 'Vine-Ripened Heirloom Tomatoes', category: 'Organic Produce', price: 3.99, farmSource: 'Sun Valley Organic Farm', isFeatured: true },
  { id: 'prod-3', name: 'Fresh Atlantic Salmon Fillets on Ice', category: 'Meat & Seafood', price: 14.99, farmSource: 'Ocean Clean Wild Fisheries', isFeatured: false },
  { id: 'prod-15', name: 'Pro13 Roasted Whole Coffee Beans', category: 'Organic Produce', price: 12.99, farmSource: 'Pro13 Apiary & Roasters', isFeatured: true },
  { id: 'prod-16', name: 'Farm Fresh Organic Strawberries Crate', category: 'Organic Produce', price: 8.99, farmSource: 'SmartRetailX Direct Harvest', isFeatured: true },
];

export default function MarketingProductManagementPage() {
  const [multiplier, setMultiplier] = useState(1.5);
  const [completeBasketToggle, setCompleteBasketToggle] = useState(true);
  const [seasonalityToggle, setSeasonalityToggle] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState('October 2024');
  const [items, setItems] = useState(catalogItems);

  const toggleFeatured = (id: string) => {
    setItems(items.map((i) => (i.id === id ? { ...i, isFeatured: !i.isFeatured } : i)));
  };

  return (
    <div className="min-h-screen bg-[#f7f8f6] text-[#191c1b] font-sans pb-16">
      
      {/* Top Header Bar */}
      <header className="h-20 w-full flex items-center justify-between px-6 lg:px-12 bg-white border-b border-[#bfc9bf]/30 sticky top-0 z-30 shadow-xs">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-extrabold text-[#004527] tracking-tight">Marketing & Catalogue</h2>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => alert('Add Product Modal opened')}
            className="bg-[#ffa454] text-[#713b00] px-5 py-2.5 rounded-full text-xs font-extrabold flex items-center gap-2 hover:opacity-90 transition-all shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Product
          </button>

          <div className="flex items-center gap-3">
            <button className="p-2.5 text-[#404942] hover:bg-[#f3f4f2] rounded-full transition-colors relative cursor-pointer">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-[#ba1a1a] rounded-full"></span>
            </button>

            <div className="w-10 h-10 rounded-full bg-[#004527] text-[#aef2c4] flex items-center justify-center font-extrabold text-xs shadow-xs">
              JD
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Dashboard */}
      <div className="max-w-7xl mx-auto px-6 lg:px-12 mt-8 space-y-8">
        
        {/* Hero Carousel Management Section */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-extrabold text-[#191c1b] tracking-tight">Hero Carousel Management</h3>
              <p className="text-xs text-[#707971]">Manage your high-impact homepage promotions.</p>
            </div>
            <button
              onClick={() => alert('Reorder Slides Modal')}
              className="text-[#004527] text-xs font-bold hover:underline cursor-pointer"
            >
              Reorder Slides
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Active Banner Preview (2/3 width) */}
            <div className="lg:col-span-2 relative group overflow-hidden rounded-xl border border-[#bfc9bf]/40 bg-white shadow-xs">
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
                      Get up to 20% off all organic citrus this weekend. Freshly picked from local farms.
                    </p>
                    <button
                      onClick={() => alert('Edit Hero Slide Details')}
                      className="bg-[#ffa454] text-[#713b00] px-6 py-2.5 rounded-full text-xs font-extrabold shadow-md hover:bg-[#ffb77d] transition-all cursor-pointer mt-2"
                    >
                      Edit Details
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar Active Slots (1/3 width) */}
            <div className="space-y-4 flex flex-col justify-between">
              
              {/* Scheduled Banner Card */}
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
                    <div className="mt-2 flex gap-3 text-xs font-bold">
                      <button onClick={() => alert('Edit Slot 2')} className="text-[#004527] hover:underline cursor-pointer">
                        Edit
                      </button>
                      <button onClick={() => alert('Disabled Slot 2')} className="text-[#ba1a1a] hover:underline cursor-pointer">
                        Disable
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Create New Banner Drop Area */}
              <div
                onClick={() => alert('Create New Banner Modal')}
                className="p-6 bg-white border-2 border-dashed border-[#bfc9bf] rounded-xl flex flex-col items-center justify-center py-8 text-center group cursor-pointer hover:bg-[#f3f4f2] transition-colors"
              >
                <Plus className="w-8 h-8 text-[#004527] mb-2 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-extrabold text-[#004527]">Create New Banner</span>
              </div>

            </div>

          </div>
        </section>

        {/* Middle Grid: Loyalty & Recommendations */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Loyalty Configuration */}
          <section className="bg-white p-6 lg:p-8 rounded-xl border border-[#bfc9bf]/40 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-[#ffa454]/20 rounded-full flex items-center justify-center text-[#713b00]">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-[#191c1b]">Loyalty Configuration</h3>
                  <p className="text-xs text-[#707971]">Global point multipliers and rewards</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="p-4 bg-[#f3f4f2] rounded-xl border border-[#bfc9bf]/30 space-y-3">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <label className="text-[#191c1b]">Standard Multiplier</label>
                    <span className="text-lg font-mono font-extrabold text-[#904d00]">{multiplier}x</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="5"
                    step="0.5"
                    value={multiplier}
                    onChange={(e) => setMultiplier(parseFloat(e.target.value))}
                    className="w-full accent-[#904d00] cursor-pointer"
                  />
                  <p className="text-[11px] text-[#707971]">Current rate: {multiplier} points for every $1 spent.</p>
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-[#707971] uppercase tracking-wider">Active Thresholds</h4>
                  <div className="flex items-center justify-between py-3 border-b border-[#bfc9bf]/20 text-xs">
                    <div className="flex items-center gap-3">
                      <Gift className="w-4 h-4 text-[#264400]" />
                      <span className="font-bold text-[#191c1b]">Free Delivery</span>
                    </div>
                    <span className="font-mono font-bold text-[#004527]">500 pts</span>
                  </div>
                  <div className="flex items-center justify-between py-3 border-b border-[#bfc9bf]/20 text-xs">
                    <div className="flex items-center gap-3">
                      <Ticket className="w-4 h-4 text-[#264400]" />
                      <span className="font-bold text-[#191c1b]">$10 Grocery Voucher</span>
                    </div>
                    <span className="font-mono font-bold text-[#004527]">1,200 pts</span>
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={() => alert(`Loyalty Strategy updated to ${multiplier}x`)}
              className="w-full mt-6 border-2 border-[#004527] text-[#004527] py-3 rounded-xl text-xs font-bold hover:bg-[#004527] hover:text-white transition-all cursor-pointer"
            >
              Update Strategy
            </button>
          </section>

          {/* AI Recommendations Tuning */}
          <section className="bg-white p-6 lg:p-8 rounded-xl border border-[#bfc9bf]/40 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-[#004527]/10 rounded-full flex items-center justify-center text-[#004527]">
                  <Bot className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-[#191c1b]">AI Recommendations</h3>
                  <p className="text-xs text-[#707971]">Tuning the cross-sell engine</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-[#f7f8f6] border border-[#bfc9bf]/30 rounded-xl">
                  <div>
                    <h4 className="text-xs font-bold text-[#191c1b]">"Complete Your Basket"</h4>
                    <p className="text-[11px] text-[#707971]">Suggest pairings based on cart contents</p>
                  </div>
                  <button
                    onClick={() => setCompleteBasketToggle(!completeBasketToggle)}
                    className={`w-12 h-6 rounded-full p-1 transition-colors cursor-pointer ${
                      completeBasketToggle ? 'bg-[#004527]' : 'bg-[#bfc9bf]'
                    }`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full transition-transform ${completeBasketToggle ? 'translate-x-6' : 'translate-x-0'}`}></div>
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 bg-[#f7f8f6] border border-[#bfc9bf]/30 rounded-xl">
                  <div>
                    <h4 className="text-xs font-bold text-[#191c1b]">"Seasonality Boost"</h4>
                    <p className="text-[11px] text-[#707971]">Prioritize fresh local produce</p>
                  </div>
                  <button
                    onClick={() => setSeasonalityToggle(!seasonalityToggle)}
                    className={`w-12 h-6 rounded-full p-1 transition-colors cursor-pointer ${
                      seasonalityToggle ? 'bg-[#004527]' : 'bg-[#bfc9bf]'
                    }`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full transition-transform ${seasonalityToggle ? 'translate-x-6' : 'translate-x-0'}`}></div>
                  </button>
                </div>

                <div className="pt-2 space-y-3">
                  <h4 className="text-xs font-bold text-[#707971] uppercase tracking-wider">Precision Weighting</h4>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-xs font-bold mb-1">
                        <span>User History Bias</span>
                        <span>85%</span>
                      </div>
                      <div className="w-full bg-[#e2e3e1] rounded-full h-2">
                        <div className="bg-[#004527] h-full rounded-full w-[85%]"></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-bold mb-1">
                        <span>Inventory Liquidation</span>
                        <span>40%</span>
                      </div>
                      <div className="w-full bg-[#e2e3e1] rounded-full h-2">
                        <div className="bg-[#264400] h-full rounded-full w-[40%]"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

        </div>

        {/* Marketing Calendar View */}
        <section className="bg-white rounded-xl border border-[#bfc9bf]/40 shadow-xs overflow-hidden">
          <div className="p-6 lg:p-8 border-b border-[#bfc9bf]/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-extrabold text-[#191c1b]">Marketing Calendar</h3>
              <p className="text-xs text-[#707971]">Campaign timeline and scheduling view.</p>
            </div>
            <div className="flex items-center gap-2 bg-[#f3f4f2] rounded-full p-1 border border-[#bfc9bf]/30">
              <button
                onClick={() => setSelectedMonth('October 2024')}
                className={`px-5 py-1.5 rounded-full text-xs font-bold transition-all ${
                  selectedMonth === 'October 2024' ? 'bg-white shadow-xs text-[#191c1b]' : 'text-[#707971]'
                }`}
              >
                October 2024
              </button>
              <button
                onClick={() => setSelectedMonth('November 2024')}
                className={`px-5 py-1.5 rounded-full text-xs font-bold transition-all ${
                  selectedMonth === 'November 2024' ? 'bg-white shadow-xs text-[#191c1b]' : 'text-[#707971]'
                }`}
              >
                November
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-[800px]">
              {/* Calendar Days Header */}
              <div className="grid grid-cols-7 bg-[#f3f4f2] border-b border-[#bfc9bf]/30 text-center text-xs font-bold text-[#707971]">
                <div className="p-3 border-r border-[#bfc9bf]/30">MON</div>
                <div className="p-3 border-r border-[#bfc9bf]/30">TUE</div>
                <div className="p-3 border-r border-[#bfc9bf]/30">WED</div>
                <div className="p-3 border-r border-[#bfc9bf]/30">THU</div>
                <div className="p-3 border-r border-[#bfc9bf]/30">FRI</div>
                <div className="p-3 border-r border-[#bfc9bf]/30 text-[#904d00]">SAT</div>
                <div className="p-3 text-[#904d00]">SUN</div>
              </div>

              {/* Calendar Grid Cells */}
              <div className="grid grid-cols-7 min-h-[360px] text-xs">
                {/* Week 1 */}
                <div className="p-2 border-r border-b border-[#bfc9bf]/20 min-h-[100px] bg-[#f9faf8]">
                  <span className="font-bold text-[#707971]">30</span>
                </div>
                <div className="p-2 border-r border-b border-[#bfc9bf]/20 min-h-[100px]">
                  <span className="font-bold text-[#191c1b]">1</span>
                  <div className="mt-2 bg-[#1b5e3b] text-[#aef2c4] p-2 rounded-lg text-[10px] font-bold shadow-xs">
                    Fall Season Launch
                  </div>
                </div>
                <div className="p-2 border-r border-b border-[#bfc9bf]/20 min-h-[100px]">
                  <span className="font-bold text-[#191c1b]">2</span>
                </div>
                <div className="p-2 border-r border-b border-[#bfc9bf]/20 min-h-[100px]">
                  <span className="font-bold text-[#191c1b]">3</span>
                  <div className="mt-2 bg-[#ffa454] text-[#713b00] p-2 rounded-lg text-[10px] font-bold shadow-xs">
                    Double Points Day
                  </div>
                </div>
                <div className="p-2 border-r border-b border-[#bfc9bf]/20 min-h-[100px]">
                  <span className="font-bold text-[#191c1b]">4</span>
                </div>
                <div className="p-2 border-r border-b border-[#bfc9bf]/20 min-h-[100px] bg-[#ffdcc3]/20">
                  <span className="font-bold text-[#191c1b]">5</span>
                </div>
                <div className="p-2 border-b border-[#bfc9bf]/20 min-h-[100px] bg-[#ffdcc3]/20">
                  <span className="font-bold text-[#191c1b]">6</span>
                </div>

                {/* Week 2 */}
                <div className="p-2 border-r border-b border-[#bfc9bf]/20 min-h-[100px]">
                  <span className="font-bold text-[#191c1b]">7</span>
                </div>
                <div className="p-2 border-r border-b border-[#bfc9bf]/20 min-h-[100px]">
                  <span className="font-bold text-[#191c1b]">8</span>
                  <div className="mt-2 bg-[#365d00] text-[#9ed85c] p-2 rounded-lg text-[10px] font-bold shadow-xs">
                    Dairy Flash Sale
                  </div>
                </div>
                <div className="p-2 border-r border-b border-[#bfc9bf]/20 min-h-[100px]">
                  <span className="font-bold text-[#191c1b]">9</span>
                </div>
                <div className="p-2 border-r border-b border-[#bfc9bf]/20 min-h-[100px] bg-[#004527]/5">
                  <span className="font-bold text-[#004527]">10</span>
                  <div className="mt-2 bg-[#004527] text-white p-2 rounded-lg text-[10px] font-bold shadow-md">
                    Organic Citrus Campaign
                  </div>
                </div>
                <div className="p-2 border-r border-b border-[#bfc9bf]/20 min-h-[100px] bg-[#004527]/5">
                  <span className="font-bold text-[#191c1b]">11</span>
                </div>
                <div className="p-2 border-r border-b border-[#bfc9bf]/20 min-h-[100px] bg-[#004527]/5">
                  <span className="font-bold text-[#191c1b]">12</span>
                </div>
                <div className="p-2 border-b border-[#bfc9bf]/20 min-h-[100px] bg-[#004527]/5">
                  <span className="font-bold text-[#191c1b]">13</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Product Catalog Table */}
        <section className="bg-white rounded-xl border border-[#bfc9bf]/40 shadow-xs overflow-hidden">
          <div className="p-6 border-b border-[#bfc9bf]/30 flex justify-between items-center">
            <h3 className="text-xl font-extrabold text-[#191c1b] tracking-tight">Active Product Catalog</h3>
            <span className="text-xs font-bold text-[#707971]">{items.length} Items</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#f3f4f2] text-[#707971] text-xs font-bold uppercase tracking-wider border-b border-[#bfc9bf]/30">
                  <th className="px-6 py-4">Product ID & Name</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Price</th>
                  <th className="px-6 py-4">Verified Farm Source</th>
                  <th className="px-6 py-4">Home Showcase</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#bfc9bf]/20 text-xs font-medium">
                {items.map((prod) => (
                  <tr key={prod.id} className="hover:bg-[#f3f4f2]/50 transition-colors">
                    <td className="px-6 py-4">
                      <span className="font-mono font-bold text-[11px] text-[#004527] block">{prod.id}</span>
                      <span className="font-bold text-sm text-[#191c1b]">{prod.name}</span>
                    </td>
                    <td className="px-6 py-4 font-semibold text-[#404942]">{prod.category}</td>
                    <td className="px-6 py-4 font-extrabold text-[#004527] font-mono text-sm">${prod.price.toFixed(2)}</td>
                    <td className="px-6 py-4 text-[#004527] font-semibold">{prod.farmSource}</td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => toggleFeatured(prod.id)}
                        className={`px-3 py-1 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                          prod.isFeatured
                            ? 'bg-[#ffa454]/20 text-[#713b00] border border-[#ffa454]'
                            : 'bg-[#e2e3e1] text-[#707971]'
                        }`}
                      >
                        {prod.isFeatured ? '★ Hero Slide' : 'Standard'}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right space-x-1">
                      <button
                        onClick={() => alert(`Edit ${prod.name}`)}
                        className="p-2 text-[#707971] hover:text-[#004527] hover:bg-[#e2e3e1] rounded-lg transition-colors cursor-pointer"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setItems(items.filter(i => i.id !== prod.id))}
                        className="p-2 text-[#707971] hover:text-[#ba1a1a] hover:bg-[#ffdad6] rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

      </div>
    </div>
  );
}
