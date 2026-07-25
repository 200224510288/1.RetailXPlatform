'use client';

import { useState } from 'react';
import {
  Users,
  Zap,
  Clock,
  TrendingUp,
  Search,
  Filter,
  Download,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Bell,
  Eco,
  Leaf
} from 'lucide-react';

const usersList = [
  {
    id: 'USR-1',
    name: 'Johnathan Doe',
    email: 'j.doe@smartretailx.com',
    avatarText: 'JD',
    role: 'Admin',
    permissions: 'Inventory, Pricing, Users',
    status: 'Active',
    lastActivity: '2 mins ago',
    device: 'Chrome / macOS',
    roleCategory: 'Admins',
    badgeStyle: 'bg-[#1b5e3b] text-[#92d5a9]'
  },
  {
    id: 'USR-2',
    name: 'Marcus Vane',
    email: 'm.vane@logistics.net',
    avatarImg: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    role: 'Warehouse',
    permissions: 'Picking, QC, Packing',
    status: 'Active',
    lastActivity: '1 hour ago',
    device: 'Handheld / Android',
    roleCategory: 'Warehouse',
    badgeStyle: 'bg-[#ffdcc3] text-[#6e3900]'
  },
  {
    id: 'USR-3',
    name: 'Sarah Little',
    email: 's.little@gmail.com',
    avatarText: 'SL',
    role: 'Customer',
    permissions: 'Buying, Reviews',
    status: 'Idle',
    lastActivity: '3 days ago',
    device: 'Mobile App / iOS',
    roleCategory: 'Customer',
    badgeStyle: 'bg-[#e2e3e1] text-[#404942]'
  },
  {
    id: 'USR-4',
    name: 'Alex Rivera',
    email: 'a.rivera@delivery.com',
    avatarImg: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    role: 'Delivery',
    permissions: 'Logistics, Mapping, Signoff',
    status: 'Active',
    lastActivity: 'Now',
    device: 'In Transit / FleetApp',
    roleCategory: 'Delivery',
    badgeStyle: 'bg-[#365d00] text-[#9ed85c]'
  }
];

