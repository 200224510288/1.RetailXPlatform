'use client';

import { useState, useEffect } from 'react';
import { apiRequest } from '@/lib/api-client';
import PageHeader from '@/components/admin/PageHeader';
import {
  MapPin, Plus, Edit2, Trash2, RefreshCw, CheckCircle2,
  Thermometer, Snowflake, X, Save, Package
} from 'lucide-react';

interface WarehouseLocation {
  location_id: string;
  name: string;
  zone: string;
  aisle: string;
  shelf: string;
  type: string;
  capacity: number;
  status: string;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
}

const TYPE_CONFIG: Record<string, { color: string; bg: string }> = {
  'Ambient':      { color: '#004527', bg: '#dcfce7' },
  'Cold Storage': { color: '#0369a1', bg: '#e0f2fe' },
  'Frozen':       { color: '#7c3aed', bg: '#ede9fe' },
  'Bulk':         { color: '#92400e', bg: '#fef3c7' },
};

const STATUS_CONFIG: Record<string, { color: string; bg: string; border: string }> = {
  'ACTIVE':      { color: '#166534', bg: '#dcfce7', border: '#86efac' },
  'FULL':        { color: '#92400e', bg: '#fef3c7', border: '#fcd34d' },
  'MAINTENANCE': { color: '#9f1239', bg: '#ffe4e6', border: '#fca5a5' },
};

const EMPTY_FORM = {
  name: '', zone: 'Zone A', aisle: 'A', shelf: '01',
  type: 'Ambient', capacity: 100, status: 'ACTIVE', description: '',
};

