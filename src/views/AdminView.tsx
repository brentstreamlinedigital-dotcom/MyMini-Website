import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Lock,
  LayoutDashboard,
  ShoppingBag,
  Cpu,
  Package,
  Users,
  BarChart3,
  Tag,
  Truck,
  MessageSquare,
  Zap,
  DollarSign,
  Settings,
  RefreshCw,
  LogOut,
  Search,
  CheckCircle2,
  AlertCircle,
  X,
  Download,
} from 'lucide-react';
import { OrderStatusStage } from '../types';
import { SIZE_OPTIONS, FINISH_OPTIONS } from '../data/mockData';
import { EmailStudio } from '../components/admin/EmailStudio';

interface AdminOrder {
  orderNumber: string;
  customerName: string;
  email: string;
  itemTitle: string;
  size: string;
  material: string;
  total: number;
  status: OrderStatusStage;
  paymentStatus?: 'pending' | 'paid' | 'refunded';
  trackingNumber?: string;
  shippingProvider?: string;
  notes?: { text: string; at: string }[];
  createdAt: string;
}

interface AdminTicket {
  id: string;
  name: string;
  email: string;
  phone?: string;
  projectType: string;
  estimatedBudget: string;
  description: string;
  status: 'open' | 'in_progress' | 'resolved';
  createdAt: string;
}

interface AnalyticsSummary {
  views: number;
  configuratorStarts: number;
  ordersCount: number;
  revenue: number;
  countries?: Record<string, number>;
  devices?: { mobile: number; desktop: number };
  daily?: Record<string, number>;
}

type AdminSection =
  | 'overview'
  | 'orders'
  | 'production'
  | 'products'
  | 'customers'
  | 'analytics'
  | 'discounts'
  | 'shipping'
  | 'support'
  | 'automations'
  | 'finance'
  | 'settings';

