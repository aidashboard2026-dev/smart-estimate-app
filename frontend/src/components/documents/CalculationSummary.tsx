import React, { useState } from 'react';
import { DollarSign, CreditCard, CheckCircle2, AlertCircle, Plus } from 'lucide-react';
import { useDocumentStore } from '../../stores/documentStore';
import { api } from '../../services/api';
import { toast } from 'sonner';

export const CalculationSummary: React.FC = () => {
  const { activeDocument, updateActiveDocument } = useDocumentStore();
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');

  if (!activeDocument) return null;

  const handleRecordPayment = async () => {
    if (!paymentAmount || parseFloat(paymentAmount) <= 0) return;
    try {
      const res = await api.post(`/documents/${activeDocument.id}/payments`, {
        amount: parseFloat(paymentAmount),
        method: paymentMethod,
        payment_date: new Date().toISOString().split('T')[0]
      });
      toast.success('Payment recorded successfully');
      setShowPaymentModal(false);
      setPaymentAmount('');
      
      // Refresh active document
      const refreshed = await api.get(`/documents/${activeDocument.id}`);
      updateActiveDocument(refreshed.data);
    } catch (e) {
      toast.error('Failed to record payment');
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-800">
      {/* Notes / Terms */}
      <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-4 flex flex-col justify-between">
        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1">Document Terms & Notes</label>
          <textarea
            rows={4}
            value={activeDocument.notes || ''}
            onChange={(e) => updateActiveDocument({ notes: e.target.value })}
            placeholder="Enter payment instructions, bank account details, or terms..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 outline-none focus:border-indigo-500 transition-colors resize-none"
          />
        </div>
      </div>

      {/* Financial Calculations Box */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-3 glass-card">
        <div className="flex items-center justify-between text-xs text-slate-300">
          <span>Subtotal</span>
          <span className="font-semibold text-slate-100">₹{activeDocument.subtotal.toFixed(2)}</span>
        </div>

        {/* Discount Input Row */}
        <div className="flex items-center justify-between text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <span>Discount</span>
            <select
              value={activeDocument.discount_type}
              onChange={(e) => updateActiveDocument({ discount_type: e.target.value as any })}
              className="bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5 text-[10px] text-slate-300"
            >
              <option value="fixed">Fixed ₹</option>
              <option value="percentage">Percentage %</option>
            </select>
          </div>
          <input
            type="number"
            value={activeDocument.discount_amount}
            onChange={(e) => updateActiveDocument({ discount_amount: parseFloat(e.target.value) || 0 })}
            className="w-24 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-right text-xs text-slate-100 outline-none"
          />
        </div>

        {/* Tax */}
        <div className="flex items-center justify-between text-xs text-slate-300">
          <span>Tax / GST</span>
          <span className="font-semibold text-slate-100">₹{activeDocument.tax_amount.toFixed(2)}</span>
        </div>

        <div className="border-t border-slate-800 pt-2 flex items-center justify-between">
          <span className="text-sm font-bold text-slate-100">Total Amount</span>
          <span className="text-base font-bold text-indigo-400">₹{activeDocument.total_amount.toFixed(2)}</span>
        </div>

        {/* Paid & Balance */}
        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400">Paid Amount</span>
            <span className="font-semibold text-emerald-400">₹{activeDocument.paid_amount.toFixed(2)}</span>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400">Balance Due</span>
            <span className="font-bold text-rose-400">₹{activeDocument.balance_amount.toFixed(2)}</span>
          </div>

          <button
            onClick={() => setShowPaymentModal(true)}
            className="w-full mt-2 h-8 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Record Payment</span>
          </button>
        </div>
      </div>

      {/* Record Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-2xl space-y-4">
            <h3 className="font-semibold text-sm text-slate-100">Record Payment</h3>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Amount (₹)</label>
              <input
                type="number"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                placeholder={activeDocument.balance_amount.toString()}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Payment Method</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white outline-none"
              >
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Card">Credit/Debit Card</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setShowPaymentModal(false)} className="px-3 py-1.5 text-xs text-slate-400">Cancel</button>
              <button onClick={handleRecordPayment} className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs rounded-lg">Save Payment</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
