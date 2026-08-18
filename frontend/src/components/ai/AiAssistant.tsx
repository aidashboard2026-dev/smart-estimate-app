import React, { useState } from 'react';
import { X, Sparkles, Send, CheckCircle2, AlertTriangle, Play, ShieldAlert } from 'lucide-react';
import { useUIStore } from '../../stores/uiStore';
import { useDocumentStore } from '../../stores/documentStore';
import { aiService } from '../../services/aiService';
import { documentService } from '../../services/documentService';
import { toast } from 'sonner';

export const AiAssistant: React.FC = () => {
  const { aiPanelOpen, setAiPanelOpen, setActiveTab } = useUIStore();
  const { activeDocument, setDocuments, documents, setActiveDocument } = useDocumentStore();
  const [messages, setMessages] = useState<Array<{ role: string; content: string }>>([
    { role: 'assistant', content: 'Hello! I am your DocuPrime AI assistant. You can ask me to draft invoices, review documents, or analyze sales.' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [suggestedToolCall, setSuggestedToolCall] = useState<any>(null);
  const [reviewResult, setReviewResult] = useState<any>(null);

  if (!aiPanelOpen) return null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = { role: 'user', content: input };
    const nextMsgs = [...messages, userMsg];
    setMessages(nextMsgs);
    setInput('');
    setLoading(true);

    try {
      const res = await aiService.chat(nextMsgs, activeDocument?.id);
      setMessages([...nextMsgs, { role: 'assistant', content: res.reply }]);
      if (res.suggested_tool) {
        setSuggestedToolCall(res.suggested_tool);
      }
    } catch (err) {
      toast.error('AI Service request failed');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyToolCall = async () => {
    if (!suggestedToolCall) return;
    try {
      if (suggestedToolCall.name === 'create_document') {
        const { document_type, client_name } = suggestedToolCall.arguments;
        const doc = await documentService.createDocument(document_type || 'Invoice', `${document_type} for ${client_name}`);
        const list = await documentService.listDocuments();
        setDocuments(list);
        setActiveDocument(doc);
        setActiveTab('workspace');
        toast.success(`AI Drafted ${document_type} section`);
      }
      setSuggestedToolCall(null);
    } catch (e) {
      toast.error('Failed to apply AI action');
    }
  };

  const handleRunReview = async () => {
    if (!activeDocument) return toast.error('No active document section selected');
    setLoading(true);
    try {
      const res = await aiService.reviewDocument(activeDocument.id);
      setReviewResult(res);
    } catch (e) {
      toast.error('AI Review failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-96 bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
      {/* Header */}
      <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-600 to-indigo-400 flex items-center justify-center text-white">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-xs text-slate-100">DocuPrime AI Assistant</h3>
            <span className="text-[10px] text-indigo-400">Automated Workflow Engine</span>
          </div>
        </div>
        <button onClick={() => setAiPanelOpen(false)} className="p-1 text-slate-400 hover:text-white">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Pre-PDF AI Review Tool Button */}
      <div className="p-3 bg-slate-950/60 border-b border-slate-800">
        <button
          onClick={handleRunReview}
          disabled={!activeDocument}
          className="w-full h-8 bg-indigo-600/20 hover:bg-indigo-600/30 disabled:opacity-40 text-indigo-300 border border-indigo-500/30 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Run AI Document Pre-Flight Review</span>
        </button>

        {reviewResult && (
          <div className="mt-3 p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2 animate-in fade-in">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-200">Document Review Score</span>
              <span className={`font-bold ${reviewResult.score >= 80 ? 'text-emerald-400' : 'text-amber-400'}`}>
                {reviewResult.score} / 100
              </span>
            </div>

            {reviewResult.issues.length > 0 ? (
              <div className="space-y-1">
                {reviewResult.issues.map((issue: string, idx: number) => (
                  <div key={idx} className="text-[11px] text-rose-400 flex items-start gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{issue}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-[11px] text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Document looks ready for client dispatch!</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`p-3 rounded-xl text-xs ${
              m.role === 'user'
                ? 'bg-indigo-600 text-white ml-6'
                : 'bg-slate-800/80 text-slate-200 border border-slate-700/60 mr-6'
            }`}
          >
            {m.content}
          </div>
        ))}

        {/* Tool Action Confirmation Request Box */}
        {suggestedToolCall && (
          <div className="p-3 bg-slate-950 border border-indigo-500/40 rounded-xl space-y-2">
            <div className="text-[11px] font-semibold text-indigo-400 flex items-center gap-1">
              <ShieldAlert className="w-3 h-3" />
              <span>AI Prepared Controlled Action</span>
            </div>
            <p className="text-xs text-slate-300">
              Draft <strong>{suggestedToolCall.arguments.document_type}</strong> section for <strong>{suggestedToolCall.arguments.client_name}</strong>?
            </p>
            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={handleApplyToolCall}
                className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-lg flex items-center gap-1"
              >
                <Play className="w-3 h-3" />
                <span>Apply Action</span>
              </button>
              <button
                onClick={() => setSuggestedToolCall(null)}
                className="px-2 py-1 text-xs text-slate-400 hover:text-slate-200"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {loading && <div className="text-[10px] text-slate-500 italic">AI is analyzing context...</div>}
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="p-3 bg-slate-950 border-t border-slate-800 flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder='e.g. "Create invoice for ABC for 5 laptops"'
          className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="p-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