const NAV_ITEMS: { id: AdminSection; label: string; icon: React.ReactNode }[] = [
  { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
  { id: 'orders', label: 'Orders', icon: <ShoppingBag className="w-4 h-4" /> },
  { id: 'production', label: 'Production', icon: <Cpu className="w-4 h-4" /> },
  { id: 'products', label: 'Products', icon: <Package className="w-4 h-4" /> },
  { id: 'customers', label: 'Customers', icon: <Users className="w-4 h-4" /> },
  { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-4 h-4" /> },
  { id: 'discounts', label: 'Discounts', icon: <Tag className="w-4 h-4" /> },
  { id: 'shipping', label: 'Shipping', icon: <Truck className="w-4 h-4" /> },
  { id: 'support', label: 'Support', icon: <MessageSquare className="w-4 h-4" /> },
  { id: 'automations', label: 'Automations', icon: <Zap className="w-4 h-4" /> },
  { id: 'finance', label: 'Finance', icon: <DollarSign className="w-4 h-4" /> },
  { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
];

const STAGES: { value: OrderStatusStage; label: string }[] = [
  { value: 'photo_received', label: 'Processing Order' },
  { value: 'model_in_progress', label: '3D Sculpting' },
  { value: 'model_approved', label: 'Model Approved' },
  { value: 'in_production', label: '8K Printing' },
  { value: 'quality_check', label: 'QC & Finishing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
];

export const AdminView: React.FC = () => {
  const [password, setPassword] = useState('');
  const [token, setToken] = useState<string>(() => sessionStorage.getItem('mymini_admin_token') || '');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);

  const [section, setSection] = useState<AdminSection>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [ticketTab, setTicketTab] = useState<'open' | 'closed'>('open');
  const [stageFilter, setStageFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [noteInput, setNoteInput] = useState('');
  const [trackingInput, setTrackingInput] = useState('');
  const [carrierInput, setCarrierInput] = useState('');

  const [analytics, setAnalytics] = useState<AnalyticsSummary>({
    views: 0,
    configuratorStarts: 0,
    ordersCount: 0,
    revenue: 0,
  });
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [tickets, setTickets] = useState<AdminTicket[]>([]);

  const fetchDashboard = useCallback(async (authToken: string) => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/dashboard', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.status === 401) {
        sessionStorage.removeItem('mymini_admin_token');
        setToken('');
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data.analytics || { views: 0, configuratorStarts: 0, ordersCount: 0, revenue: 0 });
        setOrders(data.orders || []);
        setTickets(data.tickets || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) fetchDashboard(token);
  }, [token, fetchDashboard]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAuthError(data.error || 'Invalid password');
        return;
      }
      sessionStorage.setItem('mymini_admin_token', password);
      setToken(password);
      setPassword('');
    } catch {
      setAuthError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const patchOrder = async (payload: Record<string, unknown>) => {
    const res = await fetch('/api/admin/orders', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.order) {
        setOrders((prev) => prev.map((o) => (o.orderNumber === data.order.orderNumber ? data.order : o)));
        if (selectedOrder?.orderNumber === data.order.orderNumber) {
          setSelectedOrder(data.order);
        }
      }
    }
  };

  const updateTicketStatus = async (id: string, status: AdminTicket['status']) => {
    const res = await fetch('/api/admin/tickets', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
    }
  };

  const customers = useMemo(() => {
    const map = new Map<
      string,
      { name: string; email: string; ordersCount: number; totalSpent: number; lastOrder: string }
    >();
    orders.forEach((o) => {
      const key = o.email.toLowerCase();
      const existing = map.get(key);
      if (existing) {
        existing.ordersCount += 1;
        existing.totalSpent += o.total || 0;
      } else {
        map.set(key, {
          name: o.customerName,
          email: o.email,
          ordersCount: 1,
          totalSpent: o.total || 0,
          lastOrder: o.createdAt,
        });
      }
    });
    return Array.from(map.values());
  }, [orders]);

  const exportOrdersCsv = () => {
    const rows = [
      ['OrderNumber', 'Customer', 'Email', 'Item', 'Size', 'Finish', 'TotalUSD', 'Stage', 'Payment', 'Date'],
      ...orders.map((o) => [
        o.orderNumber,
        o.customerName,
        o.email,
        o.itemTitle,
        o.size,
        o.material,
        String(o.total || 0),
        o.status,
        o.paymentStatus || 'pending',
        o.createdAt,
      ]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mymini-orders-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!token) {
    return (
      <div className="min-h-[80vh] pt-28 pb-20 px-4 flex items-center justify-center">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md bg-white rounded-3xl p-8 shadow-xl border border-neutral-200 space-y-5"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#FF6801]/10 text-[#FF6801] flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-brand font-bold text-xl text-[#111111]">MYMINI OS</h1>
              <p className="text-xs text-neutral-500">Sign in to manage orders, production & support</p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 mb-1.5">
              Admin Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="w-full px-4 py-3 rounded-xl border border-neutral-300 focus:outline-none focus:border-[#FF6801] text-sm bg-[#F7F6F2]"
            />
          </div>

          {authError && (
            <p role="alert" className="text-xs text-red-600 font-medium">
              {authError}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-[#111111] hover:bg-black text-white font-brand font-bold text-sm transition-colors cursor-pointer disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign In to MYMINI OS'}
          </button>
        </form>
      </div>
    );
  }

  const openTicketsCount = tickets.filter((t) => t.status !== 'resolved').length;
  const pendingOrdersCount = orders.filter((o) => o.status === 'photo_received').length;
  const aov = orders.length > 0 ? Math.round(analytics.revenue / orders.length) : 0;
  const convRate = analytics.views > 0 ? ((orders.length / analytics.views) * 100).toFixed(1) : '0.0';

  const filteredOrders = orders.filter((o) => {
    const matchesQuery =
      o.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStage = stageFilter === 'all' || o.status === stageFilter;
    return matchesQuery && matchesStage;
  });

  return (
    <div className="pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-[1440px] mx-auto">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar */}
        <aside className="lg:w-60 shrink-0 bg-white rounded-3xl border border-neutral-200 p-4 h-fit">
          <div className="px-3 py-2 mb-3 border-b border-neutral-100">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#FF6801] block">
              MYMINI OS
            </span>
            <span className="font-brand font-bold text-base text-[#111111]">Store Admin</span>
          </div>
          <nav className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  section === item.id
                    ? 'bg-[#111111] text-white'
                    : 'text-neutral-600 hover:bg-neutral-100'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <div className="flex-1 min-w-0 space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-3xl border border-neutral-200 p-5">
            <div>
              <h1 className="text-2xl font-bold font-brand text-[#111111] capitalize">{section}</h1>
              <p className="text-xs text-neutral-500">Live data from Cloudflare KV (`ORDERS_KV`)</p>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => fetchDashboard(token)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-neutral-300 bg-white hover:bg-neutral-50 text-xs font-bold cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
              <button
                type="button"
                onClick={() => {
                  sessionStorage.removeItem('mymini_admin_token');
                  setToken('');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111111] text-white text-xs font-bold cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </div>

          {/* OVERVIEW */}
          {section === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                <div className="bg-white rounded-2xl p-5 border border-neutral-200">
                  <span className="text-[11px] font-bold uppercase text-neutral-500">Gross Revenue</span>
                  <div className="text-2xl font-bold font-brand mt-1">${analytics.revenue.toLocaleString()}</div>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-neutral-200">
                  <span className="text-[11px] font-bold uppercase text-neutral-500">Orders</span>
                  <div className="text-2xl font-bold font-brand mt-1">{orders.length}</div>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-neutral-200">
                  <span className="text-[11px] font-bold uppercase text-neutral-500">Avg Order Value</span>
                  <div className="text-2xl font-bold font-brand mt-1">${aov}</div>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-neutral-200">
                  <span className="text-[11px] font-bold uppercase text-neutral-500">Site Views</span>
                  <div className="text-2xl font-bold font-brand mt-1">{analytics.views}</div>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-neutral-200">
                  <span className="text-[11px] font-bold uppercase text-neutral-500">Conv. Rate</span>
                  <div className="text-2xl font-bold font-brand mt-1">{convRate}%</div>
                </div>
              </div>

              {/* Action Centre */}
              <div className="bg-white rounded-3xl border border-neutral-200 p-6 space-y-3">
                <h2 className="font-brand font-bold text-lg text-[#111111]">Action Centre</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => setSection('orders')}
                    className="flex items-center justify-between p-4 rounded-2xl bg-[#F7F6F2] hover:bg-neutral-100 text-left cursor-pointer"
                  >
                    <span className="flex items-center gap-2 font-medium">
                      <AlertCircle className="w-4 h-4 text-[#FF6801]" />
                      {pendingOrdersCount} new order(s) awaiting proof & invoice
                    </span>
                    <span className="font-bold text-[#FF6801]">View →</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSection('support')}
                    className="flex items-center justify-between p-4 rounded-2xl bg-[#F7F6F2] hover:bg-neutral-100 text-left cursor-pointer"
                  >
                    <span className="flex items-center gap-2 font-medium">
                      <MessageSquare className="w-4 h-4 text-[#FF6801]" />
                      {openTicketsCount} open support / saved build inquiries
                    </span>
                    <span className="font-bold text-[#FF6801]">View →</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ORDERS & PRODUCTION */}
          {(section === 'orders' || section === 'production' || section === 'shipping') && (
            <div className="bg-white rounded-3xl border border-neutral-200 overflow-hidden">
              <div className="p-4 border-b border-neutral-200 flex flex-col sm:flex-row gap-3 items-center justify-between">
                <div className="flex items-center gap-2 w-full sm:w-auto flex-1">
                  <Search className="w-4 h-4 text-neutral-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by order #, customer, or email..."
                    className="w-full text-sm focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={stageFilter}
                    onChange={(e) => setStageFilter(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-neutral-300 text-xs"
                  >
                    <option value="all">All Stages</option>
                    {STAGES.map((s) => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={exportOrdersCsv}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-300 text-xs font-bold hover:bg-neutral-50 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    CSV
                  </button>
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <div className="p-10 text-center text-sm text-neutral-500">No orders found.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-[#F7F6F2] text-neutral-500 uppercase text-[11px] font-bold">
                      <tr>
                        <th className="px-4 py-3">Order #</th>
                        <th className="px-4 py-3">Customer</th>
                        <th className="px-4 py-3">Item</th>
                        <th className="px-4 py-3">Total</th>
                        <th className="px-4 py-3">Payment</th>
                        <th className="px-4 py-3">Stage</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {filteredOrders.map((order) => (
                        <tr
                          key={order.orderNumber}
                          onClick={() => {
                            setSelectedOrder(order);
                            setTrackingInput(order.trackingNumber || '');
                            setCarrierInput(order.shippingProvider || '');
                          }}
                          className="hover:bg-neutral-50 cursor-pointer"
                        >
                          <td className="px-4 py-3.5 font-mono font-bold text-[#FF6801]">{order.orderNumber}</td>
                          <td className="px-4 py-3.5">
                            <div className="font-medium">{order.customerName}</div>
                            <div className="text-xs text-neutral-500">{order.email}</div>
                          </td>
                          <td className="px-4 py-3.5">
                            <div>{order.itemTitle}</div>
                            <div className="text-xs text-neutral-500">{order.size} · {order.material}</div>
                          </td>
                          <td className="px-4 py-3.5 font-bold">${order.total || 0}</td>
                          <td className="px-4 py-3.5 capitalize">{order.paymentStatus || 'pending'}</td>
                          <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                            <select
                              value={order.status}
                              onChange={(e) =>
                                patchOrder({ orderNumber: order.orderNumber, status: e.target.value })
                              }
                              className="px-2.5 py-1.5 rounded-lg border border-neutral-300 bg-white text-xs font-medium"
                            >
                              {STAGES.map((s) => (
                                <option key={s.value} value={s.value}>{s.label}</option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* PRODUCTS */}
          {section === 'products' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SIZE_OPTIONS.map((size) => (
                <div key={size.id} className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-brand font-bold text-lg">{size.name}</h3>
                    <span className="font-mono font-bold text-[#FF6801]">
                      {size.id === 'collector' ? 'Custom' : `$${size.basePrice}`}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-600">{size.dimensions}</p>
                </div>
              ))}
              {FINISH_OPTIONS.map((fin) => (
                <div key={fin.id} className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-brand font-bold text-base">{fin.name}</h3>
                    <span className="font-mono font-bold text-[#111111]">+${fin.addedCost}</span>
                  </div>
                  <p className="text-xs text-neutral-600">{fin.description}</p>
                </div>
              ))}
            </div>
          )}

          {/* CUSTOMERS */}
          {section === 'customers' && (
            <div className="bg-white rounded-3xl border border-neutral-200 overflow-hidden">
              {customers.length === 0 ? (
                <div className="p-10 text-center text-sm text-neutral-500">No customers recorded yet.</div>
              ) : (
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-[#F7F6F2] text-neutral-500 uppercase text-[11px] font-bold">
                    <tr>
                      <th className="px-5 py-3">Customer</th>
                      <th className="px-5 py-3">Orders</th>
                      <th className="px-5 py-3">Lifetime Value</th>
                      <th className="px-5 py-3">Last Order</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {customers.map((c) => (
                      <tr key={c.email}>
                        <td className="px-5 py-3.5">
                          <div className="font-medium">{c.name}</div>
                          <div className="text-xs text-neutral-500">{c.email}</div>
                        </td>
                        <td className="px-5 py-3.5">{c.ordersCount}</td>
                        <td className="px-5 py-3.5 font-bold">${c.totalSpent}</td>
                        <td className="px-5 py-3.5 text-neutral-500">{c.lastOrder}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* SUPPORT */}
          {section === 'support' && (() => {
            const openTickets = tickets.filter((t) => t.status !== 'resolved');
            const closedTickets = tickets.filter((t) => t.status === 'resolved');
            const visibleTickets = ticketTab === 'open' ? openTickets : closedTickets;

            return (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTicketTab('open')}
                    className={`px-4 py-2 rounded-full text-xs font-bold cursor-pointer ${
                      ticketTab === 'open' ? 'bg-[#111111] text-white' : 'bg-white border border-neutral-200 text-neutral-600'
                    }`}
                  >
                    Open Tickets ({openTickets.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setTicketTab('closed')}
                    className={`px-4 py-2 rounded-full text-xs font-bold cursor-pointer ${
                      ticketTab === 'closed' ? 'bg-[#111111] text-white' : 'bg-white border border-neutral-200 text-neutral-600'
                    }`}
                  >
                    Closed Tickets ({closedTickets.length})
                  </button>
                </div>

                {visibleTickets.length === 0 ? (
                  <div className="bg-white rounded-3xl border border-neutral-200 p-10 text-center text-sm text-neutral-500">
                    {ticketTab === 'open' ? 'No open support tickets.' : 'No closed tickets yet.'}
                  </div>
                ) : (
                  visibleTickets.map((ticket) => (
                    <div key={ticket.id} className="bg-white rounded-2xl border border-neutral-200 p-5 flex flex-col sm:flex-row justify-between gap-4">
                      <div className="space-y-1">
                        <div className="text-xs font-mono font-bold text-[#FF6801]">
                          {ticket.id} · {ticket.projectType} · {ticket.estimatedBudget}
                        </div>
                        <h3 className="font-brand font-bold text-base">
                          {ticket.name} <span className="font-normal text-xs text-neutral-500">({ticket.email})</span>
                        </h3>
                        <p className="text-sm text-neutral-700">{ticket.description}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {ticket.status === 'resolved' && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                        <select
                          value={ticket.status}
                          onChange={(e) => updateTicketStatus(ticket.id, e.target.value as AdminTicket['status'])}
                          className="px-3 py-1.5 rounded-lg border border-neutral-300 bg-white text-xs font-medium"
                        >
                          <option value="open">Open</option>
                          <option value="in_progress">In Progress</option>
                          <option value="resolved">Resolved</option>
                        </select>
                      </div>
                    </div>
                  ))
                )}
              </div>
            );
          })()}

          {section === 'automations' && (
            <EmailStudio token={token} customerCount={customers.length} />
          )}

          {/* ANALYTICS / DISCOUNTS / FINANCE / SETTINGS */}
          {(section === 'analytics' ||
            section === 'discounts' ||
            section === 'finance' ||
            section === 'settings') && (
            <div className="bg-white rounded-3xl border border-neutral-200 p-6 space-y-4 text-sm">
              {section === 'discounts' && (
                <div>
                  <h2 className="font-brand font-bold text-lg mb-2">Active Discount Codes</h2>
                  <div className="p-4 rounded-2xl bg-[#F7F6F2] flex items-center justify-between">
                    <div>
                      <span className="font-mono font-bold text-[#FF6801]">LAUNCH50</span>
                      <p className="text-xs text-neutral-600">50% Off Pre-Launch Special (valid until Jan 1, 2027)</p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">Active</span>
                  </div>
                </div>
              )}
              {section === 'automations' && (
                <div className="space-y-2">
                  <h2 className="font-brand font-bold text-lg">Active Store Automations</h2>
                  <p className="text-xs text-neutral-600">• Order Submitted → Save to `ORDERS_KV` + Send Customer & Admin Emails (Resend)</p>
                  <p className="text-xs text-neutral-600">• Order Stage Updated → Email Customer Live Status Update (Resend)</p>
                  <p className="text-xs text-neutral-600">• Support / Saved Build Submitted → Save Ticket + Send Auto-Reply (Resend)</p>
                </div>
              )}
              {section === 'analytics' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="font-brand font-bold text-lg">Live Cloudflare Edge Analytics</h2>
                    <p className="text-xs text-neutral-500">Real-time data from Cloudflare Worker (`request.cf`) & `ORDERS_KV`</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-[#F7F6F2] space-y-2">
                      <span className="text-xs font-bold uppercase text-neutral-500 block">Devices</span>
                      <div className="flex justify-between text-xs">
                        <span>Desktop</span>
                        <strong>{analytics.devices?.desktop || 0}</strong>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span>Mobile</span>
                        <strong>{analytics.devices?.mobile || 0}</strong>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-[#F7F6F2] space-y-2">
                      <span className="text-xs font-bold uppercase text-neutral-500 block">Top Countries</span>
                      {analytics.countries && Object.keys(analytics.countries).length > 0 ? (
                        Object.entries(analytics.countries)
                          .sort((a, b) => Number(b[1]) - Number(a[1]))
                          .slice(0, 5)
                          .map(([code, count]) => (
                            <div key={code} className="flex justify-between text-xs">
                              <span>{code}</span>
                              <strong>{count}</strong>
                            </div>
                          ))
                      ) : (
                        <span className="text-xs text-neutral-500">Collecting live traffic...</span>
                      )}
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F7F6F2] space-y-2">
                    <span className="text-xs font-bold uppercase text-neutral-500 block">Daily Views</span>
                    {analytics.daily && Object.keys(analytics.daily).length > 0 ? (
                      Object.entries(analytics.daily)
                        .sort((a, b) => b[0].localeCompare(a[0]))
                        .slice(0, 7)
                        .map(([day, count]) => (
                          <div key={day} className="flex items-center gap-3 text-xs">
                            <span className="w-24 font-mono text-neutral-500">{day}</span>
                            <div className="flex-1 h-2 rounded-full bg-neutral-200 overflow-hidden">
                              <div className="h-full bg-[#FF6801]" style={{ width: `${Math.min(100, Number(count) * 5)}%` }} />
                            </div>
                            <strong className="w-8 text-right">{count}</strong>
                          </div>
                        ))
                    ) : (
                      <span className="text-xs text-neutral-500">No daily views recorded yet.</span>
                    )}
                  </div>
                </div>
              )}
              {section === 'finance' && (
                <div className="space-y-2">
                  <h2 className="font-brand font-bold text-lg">Financial Summary</h2>
                  <p className="text-xs text-neutral-600">Gross Recorded Order Value: <strong>${analytics.revenue.toLocaleString()} USD</strong></p>
                  <p className="text-xs text-neutral-500">Payments are currently handled manually via invoice link until Paystack verification completes.</p>
                </div>
              )}
              {section === 'settings' && (
                <div className="space-y-2">
                  <h2 className="font-brand font-bold text-lg">Store Configuration</h2>
                  <p className="text-xs text-neutral-600">Domain: <strong>myminico.com</strong> · Support Email: <strong>support@myminico.com</strong></p>
                  <p className="text-xs text-neutral-600">Database: Cloudflare KV (`ORDERS_KV`) · Email: Resend</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-brand font-bold text-xl">Order #{selectedOrder.orderNumber}</h3>
              <button type="button" onClick={() => setSelectedOrder(null)} className="p-1.5 rounded-full hover:bg-neutral-100 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs space-y-1 text-neutral-600">
              <p><strong>Customer:</strong> {selectedOrder.customerName} ({selectedOrder.email})</p>
              <p><strong>Item:</strong> {selectedOrder.itemTitle} — {selectedOrder.size} · {selectedOrder.material}</p>
              <p><strong>Total:</strong> ${selectedOrder.total || 0} USD</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={selectedOrder.paymentStatus || 'pending'}
                onChange={(e) => patchOrder({ orderNumber: selectedOrder.orderNumber, paymentStatus: e.target.value })}
                className="px-3 py-2 rounded-xl border border-neutral-300 text-xs"
              >
                <option value="pending">Payment: Pending</option>
                <option value="paid">Payment: Paid</option>
                <option value="refunded">Payment: Refunded</option>
              </select>
              <select
                value={selectedOrder.status}
                onChange={(e) => patchOrder({ orderNumber: selectedOrder.orderNumber, status: e.target.value })}
                className="px-3 py-2 rounded-xl border border-neutral-300 text-xs"
              >
                {STAGES.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={carrierInput}
                onChange={(e) => setCarrierInput(e.target.value)}
                placeholder="Carrier (e.g. DHL)"
                className="w-1/3 px-3 py-2 rounded-xl border border-neutral-300 text-xs"
              />
              <input
                type="text"
                value={trackingInput}
                onChange={(e) => setTrackingInput(e.target.value)}
                placeholder="Tracking #"
                className="flex-1 px-3 py-2 rounded-xl border border-neutral-300 text-xs"
              />
              <button
                type="button"
                onClick={() => patchOrder({ orderNumber: selectedOrder.orderNumber, shippingProvider: carrierInput, trackingNumber: trackingInput })}
                className="px-3 py-2 rounded-xl bg-[#111111] text-white text-xs font-bold cursor-pointer"
              >
                Save
              </button>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="Add internal note..."
                className="flex-1 px-3 py-2 rounded-xl border border-neutral-300 text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  if (!noteInput.trim()) return;
                  patchOrder({ orderNumber: selectedOrder.orderNumber, internalNote: noteInput.trim() });
                  setNoteInput('');
                }}
                className="px-3 py-2 rounded-xl bg-[#FF6801] text-white text-xs font-bold cursor-pointer"
              >
                Add Note
              </button>
            </div>
            {selectedOrder.notes && selectedOrder.notes.length > 0 && (
              <div className="bg-[#F7F6F2] p-3 rounded-xl space-y-1 max-h-28 overflow-y-auto text-xs">
                {selectedOrder.notes.map((n, i) => (
                  <p key={i} className="text-neutral-700">• {n.text}</p>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
