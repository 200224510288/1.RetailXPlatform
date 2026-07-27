'use client';

import React, { useState, useEffect } from 'react';
import { apiRequest } from '@/lib/api-client';
import {
  DollarSign,
  FileText,
  CreditCard,
  RefreshCw,
  TrendingUp,
  Download,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Database,
  Radio,
  ArrowUpRight,
  ArrowDownLeft,
  CornerUpLeft,
  Calendar,
  User,
  Package
} from 'lucide-react';

interface SqlTransaction {
  transaction_id: string;
  order_id: string;
  customer_id: string;
  amount: number;
  currency: string;
  payment_status: string;
  payment_method: string;
  gateway_name: string;
  created_at: string;
}

interface SqlInvoice {
  invoice_id: string;
  invoice_number: string;
  order_id: string;
  customer_id: string;
  subtotal: number;
  total_amount: number;
  currency: string;
  invoice_status: string;
  generated_at: string;
  created_at: string;
}

interface SqlLedger {
  ledger_entry_id: string;
  order_id: string;
  entry_type: string;
  direction: string;
  amount: number;
  currency: string;
  description: string;
  created_at: string;
}

interface SqlRefund {
  refund_id: string;
  order_id: string;
  refund_amount: number;
  refund_reason: string;
  refund_status: string;
  requested_by: string;
  completed_at: string;
  created_at: string;
}

interface SqlOutboxEvent {
  event_id: string;
  aggregate_id: string;
  event_type: string;
  topic_name: string;
  event_status: string;
  created_at: string;
  published_at: string;
}

