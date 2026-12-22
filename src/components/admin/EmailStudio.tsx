import React, { useState, useEffect, useCallback } from 'react';
import {
  Mail,
  Plus,
  Send,
  Save,
  Trash2,
  ArrowUp,
  ArrowDown,
  Monitor,
  Smartphone,
  Zap,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

export interface EmailBlock {
  id: string;
  type: 'header' | 'hero' | 'heading' | 'text' | 'discount' | 'button' | 'divider' | 'footer';
  content: string;
  subtext?: string;
  url?: string;
  bgColor?: string;
  textColor?: string;
  align?: 'left' | 'center';
}

interface Campaign {
  id: string;
  name: string;
  subject: string;
  previewText: string;
  segment: string;
  blocks: EmailBlock[];
  status: 'draft' | 'sent';
  sentCount?: number;
  updatedAt?: string;
}

interface AutomationItem {
  id: string;
  name: string;
  trigger: string;
  status: 'active' | 'paused' | 'draft';
  runs: number;
}

interface EmailStudioProps {
  token: string;
  customerCount: number;
}

const DEFAULT_BLOCKS: EmailBlock[] = [
  { id: 'b1', type: 'header', content: 'MyMini', bgColor: '#111111', textColor: '#FFFFFF', align: 'center' },
  {
    id: 'b2',
    type: 'heading',
    content: 'Hey {{first_name}}, turn your favorite memory into a miniature.',
    bgColor: '#FFFFFF',
    textColor: '#111111',
    align: 'left',
  },
  {
    id: 'b3',
    type: 'text',
    content: 'Send us 3+ photos of your car, pet, or home and our artists will craft a custom 3D keepsake you can hold.',
    bgColor: '#FFFFFF',
    textColor: '#444444',
    align: 'left',
  },
  {
    id: 'b4',
    type: 'discount',
    content: 'LAUNCH50',
    subtext: '50% Off Pre-Launch Special — Valid until Jan 1, 2027',
    bgColor: '#FFF3EB',
    textColor: '#FF6801',
    align: 'center',
  },
  {
    id: 'b5',
    type: 'button',
    content: 'Make Your Mini',
    url: 'https://myminico.com/',
    bgColor: '#FF6801',
    textColor: '#FFFFFF',
    align: 'center',
  },
  {
    id: 'b6',
    type: 'footer',
    content: 'MyMini • support@myminico.com',
    bgColor: '#F7F6F2',
    textColor: '#777777',
    align: 'center',
  },
];

function renderBlocksToHtml(blocks: EmailBlock[]): string {
  const inner = blocks
    .map((b) => {
      const align = b.align || 'left';
      if (b.type === 'header') {
        return `<div style="background:${b.bgColor || '#111111'};padding:24px;text-align:center;"><img src="https://myminico.com/assets/brand/mymini-logo.png" alt="MyMini" style="height:42px;display:inline-block;" /></div>`;
      }
      if (b.type === 'hero') {
        return `<div style="background:#FFFFFF;"><img src="${b.url || 'https://myminico.com/assets/showcase/bmw-m2-miniature.jpg'}" alt="MyMini" style="width:100%;display:block;" /></div>`;
      }
      if (b.type === 'heading') {
        return `<div style="background:${b.bgColor || '#FFFFFF'};padding:24px 28px 8px;text-align:${align};"><h2 style="margin:0;font-size:22px;line-height:1.3;color:${b.textColor || '#111111'};">${b.content}</h2></div>`;
      }
      if (b.type === 'text') {
        return `<div style="background:${b.bgColor || '#FFFFFF'};padding:8px 28px 16px;text-align:${align};"><p style="margin:0;font-size:14px;line-height:1.6;color:${b.textColor || '#444444'};">${b.content}</p></div>`;
      }
      if (b.type === 'discount') {
        return `<div style="padding:12px 28px;"><div style="background:${b.bgColor || '#FFF3EB'};border:2px dashed #FF6801;border-radius:14px;padding:16px;text-align:center;"><div style="font-family:monospace;font-size:20px;font-weight:800;color:${b.textColor || '#FF6801'};letter-spacing:2px;">${b.content}</div><div style="font-size:12px;color:#444444;margin-top:4px;">${b.subtext || ''}</div></div></div>`;
      }
      if (b.type === 'button') {
        return `<div style="background:#FFFFFF;padding:16px 28px 24px;text-align:${align};"><a href="${b.url || 'https://myminico.com/'}" style="display:inline-block;padding:12px 26px;border-radius:999px;background:${b.bgColor || '#FF6801'};color:${b.textColor || '#FFFFFF'};font-size:14px;font-weight:700;text-decoration:none;">${b.content}</a></div>`;
      }
      if (b.type === 'divider') {
        return `<div style="padding:8px 28px;"><hr style="border:none;border-top:1px solid #E9E8E4;" /></div>`;
      }
      return `<div style="background:${b.bgColor || '#F7F6F2'};padding:20px 28px;text-align:center;font-size:12px;color:${b.textColor || '#777777'};"><p style="margin:0 0 6px;">${b.content}</p><a href="{{unsubscribe_url}}" style="color:#777777;text-decoration:underline;">Unsubscribe</a></div>`;
    })
    .join('');

  return `<div style="background:#F7F6F2;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;"><div style="max-width:560px;margin:0 auto;background:#FFFFFF;border-radius:20px;overflow:hidden;border:1px solid #E9E8E4;">${inner}</div></div>`;
}

export const EmailStudio: React.FC<EmailStudioProps> = ({ token, customerCount }) => {
  const [subTab, setSubTab] = useState<'campaigns' | 'editor' | 'automations'>('campaigns');
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [automations, setAutomations] = useState<AutomationItem[]>([]);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Editor state
  const [editingId, setEditingId] = useState<string>('');
  const [name, setName] = useState('Pre-Launch 50% Off');
  const [subject, setSubject] = useState('Hey {{first_name}}, 50% off your first MyMini');
  const [previewText, setPreviewText] = useState('Use code LAUNCH50 before Jan 1, 2027');
  const [segment, setSegment] = useState('all');
  const [blocks, setBlocks] = useState<EmailBlock[]>(DEFAULT_BLOCKS);
  const [selectedBlockId, setSelectedBlockId] = useState<string>('b2');
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [testEmail, setTestEmail] = useState('');
  const [sending, setSending] = useState(false);

  const loadData = useCallback(async () => {
    const [cRes, aRes] = await Promise.all([
      fetch('/api/admin/campaigns', { headers: { Authorization: `Bearer ${token}` } }),
      fetch('/api/admin/automations', { headers: { Authorization: `Bearer ${token}` } }),
    ]);
    if (cRes.ok) {
      const cData = await cRes.json();
      setCampaigns(cData.campaigns || []);
    }
    if (aRes.ok) {
      const aData = await aRes.json();
      setAutomations(aData.automations || []);
    }
  }, [token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const saveDraft = async () => {
    setStatusMsg(null);
    const res = await fetch('/api/admin/campaigns', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ id: editingId || undefined, name, subject, previewText, segment, blocks, status: 'draft' }),
    });
    if (res.ok) {
      const data = await res.json();
      setEditingId(data.campaign.id);
      setStatusMsg({ type: 'ok', text: 'Draft saved to Cloudflare KV.' });
      loadData();
    }
  };

  const sendCampaign = async (isTest: boolean) => {
    if (isTest && !testEmail.trim()) {
      setStatusMsg({ type: 'err', text: 'Enter a test email address first.' });
      return;
    }
    setSending(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/admin/campaigns/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          testEmail: isTest ? testEmail.trim() : undefined,
          subject,
          html: renderBlocksToHtml(blocks),
          campaignId: editingId || undefined,
          segment,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Send failed');
      setStatusMsg({
        type: 'ok',
        text: isTest
          ? `Test email sent to ${testEmail}!`
          : `Campaign sent to ${data.sent} recipient(s) (${data.suppressed || 0} unsubscribed skipped).`,
      });
      if (!isTest) loadData();
    } catch (err) {
      setStatusMsg({ type: 'err', text: err instanceof Error ? err.message : 'Failed to send' });
    } finally {
      setSending(false);
    }
  };

  const addBlock = (type: EmailBlock['type']) => {
    const id = `b-${Date.now()}`;
    const defaults: Record<EmailBlock['type'], Partial<EmailBlock>> = {
      header: { content: 'MyMini', bgColor: '#111111' },
      hero: { content: 'Hero', url: 'https://myminico.com/assets/showcase/bmw-m2-miniature.jpg' },
      heading: { content: 'New Heading' },
      text: { content: 'Write your message here...' },
      discount: { content: 'LAUNCH50', subtext: '50% Off Pre-Launch Special' },
      button: { content: 'Make Your Mini', url: 'https://myminico.com/', bgColor: '#FF6801', textColor: '#FFFFFF', align: 'center' },
      divider: { content: '' },
      footer: { content: 'MyMini • support@myminico.com' },
    };
    setBlocks((prev) => [...prev, { id, type, content: '', ...defaults[type] }]);
    setSelectedBlockId(id);
  };

  const moveBlock = (idx: number, dir: -1 | 1) => {
    const next = [...blocks];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setBlocks(next);
  };

  const selectedBlock = blocks.find((b) => b.id === selectedBlockId);

  return (
    <div className="space-y-6">
      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border border-neutral-200 p-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSubTab('campaigns')}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${subTab === 'campaigns' ? 'bg-[#111111] text-white' : 'text-neutral-600 hover:bg-neutral-100'}`}
          >
            Campaigns ({campaigns.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('editor')}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${subTab === 'editor' ? 'bg-[#111111] text-white' : 'text-neutral-600 hover:bg-neutral-100'}`}
          >
            Visual Email Editor
          </button>
          <button
            type="button"
            onClick={() => setSubTab('automations')}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${subTab === 'automations' ? 'bg-[#111111] text-white' : 'text-neutral-600 hover:bg-neutral-100'}`}
          >
            Automations ({automations.filter((a) => a.status === 'active').length} active)
          </button>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingId('');
            setBlocks(DEFAULT_BLOCKS);
            setSubTab('editor');
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FF6801] text-white text-xs font-bold cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          New Campaign
        </button>
      </div>

      {statusMsg && (
        <div className={`p-3.5 rounded-2xl text-xs font-medium flex items-center gap-2 ${statusMsg.type === 'ok' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
          {statusMsg.type === 'ok' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* CAMPAIGNS LIST */}
      {subTab === 'campaigns' && (
        <div className="bg-white rounded-3xl border border-neutral-200 overflow-hidden">
          {campaigns.length === 0 ? (
            <div className="p-10 text-center text-sm text-neutral-500">
              No campaigns yet. Click <strong>New Campaign</strong> to design your first email!
            </div>
          ) : (
            <div className="divide-y divide-neutral-100">
              {campaigns.map((c) => (
                <div key={c.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-brand font-bold text-base">{c.name}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${c.status === 'sent' ? 'bg-emerald-100 text-emerald-800' : 'bg-neutral-100 text-neutral-600'}`}>
                        {c.status}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-500 mt-0.5">Subject: {c.subject} · Segment: {c.segment}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(c.id);
                        setName(c.name);
                        setSubject(c.subject);
                        setPreviewText(c.previewText || '');
                        setSegment(c.segment || 'all');
                        setBlocks(c.blocks?.length ? c.blocks : DEFAULT_BLOCKS);
                        setSubTab('editor');
                      }}
                      className="px-3.5 py-1.5 rounded-lg border border-neutral-300 text-xs font-bold hover:bg-neutral-50 cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/campaigns?id=${c.id}`, {
                          method: 'DELETE',
                          headers: { Authorization: `Bearer ${token}` },
                        });
                        loadData();
                      }}
                      className="p-1.5 rounded-lg text-neutral-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* VISUAL EMAIL EDITOR */}
      {subTab === 'editor' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Left: Settings & Blocks */}
          <div className="xl:col-span-5 space-y-4">
            <div className="bg-white rounded-2xl border border-neutral-200 p-4 space-y-3 text-xs">
              <h3 className="font-brand font-bold text-sm">Campaign Settings</h3>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Campaign Name" className="w-full px-3 py-2 rounded-xl border border-neutral-300" />
              <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject Line (supports {{first_name}})" className="w-full px-3 py-2 rounded-xl border border-neutral-300" />
              <select value={segment} onChange={(e) => setSegment(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-neutral-300">
                <option value="all">All Customers ({customerCount})</option>
                <option value="first_time">First-Time Customers</option>
                <option value="returning">Returning Customers</option>
                <option value="high_value">High-Value ($200+)</option>
              </select>
            </div>

            {/* Add Block Palette */}
            <div className="bg-white rounded-2xl border border-neutral-200 p-4 space-y-2">
              <span className="text-[11px] font-bold uppercase text-neutral-500 block">Add Email Block</span>
              <div className="flex flex-wrap gap-1.5">
                {(['heading', 'text', 'hero', 'discount', 'button', 'divider'] as EmailBlock['type'][]).map((t) => (
                  <button key={t} type="button" onClick={() => addBlock(t)} className="px-2.5 py-1 rounded-lg bg-[#F7F6F2] hover:bg-neutral-200 text-[11px] font-bold capitalize cursor-pointer">
                    + {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Selected Block Editor */}
            {selectedBlock && (
              <div className="bg-white rounded-2xl border border-neutral-200 p-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-brand font-bold capitalize">Edit {selectedBlock.type}</span>
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => moveBlock(blocks.indexOf(selectedBlock), -1)} className="p-1 hover:bg-neutral-100 rounded cursor-pointer"><ArrowUp className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => moveBlock(blocks.indexOf(selectedBlock), 1)} className="p-1 hover:bg-neutral-100 rounded cursor-pointer"><ArrowDown className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => setBlocks((prev) => prev.filter((b) => b.id !== selectedBlock.id))} className="p-1 hover:text-red-600 rounded cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
                <textarea
                  rows={3}
                  value={selectedBlock.content}
                  onChange={(e) => setBlocks((prev) => prev.map((b) => (b.id === selectedBlock.id ? { ...b, content: e.target.value } : b)))}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-300"
                />
                {(selectedBlock.type === 'button' || selectedBlock.type === 'hero') && (
                  <input
                    type="text"
                    value={selectedBlock.url || ''}
                    onChange={(e) => setBlocks((prev) => prev.map((b) => (b.id === selectedBlock.id ? { ...b, url: e.target.value } : b)))}
                    placeholder="URL / Image Link"
                    className="w-full px-3 py-2 rounded-xl border border-neutral-300"
                  />
                )}
              </div>
            )}

            {/* Actions */}
            <div className="bg-white rounded-2xl border border-neutral-200 p-4 space-y-3 text-xs">
              <div className="flex gap-2">
                <input type="email" value={testEmail} onChange={(e) => setTestEmail(e.target.value)} placeholder="Send test to email..." className="flex-1 px-3 py-2 rounded-xl border border-neutral-300" />
                <button type="button" disabled={sending} onClick={() => sendCampaign(true)} className="px-3.5 py-2 rounded-xl border border-neutral-300 font-bold hover:bg-neutral-50 cursor-pointer">
                  Test
                </button>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={saveDraft} className="flex-1 py-2.5 rounded-full border border-neutral-300 font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer">
                  <Save className="w-3.5 h-3.5" /> Save Draft
                </button>
                <button type="button" disabled={sending} onClick={() => sendCampaign(false)} className="flex-1 py-2.5 rounded-full bg-[#FF6801] text-white font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer">
                  <Send className="w-3.5 h-3.5" /> {sending ? 'Sending...' : 'Send Now'}
                </button>
              </div>
            </div>
          </div>

          {/* Right: Live Preview */}
          <div className="xl:col-span-7 bg-white rounded-3xl border border-neutral-200 p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
              <span className="text-xs font-bold text-neutral-500 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#FF6801]" /> Live Email Preview
              </span>
              <div className="flex items-center gap-1 bg-neutral-100 p-1 rounded-lg">
                <button type="button" onClick={() => setPreviewMode('desktop')} className={`p-1.5 rounded ${previewMode === 'desktop' ? 'bg-white shadow-xs' : ''}`}><Monitor className="w-3.5 h-3.5" /></button>
                <button type="button" onClick={() => setPreviewMode('mobile')} className={`p-1.5 rounded ${previewMode === 'mobile' ? 'bg-white shadow-xs' : ''}`}><Smartphone className="w-3.5 h-3.5" /></button>
              </div>
            </div>
            <div className={`mx-auto transition-all ${previewMode === 'mobile' ? 'max-w-[360px]' : 'w-full'}`}>
              <div className="rounded-2xl overflow-hidden border border-neutral-200">
                {blocks.map((b) => (
                  <div
                    key={b.id}
                    onClick={() => setSelectedBlockId(b.id)}
                    className={`cursor-pointer transition-all ${selectedBlockId === b.id ? 'ring-2 ring-[#FF6801] ring-inset' : ''}`}
                  >
                    {b.type === 'header' && (
                      <div className="bg-[#111111] p-5 text-center">
                        <img src="/assets/brand/mymini-logo.png" alt="MyMini" className="h-10 mx-auto" />
                      </div>
                    )}
                    {b.type === 'hero' && <img src={b.url} alt="" className="w-full object-cover max-h-64" />}
                    {b.type === 'heading' && <h2 className="px-6 pt-5 pb-2 font-brand font-bold text-xl text-[#111111]">{b.content}</h2>}
                    {b.type === 'text' && <p className="px-6 py-2 text-sm text-neutral-600">{b.content}</p>}
                    {b.type === 'discount' && (
                      <div className="px-6 py-3">
                        <div className="bg-[#FFF3EB] border-2 border-dashed border-[#FF6801] rounded-xl p-4 text-center">
                          <div className="font-mono font-bold text-lg text-[#FF6801]">{b.content}</div>
                          <div className="text-xs text-neutral-600">{b.subtext}</div>
                        </div>
                      </div>
                    )}
                    {b.type === 'button' && (
                      <div className="px-6 py-4 text-center">
                        <span className="inline-block px-6 py-2.5 rounded-full bg-[#FF6801] text-white text-xs font-bold">{b.content}</span>
                      </div>
                    )}
                    {b.type === 'divider' && <hr className="mx-6 my-2 border-neutral-200" />}
                    {b.type === 'footer' && (
                      <div className="bg-[#F7F6F2] p-4 text-center text-xs text-neutral-500">
                        <p>{b.content}</p>
                        <span className="underline">Unsubscribe</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AUTOMATIONS */}
      {subTab === 'automations' && (
        <div className="space-y-3">
          {automations.map((auto) => (
            <div key={auto.id} className="bg-white rounded-2xl border border-neutral-200 p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#FF6801]/10 text-[#FF6801] flex items-center justify-center">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-brand font-bold text-sm">{auto.name}</h4>
                  <p className="text-xs text-neutral-500">Trigger: {auto.trigger}</p>
                </div>
              </div>
              <select
                value={auto.status}
                onChange={async (e) => {
                  const updated = automations.map((a) =>
                    a.id === auto.id ? { ...a, status: e.target.value as AutomationItem['status'] } : a
                  );
                  setAutomations(updated);
                  await fetch('/api/admin/automations', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                    body: JSON.stringify({ automations: updated }),
                  });
                }}
                className="px-3 py-1.5 rounded-lg border border-neutral-300 text-xs font-bold"
              >
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="draft">Draft</option>
              </select>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
