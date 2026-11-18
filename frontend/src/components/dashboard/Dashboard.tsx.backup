import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, FileText, DollarSign, Clock, AlertTriangle, 
  Users, Box, Plus, Sparkles, ArrowRight 
} from 'lucide-react';
import { api } from '../../services/api';
import { useUIStore } from '../../stores/uiStore';
import { useDocumentStore } from '../../stores/documentStore';
import { documentService } from '../../services/documentService';
import { toast } from 'sonner';

export const Dashboard: React.FC = () => {
  const { setActiveTab } = useUIStore();
  const { setDocuments, setActiveDocument } = useDocumentStore();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/stats')
      .then(res => setStats(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleQuickCreate = async (type: string) => {
    try {
      const doc = await documentService.createDocument(type);
      const allDocs = await documentService.listDocuments();
      setDocuments(allDocs);
      setActiveDocument(doc);
      setActiveTab('workspace');
      toast.success(`Created new ${type}`);
    } catch (e) {
      toast.error('Failed to create section');
    }
  };

  if (loading) {
    return <div className="flex-1 p-8 text-center text-xs text-slate-400">Loading business analytics...</div>;
  }

  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto">
      {/* Header & Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100">Business Dashboard</h2>
          <p className="text-xs text-slate-400">Real-time financial summary & AI business performance metrics.</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleQuickCreate('Invoice')}
            className="h-9 px-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs rounded-xl flex items-center gap-1.5 shadow-lg shadow-indigo-600/20"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Invoice</span>
          </button>
          <button
            onClick={() => handleQuickCreate('Quotation')}
            className="h-9 px-3.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-medium flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Quotation</span>
          </button>
          <button
            onClick={() => setActiveTab('clients')}
            className="h-9 px-3.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-medium flex items-center gap-1.5"
          >
            <Users className="w-3.5 h-3.5 text-amber-400" />
            <span>New Customer</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-2 glass-card">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Sales</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl font-bold text-slate-100">₹{(Number(stats?.total_sales ?? 0)).toFixed(2)}</div>
          <div className="text-[10px] text-emerald-400 flex items-center gap-1 font-medium">
            <TrendingUp className="w-3 h-3" />
            <span>Actual verified sales</span>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-2 glass-card">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Paid Revenue</span>
            <DollarSign className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-xl font-bold text-emerald-400">₹{(Number(stats?.paid_amount ?? 0)).toFixed(2)}</div>
          <div className="text-[10px] text-slate-400">Collected into accounts</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-2 glass-card">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Pending Balance</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl font-bold text-amber-400">₹{(Number(stats?.pending_amount ?? 0)).toFixed(2)}</div>
          <div className="text-[10px] text-slate-400">Unpaid & partial invoices</div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-2 glass-card">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Registered Clients</span>
            <Users className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-xl font-bold text-slate-100">{stats?.total_customers || 0}</div>
          <div className="text-[10px] text-slate-400">{stats?.total_items || 0} catalog items</div>
        </div>
      </div>

      {/* AI Business Insights Panel */}
      <div className="bg-gradient-to-r from-indigo-950/60 via-slate-900 to-indigo-950/40 border border-indigo-500/30 rounded-2xl p-4 space-y-3 glass-card">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <h3 className="font-semibold text-xs text-indigo-200 uppercase tracking-wider">AI Executive Business Insights</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
            <span className="font-medium text-slate-200">Total Document Count</span>
            <p className="text-slate-400 text-[11px] mt-1">You have generated <strong>{stats?.total_documents || 0}</strong> document sections in your business repository.</p>
          </div>
          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
            <span className="font-medium text-slate-200">Collection Rate</span>
            <p className="text-slate-400 text-[11px] mt-1">
              {(Number(stats?.total_sales ?? 0) > 0 ? ((Number(stats?.paid_amount ?? 0) / Number(stats?.total_sales ?? 0)) * 100).toFixed(0) : 0)}% of your billed invoice revenue has been collected.
            </p>
          </div>
          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800">
            <span className="font-medium text-slate-200">Overdue Monitoring</span>
            <p className="text-slate-400 text-[11px] mt-1">
              <strong>{stats?.overdue_count || 0}</strong> invoices currently require payment follow-up candidates.
            </p>
          </div>
        </div>
      </div>

      {/* Recent Documents Table */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 space-y-3 glass-card">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-xs text-slate-200 uppercase tracking-wider">Recent Business Documents</h3>
        </div>

        {stats?.recent_documents?.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500">No document records found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 border-b border-slate-800 text-[11px] text-slate-400 uppercase">
                <tr>
                  <th className="p-2.5">Document</th>
                  <th className="p-2.5">Type</th>
                  <th className="p-2.5 text-right">Amount</th>
                  <th className="p-2.5 text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {stats?.recent_documents?.map((doc: any) => (
                  <tr
                    key={doc.id}
                    onClick={async () => {
                      const full = await api.get(`/documents/${doc.id}`);
                      setActiveDocument(full.data);
                      setActiveTab('workspace');
                    }}
                    className="border-b border-slate-800/40 hover:bg-slate-800/40 cursor-pointer"
                  >
                    <td className="p-2.5 font-medium text-slate-100">{doc.title}</td>
                    <td className="p-2.5 text-slate-400">{doc.document_type}</td>
                    <td className="p-2.5 text-right font-semibold text-indigo-400">₹{Number(doc.total_amount ?? 0).toFixed(2)}</td>
                    <td className="p-2.5 text-center">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {doc.payment_status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
