'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { 
  ShieldAlert, 
  Settings, 
  Search, 
  Ban, 
  CheckCircle2, 
  AlertTriangle, 
  Save, 
  Code, 
  Coins, 
  ExternalLink, 
  Users, 
  Activity, 
  ToggleLeft, 
  ToggleRight, 
  RefreshCw 
} from 'lucide-react';
import { useApp } from '@/lib/store/app-context';
import { formatCoins } from '@/lib/utils';

export default function HiddenAdminPage() {
  const { 
    currentUser, 
    campaigns, 
    fraudReports, 
    adminModerateCampaign, 
    siteIntegrations, 
    updateSiteIntegrations, 
    profiles, 
    isLoaded 
  } = useApp();

  // Active Tab: 'moderation' | 'integrations' | 'users'
  const [activeTab, setActiveTab] = useState<'moderation' | 'integrations' | 'users'>('moderation');

  // Integrations form state
  const [gscTag, setGscTag] = useState(siteIntegrations.google_site_verification_tag || '');
  const [adsensePubId, setAdsensePubId] = useState(siteIntegrations.google_adsense_publisher_id || '');
  const [adsenseHeadScript, setAdsenseHeadScript] = useState(siteIntegrations.google_adsense_head_script || '');
  const [adsenseEnabled, setAdsenseEnabled] = useState(siteIntegrations.adsense_enabled ?? false);
  const [adSlotBanner, setAdSlotBanner] = useState(siteIntegrations.ad_slot_dashboard_banner || '');
  const [adSlotViewer, setAdSlotViewer] = useState(siteIntegrations.ad_slot_viewer_sidebar || '');
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  // User search
  const [userQuery, setUserQuery] = useState('');

  if (!isLoaded) return null;

  // Strict Admin Isolation: Return 404 Not Found if unauthorized
  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="min-h-screen bg-neutral-950 flex flex-col items-center justify-center text-center p-6 text-neutral-100">
        <h1 className="text-6xl font-black text-neutral-800 font-mono mb-2">404</h1>
        <h2 className="text-xl font-bold mb-2">Page Not Found</h2>
        <p className="text-xs text-neutral-500 max-w-sm mb-6">
          The requested route does not exist or has been permanently moved.
        </p>
        <Link
          href="/"
          className="px-4 py-2 rounded-lg bg-neutral-100 text-neutral-900 font-bold text-xs"
        >
          Return Home
        </Link>
      </div>
    );
  }

  const handleSaveIntegrations = (e: React.FormEvent) => {
    e.preventDefault();
    updateSiteIntegrations({
      google_site_verification_tag: gscTag.trim(),
      google_adsense_publisher_id: adsensePubId.trim(),
      google_adsense_head_script: adsenseHeadScript.trim(),
      adsense_enabled: adsenseEnabled,
      ad_slot_dashboard_banner: adSlotBanner.trim(),
      ad_slot_viewer_sidebar: adSlotViewer.trim(),
    });

    setSaveMessage('Google Search Console & AdSense settings saved and synchronized live!');
    setTimeout(() => setSaveMessage(null), 4000);
  };

  const handleBan = (campaignId: string) => {
    const reason = prompt('Enter admin reason for banning this campaign (escrow will be automatically refunded):', 'Policy violation / Fraudulent redirect');
    if (!reason) return;

    adminModerateCampaign(campaignId, 'ban_and_refund', reason);
  };

  const handleDismiss = (campaignId: string) => {
    adminModerateCampaign(campaignId, 'dismiss_reports', 'Reports verified false / Target verified clean');
  };

  const pendingReports = fraudReports.filter((r) => r.status === 'pending');
  const flaggedCampaigns = campaigns.filter((c) => c.status === 'flagged_under_review');

  const filteredUsers = profiles.filter(
    (p) =>
      p.username.toLowerCase().includes(userQuery.toLowerCase()) ||
      p.email.toLowerCase().includes(userQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Admin Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-neutral-800 pb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-neutral-900 border border-neutral-700 flex items-center justify-center">
              <ShieldAlert className="w-6 h-6 text-neutral-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-neutral-100">
                  TrafiLoop Root Security & SEO Console
                </h1>
                <span className="font-mono text-[10px] bg-neutral-800 text-neutral-300 px-2 py-0.5 rounded uppercase font-bold border border-neutral-700">
                  Hidden /sys-admin
                </span>
              </div>
              <p className="text-xs text-neutral-400 mt-0.5">
                Role-gated administration console for scam moderation, escrow resolution, Search Console verification & AdSense monetization.
              </p>
            </div>
          </div>

          <Link
            href="/app"
            className="px-4 py-2 rounded-xl border border-neutral-700 bg-neutral-900 text-xs font-bold text-neutral-300 hover:text-neutral-100 transition-colors self-start md:self-auto"
          >
            ← Return to Workspace
          </Link>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 border-b border-neutral-800 pb-2">
          <button
            onClick={() => setActiveTab('moderation')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'moderation'
                ? 'bg-neutral-100 text-neutral-900 shadow-sm'
                : 'bg-neutral-900 text-neutral-400 hover:text-neutral-100'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            <span>Scam Moderation Queue ({flaggedCampaigns.length} Flagged)</span>
          </button>

          <button
            onClick={() => setActiveTab('integrations')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'integrations'
                ? 'bg-neutral-100 text-neutral-900 shadow-sm'
                : 'bg-neutral-900 text-neutral-400 hover:text-neutral-100'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Google Search Console & AdSense Manager</span>
          </button>

          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'users'
                ? 'bg-neutral-100 text-neutral-900 shadow-sm'
                : 'bg-neutral-900 text-neutral-400 hover:text-neutral-100'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>User Accounts & Trust Directory</span>
          </button>
        </div>

        {/* TAB 1: MODERATION QUEUE */}
        {activeTab === 'moderation' && (
          <div className="space-y-6">
            <div className="p-4 rounded-xl border border-neutral-800 bg-neutral-900/60 flex items-start gap-3 text-xs text-neutral-400">
              <AlertTriangle className="w-5 h-5 text-neutral-300 shrink-0 mt-0.5" />
              <div>
                <strong>Auto-Flag Circuit Breaker Status:</strong> Campaigns with 3+ unique verified user reports are immediately suspended from all platform rotation feeds. Banning an abusive campaign automatically refunds remaining escrow to the creator's wallet and lowers their trust score.
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-extrabold text-base text-neutral-100">
                Flagged Campaigns Requiring Resolution
              </h3>

              {flaggedCampaigns.length === 0 ? (
                <div className="p-8 text-center rounded-2xl border border-neutral-800 bg-neutral-900/40 text-xs text-neutral-500">
                  No campaigns currently flagged under review. All active rotation queues are clear!
                </div>
              ) : (
                <div className="space-y-3">
                  {flaggedCampaigns.map((camp) => {
                    const campReports = fraudReports.filter((r) => r.reported_campaign_id === camp.id);

                    return (
                      <div
                        key={camp.id}
                        className="p-5 rounded-2xl border border-neutral-700 bg-neutral-900 space-y-4 shadow-lg"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-800 pb-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm text-neutral-100">{camp.title}</span>
                              <span className="font-mono text-[10px] uppercase px-2 py-0.5 rounded bg-neutral-800 text-neutral-300">
                                {camp.platform}
                              </span>
                            </div>
                            <a
                              href={camp.target_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-neutral-400 hover:text-neutral-200 flex items-center gap-1 font-mono mt-0.5"
                            >
                              <span>{camp.target_url}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>

                          <div className="text-xs text-neutral-400 flex items-center gap-3">
                            <span>Creator: <strong>@{camp.creator_username}</strong></span>
                            <span>•</span>
                            <span>Escrow Locked: <strong>{camp.escrow_remaining} c</strong></span>
                          </div>
                        </div>

                        {/* Reported Incident Logs */}
                        <div className="space-y-2">
                          <h5 className="text-xs font-semibold text-neutral-300">
                            Incident Reports ({campReports.length} Submitted):
                          </h5>
                          <div className="space-y-1.5">
                            {campReports.map((rep) => (
                              <div
                                key={rep.id}
                                className="p-2.5 rounded-lg bg-neutral-950 border border-neutral-800 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                              >
                                <div className="space-y-0.5">
                                  <span className="font-bold text-neutral-200">
                                    [{rep.reason_category.replace('_', ' ').toUpperCase()}]:
                                  </span>{' '}
                                  <span className="text-neutral-400">{rep.description}</span>
                                </div>
                                <span className="font-mono text-[10px] text-neutral-500 shrink-0">
                                  Reporter: @{rep.reporter_username} • {new Date(rep.created_at).toLocaleDateString()}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center justify-end gap-3 pt-2">
                          <button
                            onClick={() => handleDismiss(camp.id)}
                            className="px-4 py-2 rounded-xl border border-neutral-700 bg-neutral-800 text-xs font-bold text-neutral-200 hover:text-neutral-100 hover:bg-neutral-700 transition-colors flex items-center gap-1.5"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Dismiss Reports & Reactivate</span>
                          </button>

                          <button
                            onClick={() => handleBan(camp.id)}
                            className="px-4 py-2 rounded-xl bg-neutral-100 text-neutral-900 font-extrabold text-xs hover:bg-neutral-200 transition-colors shadow-sm flex items-center gap-1.5"
                          >
                            <Ban className="w-4 h-4" />
                            <span>Ban Campaign & Auto-Refund Escrow</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: GOOGLE SEARCH CONSOLE & ADSENSE MANAGER */}
        {activeTab === 'integrations' && (
          <div className="space-y-6">
            <form onSubmit={handleSaveIntegrations} className="space-y-6">
              {/* Google Search Console HTML Verification Tag Panel */}
              <div className="p-6 rounded-2xl border border-neutral-800 bg-neutral-900 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <h3 className="font-extrabold text-base text-neutral-100 flex items-center gap-2">
                      <Code className="w-5 h-5 text-neutral-400" />
                      <span>Google Search Console Verification Tag</span>
                    </h3>
                    <p className="text-xs text-neutral-400 leading-relaxed">
                      Paste the HTML verification meta tag provided by Google Search Console. TrafiLoop automatically parses the content token and injects it into the public root SSR <code>&lt;head&gt;</code> without requiring code redeployment.
                    </p>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-neutral-800 text-neutral-300">
                    SSR Injected
                  </span>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-neutral-300">
                    Verification Meta Tag / Token
                  </label>
                  <input
                    type="text"
                    value={gscTag}
                    onChange={(e) => setGscTag(e.target.value)}
                    placeholder='<meta name="google-site-verification" content="your_verification_token" />'
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-700 bg-neutral-950 text-neutral-100 text-xs font-mono focus:ring-1 focus:ring-neutral-400"
                  />
                  <p className="text-[10px] text-neutral-500 font-mono">
                    Current active verification value: {gscTag ? 'CONFIGURED' : 'EMPTY'}
                  </p>
                </div>
              </div>

              {/* Google AdSense Script & Slot Controls */}
              <div className="p-6 rounded-2xl border border-neutral-800 bg-neutral-900 space-y-5">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <h3 className="font-extrabold text-base text-neutral-100 flex items-center gap-2">
                      <Coins className="w-5 h-5 text-neutral-400" />
                      <span>Google AdSense Monetization Manager</span>
                    </h3>
                    <p className="text-xs text-neutral-400 leading-relaxed">
                      Configure your AdSense Publisher ID (ca-pub-...) and ad unit slots. Toggle monetization on/off instantly.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setAdsenseEnabled(!adsenseEnabled)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                      adsenseEnabled
                        ? 'border-neutral-600 bg-neutral-800 text-neutral-100'
                        : 'border-neutral-800 bg-neutral-950 text-neutral-500'
                    }`}
                  >
                    {adsenseEnabled ? <ToggleRight className="w-4 h-4 text-neutral-200" /> : <ToggleLeft className="w-4 h-4" />}
                    <span>{adsenseEnabled ? 'AdSense ENABLED' : 'AdSense DISABLED'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-neutral-300">
                      AdSense Publisher ID
                    </label>
                    <input
                      type="text"
                      value={adsensePubId}
                      onChange={(e) => setAdsensePubId(e.target.value)}
                      placeholder="ca-pub-XXXXXXXXXXXXXXXX"
                      className="w-full px-3.5 py-2 rounded-xl border border-neutral-700 bg-neutral-950 text-neutral-100 text-xs font-mono"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-neutral-300">
                      Public Landing Banner Ad Slot ID
                    </label>
                    <input
                      type="text"
                      value={adSlotBanner}
                      onChange={(e) => setAdSlotBanner(e.target.value)}
                      placeholder="e.g. 1234567890"
                      className="w-full px-3.5 py-2 rounded-xl border border-neutral-700 bg-neutral-950 text-neutral-100 text-xs font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-neutral-300">
                    Viewer HUD Non-Intrusive Sidebar Ad Slot ID
                  </label>
                  <input
                    type="text"
                    value={adSlotViewer}
                    onChange={(e) => setAdSlotViewer(e.target.value)}
                    placeholder="e.g. 9876543210"
                    className="w-full px-3.5 py-2 rounded-xl border border-neutral-700 bg-neutral-950 text-neutral-100 text-xs font-mono"
                  />
                </div>
              </div>

              {saveMessage && (
                <div className="p-3.5 rounded-xl border border-neutral-700 bg-neutral-900 text-xs text-neutral-100 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-neutral-300" />
                  <span>{saveMessage}</span>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-neutral-100 text-neutral-900 font-extrabold text-xs hover:bg-neutral-200 transition-colors shadow-md flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Integration Settings</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 3: USER ACCOUNTS DIRECTORY */}
        {activeTab === 'users' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 max-w-sm">
              <Search className="w-4 h-4 text-neutral-500" />
              <input
                type="text"
                value={userQuery}
                onChange={(e) => setUserQuery(e.target.value)}
                placeholder="Search user by username or email..."
                className="w-full px-3 py-1.5 rounded-lg border border-neutral-800 bg-neutral-900 text-xs text-neutral-100"
              />
            </div>

            <div className="overflow-x-auto rounded-2xl border border-neutral-800 bg-neutral-900">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-800 text-neutral-500 font-mono">
                    <th className="py-2.5 px-3">Username</th>
                    <th className="py-2.5 px-3">Email</th>
                    <th className="py-2.5 px-3">Trust Score</th>
                    <th className="py-2.5 px-3">Streak</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-neutral-800/40">
                      <td className="py-3 px-3 font-semibold text-neutral-100">
                        @{u.username}
                      </td>
                      <td className="py-3 px-3 font-mono text-neutral-400">
                        {u.email}
                      </td>
                      <td className="py-3 px-3 font-mono font-bold">
                        {u.trust_score}/100
                      </td>
                      <td className="py-3 px-3 font-mono">
                        {u.streak_count}d
                      </td>
                      <td className="py-3 px-3">
                        <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-neutral-800 text-neutral-300">
                          {u.welcome_bonus_claimed ? 'Verified' : 'Pending Email'}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px] text-neutral-400">
                        {u.role}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
