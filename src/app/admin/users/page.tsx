'use client';

import { useState, useEffect } from 'react';
import { apiRequest } from '@/lib/api-client';
import {
  Users,
  Zap,
  Clock,
  TrendingUp,
  Filter,
  Download,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Leaf,
  RefreshCw,
  Plus,
  Eye,
  ShieldCheck,
  MapPin,
  Save,
  X,
  CheckCircle2,
  Lock
} from 'lucide-react';
import PageHeader from '@/components/admin/PageHeader';
import StatCard from '@/components/admin/StatCard';

interface UserRecord {
  id: string;
  user_id?: string;
  username?: string;
  email: string;
  fullName: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  role: string;
  status?: string;
  account_status?: string;
  enabled?: boolean;
  default_address?: {
    line_1?: string;
    street?: string;
    city?: string;
    province?: string;
    state?: string;
    postal_code?: string;
    country?: string;
  };
  createdAt?: string;
  created_at?: string;
}

export default function UserManagementPage() {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('All Users');

  // Provision Modal State
  const [showProvisionModal, setShowProvisionModal] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('SmartRetailX@2026!');
  const [newName, setNewName] = useState('');
  const [newRoleGroup, setNewRoleGroup] = useState('WarehouseStaff');
  const [provisionStatus, setProvisionStatus] = useState('');

  // User Detail Inspector & Edit Modal State
  const [selectedUser, setSelectedUser] = useState<UserRecord | null>(null);
  const [editFirstName, setEditFirstName] = useState('');
  const [editLastName, setEditLastName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editRole, setEditRole] = useState('Customer');
  const [editStatus, setEditStatus] = useState('ACTIVE');
  const [editLine1, setEditLine1] = useState('');
  const [editCity, setEditCity] = useState('');
  const [editProvince, setEditProvince] = useState('');
  const [editPostalCode, setEditPostalCode] = useState('');
  const [editCountry, setEditCountry] = useState('Sri Lanka');
  const [saveStatusMsg, setSaveStatusMsg] = useState('');
  const [savingUser, setSavingUser] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const data = await apiRequest<{ status: string; count: number; users: UserRecord[] }>('/users');
      if (data && Array.isArray(data.users)) {
        setUsers(data.users);
      }
    } catch (err) {
      console.warn('Failed to fetch users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleOpenDetailModal = (u: UserRecord) => {
    setSelectedUser(u);
    const names = u.fullName ? u.fullName.split(' ') : [];
    setEditFirstName(u.first_name || names[0] || '');
    setEditLastName(u.last_name || names.slice(1).join(' ') || '');
    setEditEmail(u.email || '');
    setEditPhone(u.phone || '');
    setEditRole(u.role || 'Customer');
    setEditStatus(u.status || u.account_status || 'ACTIVE');

    const addr = u.default_address || {};
    setEditLine1(addr.line_1 || addr.street || '');
    setEditCity(addr.city || '');
    setEditProvince(addr.province || addr.state || '');
    setEditPostalCode(addr.postal_code || '');
    setEditCountry(addr.country || 'Sri Lanka');
    setSaveStatusMsg('');
  };

  const handleUpdateUserProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    setSavingUser(true);
    setSaveStatusMsg('Saving changes to DynamoDB smartretailx-user-profiles...');

    const userId = selectedUser.user_id || selectedUser.id;
    const updatedPayload = {
      user_id: userId,
      first_name: editFirstName,
      last_name: editLastName,
      fullName: `${editFirstName} ${editLastName}`.trim(),
      email: editEmail,
      phone: editPhone,
      role: editRole,
      account_status: editStatus,
      default_address: {
        line_1: editLine1,
        city: editCity,
        province: editProvince,
        postal_code: editPostalCode,
        country: editCountry
      }
    };

    try {
      const res = await apiRequest<{ status: string; message: string; user: any }>(`/users/${userId}`, {
        method: 'PUT',
        body: JSON.stringify(updatedPayload)
      });

      if (res && res.status === 'SUCCESS') {
        setSaveStatusMsg('🎉 User details updated successfully in DynamoDB!');
        await fetchUsers();
        setTimeout(() => {
          setSelectedUser(null);
          setSaveStatusMsg('');
        }, 1200);
      } else {
        setSaveStatusMsg(`❌ Update Failed: ${res?.message || 'Unknown error'}`);
      }
    } catch (err: any) {
      setSaveStatusMsg(`❌ Error: ${err.message || 'Save failed'}`);
    } finally {
      setSavingUser(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setProvisionStatus('Creating user account in DynamoDB smartretailx-user-profiles...');
    try {
      const data = await apiRequest<{ status: string; message?: string }>('/users', {
        method: 'POST',
        body: JSON.stringify({
          email: newEmail,
          password: newPassword,
          fullName: newName,
          roleGroup: newRoleGroup
        })
      });

      if (data.status === 'SUCCESS') {
        setProvisionStatus(`✅ User ${newEmail} created in DynamoDB under group [${newRoleGroup}]!`);
        fetchUsers();
        setTimeout(() => {
          setShowProvisionModal(false);
          setProvisionStatus('');
          setNewEmail('');
          setNewName('');
        }, 1500);
      } else {
        setProvisionStatus(`❌ Error: ${data.message || 'Failed to create user'}`);
      }
    } catch (err: any) {
      setProvisionStatus(`❌ Error: ${err.message || 'Failed to create user'}`);
    }
  };

  const getRoleBadgeStyle = (role: string) => {
    switch (role) {
      case 'StoreAdmin':
        return 'bg-[#1b5e3b] text-[#92d5a9]';
      case 'WarehouseStaff':
        return 'bg-[#ffdcc3] text-[#6e3900]';
      case 'DeliveryStaff':
        return 'bg-[#365d00] text-[#9ed85c]';
      case 'Customer':
      default:
        return 'bg-[#e2e3e1] text-[#404942]';
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.fullName.toLowerCase().includes(search.toLowerCase()) ||
      u.role.toLowerCase().includes(search.toLowerCase());

    if (!matchesSearch) return false;

    if (activeTab === 'Store Admins') return u.role === 'StoreAdmin';
    if (activeTab === 'Warehouse Staff') return u.role === 'WarehouseStaff';
    if (activeTab === 'Delivery Drivers') return u.role === 'DeliveryStaff';
    if (activeTab === 'Customers') return u.role === 'Customer';
    return true;
  });

  const countByRole = (roleName: string) => users.filter((u) => u.role === roleName).length;

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#f7f8f6] font-sans pb-12">
      <PageHeader
        eyebrowIcon={Users}
        eyebrow="Access & Governance"
        title="User & Account Management"
        subtitle="Manage Local DynamoDB RBAC Users, Customer Accounts, and Staff Credentials"
        search={{
          value: search,
          onChange: setSearch,
          placeholder: 'Search users by name, email, or role...'
        }}
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={fetchUsers}
              className="px-3 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-xs font-bold flex items-center gap-1.5 hover:bg-slate-50 transition-all cursor-pointer shadow-xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              onClick={() => setShowProvisionModal(true)}
              className="px-4 py-2 bg-[#004527] hover:bg-[#1b5e3b] text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4 text-[#aef2c4]" />
              Provision Staff Account
            </button>
          </div>
        }
      />

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 py-6 w-full space-y-6">
        {/* Stat Cards Overview */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon={Users}
            iconBg="#e2e3e1"
            iconFg="#004527"
            label="Total Accounts"
            value={String(users.length)}
            helperText="smartretailx-user-profiles"
          />
          <StatCard
            icon={Zap}
            iconBg="#b9f474"
            iconFg="#0f2000"
            label="Store Admins"
            value={String(countByRole('StoreAdmin'))}
            helperText="Full Governance"
          />
          <StatCard
            icon={Clock}
            iconBg="#e2e3e1"
            iconFg="#404942"
            label="Warehouse & Drivers"
            value={String(countByRole('WarehouseStaff') + countByRole('DeliveryStaff'))}
            helperText="Operations Fleet"
          />
          <StatCard
            icon={TrendingUp}
            iconBg="#e2e3e1"
            iconFg="#004527"
            label="Registered Customers"
            value={String(countByRole('Customer'))}
            helperText="Self-Registered Users"
          />
        </div>

        {/* Tab Filter & Table Controls */}
        <div className="bg-white rounded-2xl border border-[#e4e6e2] shadow-xs overflow-hidden">
          <div className="p-4 border-b border-[#e4e6e2] flex flex-wrap items-center justify-between gap-4 bg-slate-50/50">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
              {['All Users', 'Store Admins', 'Warehouse Staff', 'Delivery Drivers', 'Customers'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                    activeTab === tab
                      ? 'bg-[#004527] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-200/60'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="text-xs font-bold text-slate-500">
              Showing {filteredUsers.length} of {users.length} accounts in DynamoDB
            </div>
          </div>

          {/* User Accounts Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100/80 text-slate-700 font-extrabold border-b border-[#e4e6e2] uppercase tracking-wider text-[10px]">
                  <th className="py-3.5 px-6">User Account & Email</th>
                  <th className="py-3.5 px-4">Assigned Role</th>
                  <th className="py-3.5 px-4">DynamoDB Status</th>
                  <th className="py-3.5 px-4">User ID / Created</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e4e6e2]">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-500 font-bold">
                      <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#004527] mb-2" />
                      Fetching live user accounts from DynamoDB...
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-500 font-bold">
                      No user accounts found matching your filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => (
                    <tr key={u.id || u.user_id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-[#004527] text-white flex items-center justify-center font-extrabold text-xs shadow-xs uppercase">
                            {u.fullName.substring(0, 2)}
                          </div>
                          <div>
                            <p className="font-extrabold text-slate-900">{u.fullName}</p>
                            <p className="text-[11px] font-mono text-slate-500">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`px-3 py-1 rounded-full text-[11px] font-extrabold ${getRoleBadgeStyle(u.role)}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className="inline-flex items-center gap-1.5 text-emerald-700 font-bold text-[11px]">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                          {u.status || u.account_status || 'ACTIVE'}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-slate-600 font-medium">
                        <span className="font-mono text-slate-900 font-bold block">{u.user_id || u.id}</span>
                        <span className="text-[11px] text-slate-400">
                          {u.createdAt || u.created_at ? new Date(u.createdAt || u.created_at || '').toLocaleDateString() : 'Active'}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <button
                          onClick={() => handleOpenDetailModal(u)}
                          className="px-3 py-1.5 bg-[#004527]/10 hover:bg-[#004527] hover:text-white text-[#004527] rounded-lg font-bold transition-all cursor-pointer inline-flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" /> View & Edit Details
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* User Details Inspector & Edit Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-6 border border-slate-200 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs text-slate-400 font-mono">DynamoDB Record: {selectedUser.user_id || selectedUser.id}</span>
                <h3 className="text-xl font-black text-[#004527] flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#004527]" /> User Profile & Address Inspector
                </h3>
              </div>
              <button
                onClick={() => setSelectedUser(null)}
                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateUserProfile} className="space-y-6">
              
              {/* Account Identity & Contact */}
              <div className="space-y-4">
                <h4 className="font-extrabold text-xs text-[#004527] uppercase tracking-wider">Account Credentials</h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">First Name</label>
                    <input
                      type="text"
                      required
                      value={editFirstName}
                      onChange={(e) => setEditFirstName(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#004527]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Last Name</label>
                    <input
                      type="text"
                      required
                      value={editLastName}
                      onChange={(e) => setEditLastName(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#004527]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono focus:outline-none focus:ring-2 focus:ring-[#004527]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Phone Number</label>
                    <input
                      type="text"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      placeholder="+94771234567"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#004527]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">System Role</label>
                    <select
                      value={editRole}
                      onChange={(e) => setEditRole(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#004527]"
                    >
                      <option value="Customer">Customer</option>
                      <option value="StoreAdmin">StoreAdmin</option>
                      <option value="WarehouseStaff">WarehouseStaff</option>
                      <option value="DeliveryStaff">DeliveryStaff</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Account Status</label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#004527]"
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="SUSPENDED">SUSPENDED</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Default Address Section */}
              <div className="space-y-4 pt-2 border-t border-slate-100">
                <h4 className="font-extrabold text-xs text-[#004527] uppercase tracking-wider flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#004527]" /> Saved Shipping Address
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">Street Address</label>
                    <input
                      type="text"
                      value={editLine1}
                      onChange={(e) => setEditLine1(e.target.value)}
                      placeholder="e.g. 25 Lake Road"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#004527]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">City</label>
                    <input
                      type="text"
                      value={editCity}
                      onChange={(e) => setEditCity(e.target.value)}
                      placeholder="Kandy"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#004527]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Province</label>
                    <input
                      type="text"
                      value={editProvince}
                      onChange={(e) => setEditProvince(e.target.value)}
                      placeholder="Central Province"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#004527]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Postal Code</label>
                    <input
                      type="text"
                      value={editPostalCode}
                      onChange={(e) => setEditPostalCode(e.target.value)}
                      placeholder="20000"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#004527]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Country</label>
                    <input
                      type="text"
                      value={editCountry}
                      onChange={(e) => setEditCountry(e.target.value)}
                      placeholder="Sri Lanka"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#004527]"
                    />
                  </div>
                </div>
              </div>

              {saveStatusMsg && (
                <div className="p-3 bg-slate-100 text-xs font-bold rounded-xl text-[#004527]">
                  {saveStatusMsg}
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedUser(null)}
                  className="px-5 py-2.5 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-200 transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingUser}
                  className="px-6 py-2.5 bg-[#004527] text-white rounded-xl text-xs font-extrabold hover:bg-[#1b5e3b] transition-all cursor-pointer shadow-md flex items-center gap-1.5 disabled:opacity-50"
                >
                  {savingUser ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  {savingUser ? 'Updating...' : 'Save User Changes to DB'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Provision Staff Modal */}
      {showProvisionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-slate-200">
            <h3 className="text-lg font-black text-[#004527]">Provision Staff / Driver Account</h3>
            <p className="text-xs text-slate-600">
              Create an operational staff account directly in local DynamoDB table smartretailx-user-profiles.
            </p>

            <form onSubmit={handleCreateUser} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Marcus Vance"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#004527]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Work Email</label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="staff@smartretailx.io"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#004527]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Assigned Role Group</label>
                <select
                  value={newRoleGroup}
                  onChange={(e) => setNewRoleGroup(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#004527] bg-white"
                >
                  <option value="WarehouseStaff">Warehouse Staff (Fulfillment & Packing)</option>
                  <option value="DeliveryStaff">Delivery Driver (Fleet & Logistics)</option>
                  <option value="StoreAdmin">Store Admin (Full Governance)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Initial Password</label>
                <input
                  type="text"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-[#004527]"
                />
              </div>

              {provisionStatus && (
                <div className="p-3 bg-slate-100 text-xs font-bold rounded-lg text-slate-800 break-words">
                  {provisionStatus}
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowProvisionModal(false)}
                  className="flex-1 py-2.5 bg-slate-100 text-slate-700 rounded-lg text-xs font-bold hover:bg-slate-200 transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-[#004527] text-white rounded-lg text-xs font-bold hover:bg-[#1b5e3b] transition-all cursor-pointer shadow-xs"
                >
                  Create & Confirm User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
