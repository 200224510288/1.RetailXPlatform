'use client';

import { useState, useEffect } from 'react';
import { apiRequest } from '@/lib/api-client';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Save,
  CheckCircle2,
  RefreshCw,
  ShieldCheck,
  Building,
  Globe,
  Sparkles,
  Lock
} from 'lucide-react';

export default function ProfileSettingsPage() {
  const [userId, setUserId] = useState('USR-1001');
  const [firstName, setFirstName] = useState('Nimal');
  const [lastName, setLastName] = useState('Perera');
  const [email, setEmail] = useState('customer1@example.com');
  const [phone, setPhone] = useState('+94771234567');
  const [role, setRole] = useState('Customer');
  const [accountStatus, setAccountStatus] = useState('ACTIVE');

  // Address fields
  const [line1, setLine1] = useState('25 Lake Road');
  const [city, setCity] = useState('Kandy');
  const [province, setProvince] = useState('Central Province');
  const [postalCode, setPostalCode] = useState('20000');
  const [country, setCountry] = useState('Sri Lanka');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Load active user profile on mount from DynamoDB or localStorage
  useEffect(() => {
    const localId = typeof window !== 'undefined' ? localStorage.getItem('user_id') || 'USR-1001' : 'USR-1001';
    const localEmail = typeof window !== 'undefined' ? localStorage.getItem('user_email') || 'customer1@example.com' : 'customer1@example.com';
    const localName = typeof window !== 'undefined' ? localStorage.getItem('user_name') || 'Nimal Perera' : 'Nimal Perera';

    setUserId(localId);

    const loadProfile = async () => {
      setLoading(true);
      try {
        // Query users list to find matching user by ID or email
        const res = await apiRequest<{ status: string; users: any[] }>('/users');
        if (res && Array.isArray(res.users)) {
          const matched = res.users.find(
            (u) => u.id === localId || u.user_id === localId || (u.email && u.email.toLowerCase() === localEmail.toLowerCase())
          );

          if (matched) {
            setUserId(matched.user_id || matched.id || localId);
            setFirstName(matched.first_name || matched.fullName?.split(' ')[0] || localName.split(' ')[0] || 'Nimal');
            setLastName(matched.last_name || matched.fullName?.split(' ').slice(1).join(' ') || localName.split(' ').slice(1).join(' ') || 'Perera');
            setEmail(matched.email || localEmail);
            setPhone(matched.phone || '+94771234567');
            setRole(matched.role || 'Customer');
            setAccountStatus(matched.account_status || 'ACTIVE');

            const addr = matched.default_address || {};
            setLine1(addr.line_1 || addr.street || '25 Lake Road');
            setCity(addr.city || 'Kandy');
            setProvince(addr.province || addr.state || 'Central Province');
            setPostalCode(addr.postal_code || addr.zip || '20000');
            setCountry(addr.country || 'Sri Lanka');
          } else {
            // Apply localStorage details if matched user not in array
            setEmail(localEmail);
            setFirstName(localName.split(' ')[0] || 'Nimal');
            setLastName(localName.split(' ').slice(1).join(' ') || 'Perera');
          }
        }
      } catch (err) {
        console.warn('Profile load notice:', err);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);

    const updatedProfile = {
      user_id: userId,
      first_name: firstName,
      last_name: lastName,
      fullName: `${firstName} ${lastName}`.trim(),
      email,
      phone,
      role,
      account_status: accountStatus,
      default_address: {
        line_1: line1,
        city,
        province,
        postal_code: postalCode,
        country
      }
    };

    try {
      const res = await apiRequest<{ status: string; message: string; user: any }>(`/users/${userId}`, {
        method: 'PUT',
        body: JSON.stringify(updatedProfile)
      });

      if (res && res.status === 'SUCCESS') {
        const fullName = `${firstName} ${lastName}`.trim();
        if (typeof window !== 'undefined') {
          localStorage.setItem('user_name', fullName);
          localStorage.setItem('user_email', email);
          localStorage.setItem('user_id', userId);
          document.cookie = `user_email=${email}; path=/; max-age=86400; SameSite=Lax`;
          document.cookie = `user_name=${encodeURIComponent(fullName)}; path=/; max-age=86400; SameSite=Lax`;
        }
        setStatusMsg({ type: 'success', text: `🎉 Profile details & default address updated in DynamoDB smartretailx-user-profiles!` });
      } else {
        setStatusMsg({ type: 'error', text: `❌ Update Failed: ${res?.message || 'Unknown error'}` });
      }
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: `❌ Error: ${err.message || 'Save failed'}` });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 font-sans">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-[#004527] tracking-tight flex items-center gap-3">
            <User className="w-8 h-8 text-[#004527]" /> Customer Profile & Settings
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Pre-loaded from local DynamoDB database table <code className="font-mono text-[#004527] font-bold">smartretailx-user-profiles</code>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3.5 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-extrabold flex items-center gap-1.5 border border-emerald-300">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            {role} Account ({userId})
          </span>
        </div>
      </div>

      {statusMsg && (
        <div
          className={`p-4 rounded-2xl border text-xs font-extrabold flex items-center justify-between shadow-xs ${
            statusMsg.type === 'success'
              ? 'bg-[#004527] text-white border-[#aef2c4]/40'
              : 'bg-red-50 text-red-700 border-red-200'
          }`}
        >
          <span>{statusMsg.text}</span>
          <button onClick={() => setStatusMsg(null)} className="text-xs underline opacity-80 hover:opacity-100 cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-16 text-center text-slate-500 font-bold">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-[#004527] mb-3" />
          Pre-loading stored profile details from Amazon DynamoDB...
        </div>
      ) : (
        <form onSubmit={handleSaveProfile} className="space-y-8">
          
          {/* Personal Details Card */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="text-lg font-black text-[#004527] flex items-center gap-2">
                <User className="w-5 h-5 text-[#004527]" /> Personal & Contact Details
              </h3>
              <span className="text-xs text-slate-400 font-mono">User ID: {userId}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">First Name</label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Nimal"
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#004527]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Last Name</label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Perera"
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#004527]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="customer1@example.com"
                    className="w-full pl-10 pr-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#004527]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+94771234567"
                    className="w-full pl-10 pr-3 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#004527]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Default Delivery Address Card */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="text-lg font-black text-[#004527] flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#004527]" /> Default Shipping & Delivery Address
              </h3>
              <span className="text-xs text-slate-400">Used for checkout & cold-chain delivery</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Street Address (Line 1)</label>
                <input
                  type="text"
                  value={line1}
                  onChange={(e) => setLine1(e.target.value)}
                  placeholder="25 Lake Road"
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#004527]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Kandy"
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#004527]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">State / Province</label>
                <input
                  type="text"
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  placeholder="Central Province"
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#004527]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Postal / Zip Code</label>
                <input
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="20000"
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#004527]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Country</label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="Sri Lanka"
                  className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#004527]"
                />
              </div>
            </div>
          </div>

          {/* Submit Action Bar */}
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-8 py-3.5 bg-[#004527] hover:bg-[#1b5e3b] text-white font-extrabold text-xs rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {saving ? 'Updating DynamoDB...' : 'Save Settings & Profile'}
            </button>
          </div>

        </form>
      )}

    </div>
  );
}