export default function UserManagementPage() {
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('All Users');

  const filteredUsers = usersList.filter((usr) => {
    const matchesSearch =
      usr.name.toLowerCase().includes(search.toLowerCase()) ||
      usr.email.toLowerCase().includes(search.toLowerCase()) ||
      usr.role.toLowerCase().includes(search.toLowerCase());

    if (activeTab === 'All Users') return matchesSearch;
    if (activeTab === 'Admins') return matchesSearch && usr.role === 'Admin';
    if (activeTab === 'Warehouse') return matchesSearch && usr.role === 'Warehouse';
    if (activeTab === 'Delivery') return matchesSearch && usr.role === 'Delivery';
    return matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#f7f8f6] text-[#191c1b] font-sans pb-16">
      
      {/* Header / Top Bar */}
      <header className="h-20 flex justify-between items-center w-full px-6 lg:px-12 bg-white border-b border-[#bfc9bf]/30 sticky top-0 z-30 shadow-xs">
        <div className="flex items-center gap-6">
          <h2 className="text-2xl font-extrabold text-[#004527] tracking-tight">User Management</h2>
          <div className="hidden lg:flex items-center gap-2 px-4 py-2 bg-[#f3f4f2] rounded-full border border-[#bfc9bf]/50 focus-within:border-[#004527] focus-within:ring-2 focus-within:ring-[#004527]/20 transition-all">
            <Search className="w-4 h-4 text-[#707971]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email or role..."
              className="bg-transparent border-none outline-none text-xs w-64 text-[#191c1b] placeholder-[#707971]"
            />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3.5 py-1.5 bg-[#b9f474] text-[#0f2000] rounded-lg text-xs font-bold shadow-xs">
            <Leaf className="w-4 h-4 fill-current text-[#0f2000]" />
            <span>System Status: Optimal</span>
          </div>
          <button className="w-10 h-10 flex items-center justify-center text-[#404942] hover:bg-[#e2e3e1] rounded-full transition-all cursor-pointer relative">
            <Bell className="w-5 h-5" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-[#ba1a1a] rounded-full ring-2 ring-white"></span>
          </button>
        </div>
      </header>

      {/* Content Area */}
      <div className="p-6 lg:p-12 max-w-7xl mx-auto space-y-8">
        
        {/* Quick Stats Bento */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          
          <div className="bg-white p-6 rounded-xl border border-[#bfc9bf]/30 shadow-xs flex flex-col justify-between h-32 hover:-translate-y-0.5 transition-all">
            <div className="flex justify-between items-start">
              <span className="text-xs font-bold text-[#707971] uppercase tracking-wider">Total Users</span>
              <Users className="w-5 h-5 text-[#004527]" />
            </div>
            <p className="text-3xl font-extrabold text-[#191c1b] font-mono">12,842</p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-[#bfc9bf]/30 shadow-xs flex flex-col justify-between h-32 hover:-translate-y-0.5 transition-all">
            <div className="flex justify-between items-start">
              <span className="text-xs font-bold text-[#707971] uppercase tracking-wider">Active Now</span>
              <Zap className="w-5 h-5 text-[#264400]" />
            </div>
            <p className="text-3xl font-extrabold text-[#191c1b] font-mono">1,405</p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-[#bfc9bf]/30 border-l-4 border-l-[#904d00] shadow-xs flex flex-col justify-between h-32 hover:-translate-y-0.5 transition-all">
            <div className="flex justify-between items-start">
              <span className="text-xs font-bold text-[#707971] uppercase tracking-wider">Pending Roles</span>
              <Clock className="w-5 h-5 text-[#904d00]" />
            </div>
            <p className="text-3xl font-extrabold text-[#191c1b] font-mono">24</p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-[#bfc9bf]/30 shadow-xs flex flex-col justify-between h-32 hover:-translate-y-0.5 transition-all">
            <div className="flex justify-between items-start">
              <span className="text-xs font-bold text-[#707971] uppercase tracking-wider">Growth</span>
              <TrendingUp className="w-5 h-5 text-[#1b5e3b]" />
            </div>
            <p className="text-3xl font-extrabold text-[#191c1b] font-mono">+12.4%</p>
          </div>

        </div>

        {/* Main Table Section */}
        <div className="bg-white rounded-xl border border-[#bfc9bf]/30 shadow-xs overflow-hidden">
          
          <div className="px-6 py-4 border-b border-[#bfc9bf]/30 flex flex-wrap justify-between items-center gap-4">
            
            <div className="flex items-center gap-2">
              {['All Users', 'Admins', 'Warehouse', 'Delivery'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    activeTab === tab
                      ? 'bg-[#004527] text-white shadow-xs'
                      : 'text-[#404942] hover:bg-[#e2e3e1]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => alert('Filter options opened')}
                className="flex items-center gap-2 px-4 py-2 border border-[#bfc9bf]/50 rounded-lg text-xs font-bold text-[#404942] hover:bg-[#f3f4f2] transition-colors cursor-pointer"
              >
                <Filter className="w-4 h-4" />
                Filter
              </button>

              <button
                onClick={() => alert('Exporting Users CSV...')}
                className="flex items-center gap-2 px-4 py-2 border border-[#bfc9bf]/50 rounded-lg text-xs font-bold text-[#404942] hover:bg-[#f3f4f2] transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Export CSV
              </button>
            </div>

          </div>

          {/* Table Content */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#f3f4f2] border-b border-[#bfc9bf]/30 text-xs font-bold text-[#707971] uppercase tracking-wider">
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Role & Permissions</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Last Activity</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#bfc9bf]/20 text-xs font-medium">
                {filteredUsers.map((usr) => (
                  <tr key={usr.id} className="hover:bg-[#f3f4f2]/50 transition-colors">
                    
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        {usr.avatarImg ? (
                          <img
                            src={usr.avatarImg}
                            alt={usr.name}
                            className="w-10 h-10 rounded-full object-cover border border-[#bfc9bf]/30"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-[#ffdcc3] text-[#2f1500] flex items-center justify-center font-bold">
                            {usr.avatarText}
                          </div>
                        )}
                        <div>
                          <p className="font-bold text-sm text-[#191c1b]">{usr.name}</p>
                          <p className="text-xs font-mono text-[#707971]">{usr.email}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-5">
                      <div className="flex flex-col gap-1">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold w-fit ${usr.badgeStyle}`}>
                          {usr.role}
                        </span>
                        <p className="text-[11px] text-[#707971]">{usr.permissions}</p>
                      </div>
                    </td>

                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${usr.status === 'Active' ? 'bg-[#264400]' : 'bg-[#707971]'}`}></div>
                        <span className="font-bold text-[#191c1b]">{usr.status}</span>
                      </div>
                    </td>

                    <td className="px-6 py-5">
                      <p className="font-bold text-[#191c1b]">{usr.lastActivity}</p>
                      <p className="text-[11px] text-[#707971]">{usr.device}</p>
                    </td>

                    <td className="px-6 py-5 text-right">
                      <button
                        onClick={() => alert(`Actions menu for ${usr.name}`)}
                        className="p-2 hover:bg-[#e2e3e1] rounded-full transition-all text-[#707971] cursor-pointer"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-6 py-4 border-t border-[#bfc9bf]/30 flex justify-between items-center bg-[#f3f4f2]/30 text-xs">
            <p className="font-bold text-[#707971]">Showing 1 to 10 of 12,842 users</p>
            <div className="flex items-center gap-1">
              <button
                disabled
                className="p-2 hover:bg-[#e2e3e1] rounded-lg transition-all text-[#707971] disabled:opacity-30 cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button className="px-3 py-1 bg-[#004527] text-white rounded-lg font-bold">1</button>
              <button className="px-3 py-1 text-[#404942] hover:bg-[#e2e3e1] rounded-lg font-bold">2</button>
              <button className="px-3 py-1 text-[#404942] hover:bg-[#e2e3e1] rounded-lg font-bold">3</button>
              <button className="p-2 hover:bg-[#e2e3e1] rounded-lg transition-all text-[#404942] cursor-pointer">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