export default function AdminFinancePage() {
  const [activeTab, setActiveTab] = useState<'invoices' | 'transactions' | 'ledger' | 'refunds' | 'outbox'>('invoices');
  const [loading, setLoading] = useState<boolean>(true);

  const [invoices, setInvoices] = useState<SqlInvoice[]>([]);
  const [transactions, setTransactions] = useState<SqlTransaction[]>([]);
  const [ledger, setLedger] = useState<SqlLedger[]>([]);
  const [refunds, setRefunds] = useState<SqlRefund[]>([]);
  const [outbox, setOutbox] = useState<SqlOutboxEvent[]>([]);

  const [selectedInvoice, setSelectedInvoice] = useState<SqlInvoice | null>(null);

  const fetchFinanceData = async () => {
    setLoading(true);
    try {
      const [invRes, txnRes, ledRes, refRes, outRes] = await Promise.all([
        apiRequest<{ invoices: SqlInvoice[] }>('/payments/sql/invoices').catch(() => ({ invoices: [] })),
        apiRequest<{ transactions: SqlTransaction[] }>('/payments/sql/transactions').catch(() => ({ transactions: [] })),
        apiRequest<{ ledger: SqlLedger[] }>('/payments/sql/ledger').catch(() => ({ ledger: [] })),
        apiRequest<{ refunds: SqlRefund[] }>('/payments/sql/refunds').catch(() => ({ refunds: [] })),
        apiRequest<{ outbox: SqlOutboxEvent[] }>('/payments/sql/outbox').catch(() => ({ outbox: [] }))
      ]);

      setInvoices(invRes.invoices || []);
      setTransactions(txnRes.transactions || []);
      setLedger(ledRes.ledger || []);
      setRefunds(refRes.refunds || []);
      setOutbox(outRes.outbox || []);
    } catch (err) {
      console.error('Error loading finance data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFinanceData();
  }, []);

  const totalRevenue = ledger
    .filter((l) => l.direction === 'CREDIT')
    .reduce((sum, l) => sum + Number(l.amount || 0), 0);

  const totalRefunded = ledger
    .filter((l) => l.direction === 'DEBIT')
    .reduce((sum, l) => sum + Number(l.amount || 0), 0);

  const handlePrintInvoice = (inv: SqlInvoice) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>Tax Invoice ${inv.invoice_number}</title>
          <style>
            body { font-family: sans-serif; padding: 40px; color: #1e293b; max-width: 800px; margin: 0 auto; }
            .header { display: flex; justify-content: space-between; border-b: 2px solid #004527; padding-bottom: 20px; }
            .title { color: #004527; font-size: 24px; font-weight: bold; }
            .box { background: #f8fafc; padding: 20px; border-radius: 12px; margin: 20px 0; border: 1px solid #e2e8f0; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { padding: 12px; border-bottom: 1px solid #e2e8f0; text-align: left; }
            th { background: #f1f5f9; font-size: 12px; text-transform: uppercase; color: #475569; }
            .total { text-align: right; font-size: 18px; font-weight: bold; color: #004527; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="title">SmartRetailX Supermarket</div>
              <p style="margin: 4px 0; font-size: 12px; color: #64748b;">Official Tax Invoice & Audit Receipt</p>
            </div>
            <div style="text-align: right;">
              <h3 style="margin: 0;">${inv.invoice_number}</h3>
              <p style="margin: 4px 0; font-size: 12px; color: #64748b;">Date: ${new Date(inv.created_at || Date.now()).toLocaleDateString()}</p>
            </div>
          </div>

          <div class="box">
            <p><strong>Order ID:</strong> ${inv.order_id}</p>
            <p><strong>Customer ID:</strong> ${inv.customer_id}</p>
            <p><strong>Invoice Status:</strong> <span style="color: #16a34a; font-weight: bold;">${inv.invoice_status}</span></p>
            <p><strong>PostgreSQL Record UUID:</strong> ${inv.invoice_id}</p>
          </div>

          <table>
            <thead>
              <tr>
                <th>Description</th>
                <th>Currency</th>
                <th style="text-align: right;">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Subtotal Produce & Goods</td>
                <td>${inv.currency || 'USD'}</td>
                <td style="text-align: right;">$${Number(inv.subtotal || inv.total_amount - 2.99).toFixed(2)}</td>
              </tr>
              <tr>
                <td>Cold-Chain Delivery & Micro-Hub Logistics</td>
                <td>${inv.currency || 'USD'}</td>
                <td style="text-align: right;">$2.99</td>
              </tr>
            </tbody>
          </table>

          <div class="total">
            Total Paid: $${Number(inv.total_amount).toFixed(2)} ${inv.currency || 'USD'}
          </div>

          <p style="margin-top: 40px; text-align: center; font-size: 11px; color: #94a3b8;">
            Generated from local PostgreSQL Database Table smartretailx_db.invoices
          </p>
          <script>window.print();</script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="min-h-screen bg-[#f3f4f2] text-slate-900 font-sans p-4 sm:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-bold mb-2 border border-blue-200">
            <Database className="w-3.5 h-3.5" />
            <span>Live PostgreSQL Database Sync (smartretailx_db)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#004527]">
            Admin Financial & Invoices Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time tax invoices, financial ledger, payment audits, and Kafka outbox stream directly from PostgreSQL
          </p>
        </div>

        <button
          onClick={fetchFinanceData}
          className="px-4 py-2.5 bg-[#004527] text-white rounded-xl text-xs font-extrabold shadow-sm hover:bg-[#1b5e3b] transition-all flex items-center gap-2 cursor-pointer self-start md:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh SQL Data
        </button>
      </div>

      {/* Financial Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex justify-between items-center text-slate-500">
            <span className="text-xs font-extrabold uppercase tracking-wider">Total Net Revenue</span>
            <DollarSign className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="text-2xl font-black font-mono text-[#004527]">
            ${(totalRevenue - totalRefunded).toFixed(2)}
          </div>
          <span className="text-[11px] text-slate-400 block font-medium">Synced from PostgreSQL financial_ledger</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex justify-between items-center text-slate-500">
            <span className="text-xs font-extrabold uppercase tracking-wider">Tax Invoices Issued</span>
            <FileText className="w-5 h-5 text-blue-600" />
          </div>
          <div className="text-2xl font-black font-mono text-slate-900">{invoices.length}</div>
          <span className="text-[11px] text-slate-400 block font-medium">Stored in PostgreSQL invoices table</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex justify-between items-center text-slate-500">
            <span className="text-xs font-extrabold uppercase tracking-wider">Processed Refunds</span>
            <CornerUpLeft className="w-5 h-5 text-red-600" />
          </div>
          <div className="text-2xl font-black font-mono text-red-600">${totalRefunded.toFixed(2)}</div>
          <span className="text-[11px] text-slate-400 block font-medium">Recorded in PostgreSQL refunds table</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex justify-between items-center text-slate-500">
            <span className="text-xs font-extrabold uppercase tracking-wider">Kafka Outbox Events</span>
            <Radio className="w-5 h-5 text-amber-600 animate-pulse" />
          </div>
          <div className="text-2xl font-black font-mono text-amber-600">{outbox.length}</div>
          <span className="text-[11px] text-slate-400 block font-medium">Streamed via payment_outbox_events</span>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto pb-2">
        <button
          onClick={() => setActiveTab('invoices')}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'invoices'
              ? 'bg-[#004527] text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <FileText className="w-4 h-4" /> Tax Invoices ({invoices.length})
        </button>

        <button
          onClick={() => setActiveTab('transactions')}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'transactions'
              ? 'bg-[#004527] text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <CreditCard className="w-4 h-4" /> Transactions Audit ({transactions.length})
        </button>

        <button
          onClick={() => setActiveTab('ledger')}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'ledger'
              ? 'bg-[#004527] text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <TrendingUp className="w-4 h-4" /> Financial Ledger ({ledger.length})
        </button>

        <button
          onClick={() => setActiveTab('refunds')}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'refunds'
              ? 'bg-[#004527] text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <CornerUpLeft className="w-4 h-4" /> Refunds Log ({refunds.length})
        </button>

        <button
          onClick={() => setActiveTab('outbox')}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'outbox'
              ? 'bg-[#004527] text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Radio className="w-4 h-4" /> Kafka Outbox Stream ({outbox.length})
        </button>
      </div>

      {/* Tab Contents */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs min-h-[400px]">
        {loading ? (
          <div className="py-20 text-center text-slate-400 space-y-3">
            <RefreshCw className="w-8 h-8 animate-spin mx-auto text-[#004527]" />
            <p className="text-xs font-bold">Querying PostgreSQL Database smartretailx_db...</p>
          </div>
        ) : (
          <>
            {/* Tab 1: Tax Invoices */}
            {activeTab === 'invoices' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                  <h3 className="text-base font-extrabold text-[#004527]">
                    PostgreSQL Tax Invoices Table (invoices)
                  </h3>
                  <span className="text-xs text-slate-400 font-mono">Showing {invoices.length} invoices</span>
                </div>

                {invoices.length === 0 ? (
                  <p className="py-12 text-center text-slate-400 text-xs">No invoice records found in PostgreSQL table invoices.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-400 uppercase font-extrabold text-[10px] tracking-wider">
                          <th className="py-3 px-2">Invoice Number</th>
                          <th className="py-3 px-2">Order ID</th>
                          <th className="py-3 px-2">Customer ID</th>
                          <th className="py-3 px-2">Total Amount</th>
                          <th className="py-3 px-2">Status</th>
                          <th className="py-3 px-2">Created At</th>
                          <th className="py-3 px-2 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {invoices.map((inv) => (
                          <tr key={inv.invoice_id} className="hover:bg-slate-50 transition-colors">
                            <td className="py-3 px-2 font-mono font-extrabold text-[#004527]">{inv.invoice_number}</td>
                            <td className="py-3 px-2 font-mono font-bold text-slate-700">{inv.order_id}</td>
                            <td className="py-3 px-2 text-slate-600">{inv.customer_id}</td>
                            <td className="py-3 px-2 font-mono font-extrabold text-slate-900">${Number(inv.total_amount).toFixed(2)}</td>
                            <td className="py-3 px-2">
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300">
                                {inv.invoice_status}
                              </span>
                            </td>
                            <td className="py-3 px-2 text-slate-400 text-[11px]">{new Date(inv.created_at || Date.now()).toLocaleString()}</td>
                            <td className="py-3 px-2 text-right">
                              <button
                                onClick={() => handlePrintInvoice(inv)}
                                className="px-3 py-1.5 bg-[#004527] text-white rounded-lg font-bold text-[11px] hover:bg-[#1b5e3b] transition-all inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Download className="w-3.5 h-3.5" /> PDF
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Tab 2: Transactions Audit */}
            {activeTab === 'transactions' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                  <h3 className="text-base font-extrabold text-[#004527]">
                    PostgreSQL Payment Transactions Table (payment_transactions)
                  </h3>
                  <span className="text-xs text-slate-400 font-mono">Showing {transactions.length} records</span>
                </div>

                {transactions.length === 0 ? (
                  <p className="py-12 text-center text-slate-400 text-xs">No transactions found in PostgreSQL table payment_transactions.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-400 uppercase font-extrabold text-[10px] tracking-wider">
                          <th className="py-3 px-2">Transaction UUID</th>
                          <th className="py-3 px-2">Order ID</th>
                          <th className="py-3 px-2">Customer</th>
                          <th className="py-3 px-2">Amount</th>
                          <th className="py-3 px-2">Method</th>
                          <th className="py-3 px-2">Status</th>
                          <th className="py-3 px-2">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {transactions.map((t) => (
                          <tr key={t.transaction_id} className="hover:bg-slate-50 transition-colors">
                            <td className="py-3 px-2 font-mono text-[11px] text-slate-500 truncate max-w-[140px]" title={t.transaction_id}>
                              {t.transaction_id}
                            </td>
                            <td className="py-3 px-2 font-mono font-bold text-[#004527]">{t.order_id}</td>
                            <td className="py-3 px-2 text-slate-600">{t.customer_id}</td>
                            <td className="py-3 px-2 font-mono font-extrabold text-slate-900">${Number(t.amount).toFixed(2)}</td>
                            <td className="py-3 px-2 text-slate-700 font-bold uppercase">{t.payment_method}</td>
                            <td className="py-3 px-2">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                                  t.payment_status === 'PAID'
                                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                    : 'bg-red-100 text-red-800 border border-red-300'
                                }`}
                              >
                                {t.payment_status}
                              </span>
                            </td>
                            <td className="py-3 px-2 text-slate-400 text-[11px]">{new Date(t.created_at || Date.now()).toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Tab 3: Financial Ledger */}
            {activeTab === 'ledger' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                  <h3 className="text-base font-extrabold text-[#004527]">
                    PostgreSQL Financial Ledger Table (financial_ledger)
                  </h3>
                  <span className="text-xs text-slate-400 font-mono">Double-Entry Accounting Log ({ledger.length} entries)</span>
                </div>

                {ledger.length === 0 ? (
                  <p className="py-12 text-center text-slate-400 text-xs">No ledger entries found in PostgreSQL table financial_ledger.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-400 uppercase font-extrabold text-[10px] tracking-wider">
                          <th className="py-3 px-2">Entry Type</th>
                          <th className="py-3 px-2">Direction</th>
                          <th className="py-3 px-2">Order ID</th>
                          <th className="py-3 px-2">Amount</th>
                          <th className="py-3 px-2">Description</th>
                          <th className="py-3 px-2">Recorded At</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {ledger.map((l) => (
                          <tr key={l.ledger_entry_id} className="hover:bg-slate-50 transition-colors">
                            <td className="py-3 px-2 font-bold text-slate-800 uppercase">{l.entry_type}</td>
                            <td className="py-3 px-2">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold inline-flex items-center gap-1 ${
                                  l.direction === 'CREDIT'
                                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                    : 'bg-red-100 text-red-800 border border-red-300'
                                }`}
                              >
                                {l.direction === 'CREDIT' ? <ArrowDownLeft className="w-3 h-3 text-emerald-600" /> : <ArrowUpRight className="w-3 h-3 text-red-600" />}
                                {l.direction}
                              </span>
                            </td>
                            <td className="py-3 px-2 font-mono text-slate-700">{l.order_id || 'N/A'}</td>
                            <td className="py-3 px-2 font-mono font-extrabold text-slate-900">${Number(l.amount).toFixed(2)}</td>
                            <td className="py-3 px-2 text-slate-600 max-w-xs truncate">{l.description}</td>
                            <td className="py-3 px-2 text-slate-400 text-[11px]">{new Date(l.created_at || Date.now()).toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Tab 4: Refunds Log */}
            {activeTab === 'refunds' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                  <h3 className="text-base font-extrabold text-[#004527]">
                    PostgreSQL Refunds Table (refunds)
                  </h3>
                  <span className="text-xs text-slate-400 font-mono">Showing {refunds.length} refunds</span>
                </div>

                {refunds.length === 0 ? (
                  <p className="py-12 text-center text-slate-400 text-xs">No refund entries found in PostgreSQL table refunds.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-400 uppercase font-extrabold text-[10px] tracking-wider">
                          <th className="py-3 px-2">Refund ID</th>
                          <th className="py-3 px-2">Order ID</th>
                          <th className="py-3 px-2">Refund Amount</th>
                          <th className="py-3 px-2">Reason</th>
                          <th className="py-3 px-2">Status</th>
                          <th className="py-3 px-2">Requested By</th>
                          <th className="py-3 px-2">Completed At</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {refunds.map((r) => (
                          <tr key={r.refund_id} className="hover:bg-slate-50 transition-colors">
                            <td className="py-3 px-2 font-mono text-[11px] text-slate-500 truncate max-w-[120px]" title={r.refund_id}>
                              {r.refund_id}
                            </td>
                            <td className="py-3 px-2 font-mono font-bold text-red-700">{r.order_id}</td>
                            <td className="py-3 px-2 font-mono font-extrabold text-red-600">${Number(r.refund_amount).toFixed(2)}</td>
                            <td className="py-3 px-2 text-slate-600 italic max-w-xs truncate">{r.refund_reason || 'Customer request'}</td>
                            <td className="py-3 px-2">
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300">
                                {r.refund_status}
                              </span>
                            </td>
                            <td className="py-3 px-2 text-slate-700 font-bold">{r.requested_by || 'Customer'}</td>
                            <td className="py-3 px-2 text-slate-400 text-[11px]">{new Date(r.completed_at || r.created_at || Date.now()).toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Tab 5: Kafka Outbox Stream */}
            {activeTab === 'outbox' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                  <h3 className="text-base font-extrabold text-[#004527]">
                    PostgreSQL Kafka Outbox Table (payment_outbox_events)
                  </h3>
                  <span className="text-xs text-slate-400 font-mono">Transactional Outbox Stream ({outbox.length} events)</span>
                </div>

                {outbox.length === 0 ? (
                  <p className="py-12 text-center text-slate-400 text-xs">No events found in PostgreSQL table payment_outbox_events.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-400 uppercase font-extrabold text-[10px] tracking-wider">
                          <th className="py-3 px-2">Event Type</th>
                          <th className="py-3 px-2">Kafka Topic</th>
                          <th className="py-3 px-2">Aggregate ID</th>
                          <th className="py-3 px-2">Status</th>
                          <th className="py-3 px-2">Created At</th>
                          <th className="py-3 px-2">Published At</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {outbox.map((o) => (
                          <tr key={o.event_id} className="hover:bg-slate-50 transition-colors">
                            <td className="py-3 px-2 font-bold text-amber-800">{o.event_type}</td>
                            <td className="py-3 px-2 font-mono text-slate-700">{o.topic_name}</td>
                            <td className="py-3 px-2 font-mono text-slate-500">{o.aggregate_id}</td>
                            <td className="py-3 px-2">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                                  o.event_status === 'PUBLISHED'
                                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                    : 'bg-amber-100 text-amber-800 border border-amber-300'
                                }`}
                              >
                                {o.event_status}
                              </span>
                            </td>
                            <td className="py-3 px-2 text-slate-400 text-[11px]">{new Date(o.created_at || Date.now()).toLocaleString()}</td>
                            <td className="py-3 px-2 text-slate-400 text-[11px]">{o.published_at ? new Date(o.published_at).toLocaleString() : 'Pending'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