export default function LocationManagerPage() {
  const [locations, setLocations] = useState<WarehouseLocation[]>([]);
  const [loading, setLoading]     = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast]         = useState<string | null>(null);
  const [search, setSearch]       = useState('');
  const [zoneFilter, setZoneFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing]     = useState<WarehouseLocation | null>(null);
  const [form, setForm]           = useState<typeof EMPTY_FORM>({ ...EMPTY_FORM });

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 4000); };

  const fetchLocations = async () => {
    setLoading(true);
    try {
      const d = await apiRequest<{ locations: WarehouseLocation[] }>('/locations');
      if (d?.locations) setLocations(d.locations);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchLocations(); }, []);

  const openCreate = () => { setEditing(null); setForm({ ...EMPTY_FORM }); setShowModal(true); };
  const openEdit   = (l: WarehouseLocation) => { setEditing(l); setForm({ name: l.name, zone: l.zone, aisle: l.aisle, shelf: l.shelf, type: l.type, capacity: l.capacity, status: l.status, description: l.description || '' }); setShowModal(true); };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editing) {
        await apiRequest(`/locations/${editing.location_id}`, { method: 'PUT', body: JSON.stringify(form) });
        showToast(`? ${form.name} updated.`);
      } else {
        await apiRequest('/locations', { method: 'POST', body: JSON.stringify(form) });
        showToast(`? ${form.name} added to warehouse.`);
      }
      setShowModal(false);
      await fetchLocations();
    } catch (err: unknown) { alert('Failed: ' + (err instanceof Error ? err.message : String(err))); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (loc: WarehouseLocation) => {
    if (!confirm(`Remove "${loc.name}"? Products assigned here will show as UNASSIGNED.`)) return;
    try {
      await apiRequest(`/locations/${loc.location_id}`, { method: 'DELETE' });
      showToast(`??? ${loc.name} removed.`);
      await fetchLocations();
    } catch (err: unknown) { alert('Delete failed: ' + (err instanceof Error ? err.message : String(err))); }
  };

  const zones    = ['All', ...Array.from(new Set(locations.map(l => l.zone))).sort()];
  const types    = ['All', 'Ambient', 'Cold Storage', 'Frozen', 'Bulk'];
  const filtered = locations.filter(l =>
    (l.name.toLowerCase().includes(search.toLowerCase()) || (l.description||'').toLowerCase().includes(search.toLowerCase())) &&
    (zoneFilter === 'All' || l.zone === zoneFilter) &&
    (typeFilter === 'All' || l.type === typeFilter)
  );

  return (
    <div className="min-h-screen bg-[#f7f8f6] text-[#191c1b] pb-16 relative">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#004527] text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-[#b9f474]" />
          <span className="text-xs font-bold">{toast}</span>
        </div>
      )}

      <PageHeader
        eyebrowIcon={MapPin}
        eyebrow="Warehouse Infrastructure"
        title="Bin Location Manager"
        subtitle="Create and manage all warehouse bin locations. Staff select from this list when assigning products to storage."
        search={{ value: search, onChange: setSearch, placeholder: 'Search bin name or description...' }}
        actions={
          <div className="flex items-center gap-2">
            <button onClick={fetchLocations} className="px-3.5 py-2 bg-white text-[#004527] font-bold text-xs rounded-xl border border-[#bfc9bf]/50 hover:bg-[#f3f4f2] transition-all flex items-center gap-1.5 shadow-xs cursor-pointer">
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </button>
            <button onClick={openCreate} className="px-4 py-2 bg-[#004527] text-white font-bold text-xs rounded-xl hover:bg-[#1b5e3b] transition-all flex items-center gap-1.5 shadow-md cursor-pointer">
              <Plus className="w-4 h-4 text-[#aef2c4]" /> Add New Location
            </button>
          </div>
        }
      />

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Bins',         value: locations.length,                                          color: '#004527', sub: 'All zones' },
            { label: 'Active',             value: locations.filter(l => l.status === 'ACTIVE').length,       color: '#166534', sub: 'Ready for stock' },
            { label: 'Under Maintenance',  value: locations.filter(l => l.status === 'MAINTENANCE').length,  color: '#9f1239', sub: 'Unavailable' },
            { label: 'Cold / Frozen',      value: locations.filter(l => l.type === 'Cold Storage' || l.type === 'Frozen').length, color: '#0369a1', sub: 'Temperature-controlled' },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-2xl p-5 border border-[#bfc9bf]/40 shadow-xs">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">{s.label}</p>
              <p className="text-3xl font-black mt-1" style={{ color: s.color }}>{s.value}</p>
              <p className="text-[11px] text-slate-400 mt-0.5">{s.sub}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl border border-[#bfc9bf]/40 shadow-xs p-4 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-slate-500">Zone:</span>
            <select value={zoneFilter} onChange={e => setZoneFilter(e.target.value)} className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-extrabold text-[#004527] focus:outline-none cursor-pointer">
              {zones.map(z => <option key={z}>{z}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-slate-500">Type:</span>
            <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-extrabold text-[#004527] focus:outline-none cursor-pointer">
              {types.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          {(search || zoneFilter !== 'All' || typeFilter !== 'All') && (
            <button onClick={() => { setSearch(''); setZoneFilter('All'); setTypeFilter('All'); }} className="px-3 py-1.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-extrabold cursor-pointer flex items-center gap-1 hover:bg-red-100">
              <X className="w-3 h-3" /> Reset
            </button>
          )}
          <span className="ml-auto text-xs text-slate-400 font-bold">{filtered.length} of {locations.length} locations</span>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="flex justify-center py-20">
            <RefreshCw className="w-8 h-8 animate-spin text-[#004527]" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-16 text-center shadow-xs">
            <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-[#004527]">
              <MapPin className="w-8 h-8" />
            </div>
            <h3 className="text-base font-extrabold text-slate-800">No bin locations found</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">Try adjusting your search or filters, or add a new bin location to your warehouse infrastructure.</p>
            <button onClick={openCreate} className="mt-5 px-6 py-2.5 bg-[#004527] text-white rounded-xl text-xs font-extrabold shadow-md hover:bg-[#1b5e3b] transition-all cursor-pointer inline-flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#aef2c4]" /> Add First Location
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map(loc => {
              const tc = TYPE_CONFIG[loc.type] || TYPE_CONFIG['Ambient'];
              const sc = STATUS_CONFIG[loc.status] || STATUS_CONFIG['ACTIVE'];
              const Icon = loc.type === 'Cold Storage' ? Thermometer : loc.type === 'Frozen' ? Snowflake : Package;
              
              // Top border color based on type
              const topAccentColor = loc.type === 'Cold Storage' ? 'bg-sky-500' : loc.type === 'Frozen' ? 'bg-purple-500' : loc.type === 'Bulk' ? 'bg-amber-500' : 'bg-[#004527]';

              return (
                <div 
                  key={loc.location_id} 
                  className="group bg-white rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden relative"
                >
                  {/* Top Accent Line */}
                  <div className={`h-1.5 w-full ${topAccentColor}`} />

                  <div className="p-5 space-y-4">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-2xl flex-shrink-0 transition-transform group-hover:scale-105" style={{ background: tc.bg }}>
                          <Icon className="w-5 h-5" style={{ color: tc.color }} />
                        </div>
                        <div>
                          <h4 className="font-black text-slate-900 text-base leading-tight tracking-tight">{loc.name}</h4>
                          <span className="inline-block mt-0.5 text-[10px] font-mono font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">
                            {loc.location_id}
                          </span>
                        </div>
                      </div>

                      {/* Status Badge with glowing dot */}
                      <span 
                        className="text-[10px] font-extrabold px-2.5 py-1 rounded-full border flex items-center gap-1.5 flex-shrink-0 shadow-2xs" 
                        style={{ color: sc.color, background: sc.bg, borderColor: sc.border }}
                      >
                        <span 
                          className={`w-1.5 h-1.5 rounded-full ${loc.status === 'ACTIVE' ? 'bg-emerald-500 animate-pulse' : loc.status === 'FULL' ? 'bg-amber-500' : 'bg-rose-500'}`} 
                        />
                        {loc.status}
                      </span>
                    </div>

                    {/* Coordinates Grid Chips */}
                    <div className="grid grid-cols-3 gap-1.5 pt-1">
                      <div className="bg-slate-50 border border-slate-100 rounded-xl p-2 text-center">
                        <span className="block text-[9px] font-extrabold text-slate-400 uppercase tracking-wider">Zone</span>
                        <span className="text-xs font-black text-slate-800">{loc.zone.replace('Zone ', '')}</span>
                      </div>
                      <div className="bg-slate-50 border border-slate-100 rounded-xl p-2 text-center">
                        <span className="block text-[9px] font-extrabold text-slate-400 uppercase tracking-wider">Aisle</span>
                        <span className="text-xs font-black text-slate-800 font-mono">{loc.aisle}</span>
                      </div>
                      <div className="bg-slate-50 border border-slate-100 rounded-xl p-2 text-center">
                        <span className="block text-[9px] font-extrabold text-slate-400 uppercase tracking-wider">Shelf</span>
                        <span className="text-xs font-black text-slate-800 font-mono">{loc.shelf}</span>
                      </div>
                    </div>

                    {/* Capacity & Type Details */}
                    <div className="space-y-2 pt-1 border-t border-slate-100">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500 font-bold flex items-center gap-1">
                          Storage Type
                        </span>
                        <span className="font-extrabold text-xs px-2 py-0.5 rounded-lg" style={{ color: tc.color, background: tc.bg }}>
                          {loc.type}
                        </span>
                      </div>

                      {/* Capacity Meter */}
                      <div>
                        <div className="flex justify-between items-center text-xs mb-1">
                          <span className="text-slate-500 font-bold">Bin Capacity</span>
                          <span className="font-mono font-extrabold text-slate-800">{loc.capacity} units</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                          <div 
                            className="h-full rounded-full transition-all duration-500"
                            style={{ 
                              width: loc.status === 'FULL' ? '100%' : '65%',
                              background: loc.status === 'FULL' ? '#d97706' : loc.status === 'MAINTENANCE' ? '#e11d48' : '#004527'
                            }} 
                          />
                        </div>
                      </div>

                      {loc.description && (
                        <p className="text-slate-500 text-[11px] bg-slate-50/80 p-2.5 rounded-xl border border-slate-100 italic line-clamp-2 leading-relaxed">
                          "{loc.description}"
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions Footer */}
                  <div className="px-5 py-3 bg-slate-50/60 border-t border-slate-100 flex items-center gap-2">
                    <button 
                      onClick={() => openEdit(loc)} 
                      className="flex-1 py-2 bg-white hover:bg-[#004527] hover:text-white text-slate-700 rounded-xl text-xs font-bold border border-slate-200/80 shadow-2xs transition-all cursor-pointer flex items-center justify-center gap-1.5 group-hover:border-[#004527]"
                    >
                      <Edit2 className="w-3.5 h-3.5" /> Edit Location
                    </button>
                    <button 
                      onClick={() => handleDelete(loc)} 
                      className="p-2 bg-white hover:bg-rose-50 hover:border-rose-200 text-slate-400 hover:text-rose-600 rounded-xl text-xs font-bold border border-slate-200/80 shadow-2xs transition-all cursor-pointer"
                      title="Delete Location"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-extrabold text-[#004527]">{editing ? `Edit  ${editing.name}` : 'Add New Bin Location'}</h3>
                <p className="text-xs text-slate-400 mt-0.5">{editing ? 'Update location details.' : 'Staff will select this bin when assigning stock.'}</p>
              </div>
              <button onClick={() => setShowModal(false)} className="p-1.5 text-slate-400 hover:bg-slate-100 rounded-full cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Bin Name *</label>
                  <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Bin A-05"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold text-slate-900 focus:outline-none focus:border-[#004527]" />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Zone *</label>
                  <select required value={form.zone} onChange={e => setForm(f => ({ ...f, zone: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-[#004527] cursor-pointer">
                    {['Zone A','Zone B','Zone C','Zone D','Zone E'].map(z => <option key={z}>{z}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Aisle</label>
                  <input value={form.aisle} onChange={e => setForm(f => ({ ...f, aisle: e.target.value }))} placeholder="e.g. A"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold text-slate-900 focus:outline-none focus:border-[#004527]" />
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Shelf</label>
                  <input value={form.shelf} onChange={e => setForm(f => ({ ...f, shelf: e.target.value }))} placeholder="e.g. 01"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold text-slate-900 focus:outline-none focus:border-[#004527]" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Storage Type</label>
                  <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-[#004527] cursor-pointer">
                    <option value="Ambient">Ambient (Room temp)</option>
                    <option value="Cold Storage">Cold Storage (2-8 deg C)</option>
                    <option value="Frozen">Frozen (-18 deg C)</option>
                    <option value="Bulk">Bulk / Oversized</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Capacity (units)</label>
                  <input type="number" min={1} value={form.capacity} onChange={e => setForm(f => ({ ...f, capacity: Number(e.target.value) }))}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold text-slate-900 focus:outline-none focus:border-[#004527]" />
                </div>
              </div>
              <div>
                <label className="block text-slate-700 font-bold mb-1">Status</label>
                <div className="flex gap-2">
                  {['ACTIVE', 'FULL', 'MAINTENANCE'].map(s => (
                    <button key={s} type="button" onClick={() => setForm(f => ({ ...f, status: s }))}
                      className={`flex-1 py-2 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${form.status === s ? (s === 'ACTIVE' ? 'bg-emerald-600 text-white border-emerald-700' : s === 'FULL' ? 'bg-amber-500 text-white border-amber-600' : 'bg-red-600 text-white border-red-700') : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-slate-700 font-bold mb-1">Description / Notes</label>
                <input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="e.g. Dairy & eggs - kept at 2-4 deg C"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-[#004527]" />
              </div>
              <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
                <button type="button" onClick={() => setShowModal(false)} className="px-5 py-2.5 text-slate-600 font-bold hover:bg-slate-100 rounded-full transition-colors cursor-pointer text-xs">Cancel</button>
                <button type="submit" disabled={submitting} className="px-6 py-2.5 bg-[#004527] text-white font-extrabold rounded-full hover:bg-[#1b5e3b] transition-all cursor-pointer flex items-center gap-2 text-xs shadow-md disabled:opacity-60">
                  <Save className="w-3.5 h-3.5" /> {submitting ? 'Saving...' : editing ? 'Save Changes' : 'Create Location'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
