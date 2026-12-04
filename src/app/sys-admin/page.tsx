'use client';

import React, { useState, useEffect } from 'react';
import { notFound } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/lib/toast-context';
import { SiteIntegrations, FraudReport, Profile, AdminAuditLog, Campaign, AdminUserSummary } from '@/lib/types';
import {
  ShieldAlert,
  Search,
  CheckCircle2,
  AlertTriangle,
  Settings,
  Users,
  FileText,
  RotateCw,
  Save,
  Trash2,
  Lock,
  ExternalLink,
  Sparkles,
  Globe,
  Coins,
  Clock,
  Plus,
  Play,
  Pause,
  TrendingUp,
  ShieldCheck,
  Check,
  Mail,
  Ban,
  UserCheck,
  UserX,
  Calendar,
  Filter,
  Send,
  Eye,
  X,
  MessageSquare,
  AlertCircle,
  Database,
  Download,
  HardDrive,
} from 'lucide-react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { cleanGscToken } from '@/lib/utils';

interface LiquidityStats {
  liquidity_enabled: boolean;
  total_starter_campaigns: number;
  active_starter_campaigns: number;
  total_starter_escrow: number;
  total_member_campaigns: number;
  active_member_campaigns: number;
  total_member_escrow: number;
  total_views_delivered: number;
}

export default function HiddenAdminDashboard() {
  const { user, loading: authLoading } = useAuth();
  const { success, error: toastError } = useToast();

  const [activeTab, setActiveTab] = useState<'integrations' | 'reviews' | 'engagement' | 'liquidity' | 'fraud' | 'users' | 'audit' | 'database'>('integrations');
  const [engagementLogs, setEngagementLogs] = useState<any[]>([]);
  const [engagementStats, setEngagementStats] = useState({ pendingMarketingCount: 0, pendingPolicyBlockCount: 0 });
  const [blockedProfiles, setBlockedProfiles] = useState<any[]>([]);
  const [loadingEngagement, setLoadingEngagement] = useState(false);
  const [runningSweep, setRunningSweep] = useState(false);
  const [dbInfo, setDbInfo] = useState<any>(null);
  const [mysqlInfo, setMysqlInfo] = useState<any>(null);
  const [loadingDb, setLoadingDb] = useState(false);
  const [syncingMySQL, setSyncingMySQL] = useState(false);

  // First-Time Campaign Reviews state
  const [pendingReviews, setPendingReviews] = useState<any[]>([]);
  const [activeMemberCampaigns, setActiveMemberCampaigns] = useState<any[]>([]);
  const [reviewedHistory, setReviewedHistory] = useState<any[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [processingReviewId, setProcessingReviewId] = useState<string | null>(null);
  const [rejectModalCampaign, setRejectModalCampaign] = useState<any | null>(null);
  const [rejectSpamReason, setRejectSpamReason] = useState(
    'You cannot run this campaign due to spam email. Please use an actual permanent email address to run campaigns.'
  );

  // Integrations state
  const [integrations, setIntegrations] = useState<SiteIntegrations | null>(null);
  const [gscTag, setGscTag] = useState('');
  const [adsensePubId, setAdsensePubId] = useState('');
  const [adsenseScript, setAdsenseScript] = useState('');
  const [adsenseEnabled, setAdsenseEnabled] = useState(false);
  const [bannerSlot, setBannerSlot] = useState('');
  const [sidebarSlot, setSidebarSlot] = useState('');
  const [savingIntegrations, setSavingIntegrations] = useState(false);

  // Liquidity state
  const [liquidityStats, setLiquidityStats] = useState<LiquidityStats | null>(null);
  const [seedCampaigns, setSeedCampaigns] = useState<Campaign[]>([]);
  const [loadingLiquidity, setLoadingLiquidity] = useState(false);
  const [togglingLiquidity, setTogglingLiquidity] = useState(false);

  // New Seed Campaign Form State
  const [newSeedTitle, setNewSeedTitle] = useState('');
  const [newSeedUrl, setNewSeedUrl] = useState('');
  const [newSeedDuration, setNewSeedDuration] = useState<number>(30);
  const [newSeedCost, setNewSeedCost] = useState<number>(15);
  const [newSeedQuantity, setNewSeedQuantity] = useState<number>(500);
  const [newSeedMode, setNewSeedMode] = useState<'credit_paid' | 'reciprocal_1to1'>('credit_paid');
  const [addingSeed, setAddingSeed] = useState(false);

  // Fraud reports state
  const [reports, setReports] = useState<FraudReport[]>([]);
  const [loadingReports, setLoadingReports] = useState(false);

  // Users Management & Real-Time Activity State
  const [adminUsers, setAdminUsers] = useState<AdminUserSummary[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [timeFilter, setTimeFilter] = useState<
    'all' | 'last_1_min' | 'last_5_min' | 'last_30_min' | 'last_1_hour' | 'today' | 'last_7_days' | 'custom'
  >('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'banned' | 'suspended' | 'verified' | 'appeals'>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Modals for admin actions
  const [messageModalUser, setMessageModalUser] = useState<AdminUserSummary | null>(null);
  const [msgSubject, setMsgSubject] = useState('');
  const [msgBody, setMsgBody] = useState('');
  const [msgType, setMsgType] = useState<'info' | 'warning' | 'alert'>('info');
  const [msgSendEmail, setMsgSendEmail] = useState(true);
  const [sendingMsg, setSendingMsg] = useState(false);

  const [banModalUser, setBanModalUser] = useState<AdminUserSummary | null>(null);
  const [banReason, setBanReason] = useState('Violating traffic exchange rules / automated bot behavior');
  const [banSendEmail, setBanSendEmail] = useState(true);
  const [banningUser, setBanningUser] = useState(false);

  const [deleteModalUser, setDeleteModalUser] = useState<AdminUserSummary | null>(null);
  const [deleteReason, setDeleteReason] = useState('Account removed by administrator');
  const [deleteMessage, setDeleteMessage] = useState('Your account records and active campaigns have been removed by system administration. You may re-register a new account in the future if desired.');
  const [deleteSendEmail, setDeleteSendEmail] = useState(true);
  const [deletingUser, setDeletingUser] = useState(false);

  // Audit logs state
  const [auditLogs, setAuditLogs] = useState<AdminAuditLog[]>([]);

  // 1. Fetch initial admin data
  useEffect(() => {
    if (user?.role === 'admin') {
      fetchIntegrations();
      fetchCampaignReviews();
      fetchLiquidity();
      fetchReports();
      fetchAuditLogs();
    }
  }, [user]);

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchUsers();
    }
  }, [user, timeFilter, statusFilter, startDate, endDate]);

  useEffect(() => {
    if (user?.role === 'admin') {
      const timer = setTimeout(() => {
        fetchUsers();
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [userSearch]);

  const fetchCampaignReviews = async () => {
    try {
      setLoadingReviews(true);
      const res = await fetch('/api/admin/campaign-reviews');
      if (res.ok) {
        const data = await res.json();
        setPendingReviews(data.pending || []);
        setActiveMemberCampaigns(data.activeMember || []);
        setReviewedHistory(data.reviewed || []);
      }
    } catch {
      // silent
    } finally {
      setLoadingReviews(false);
    }
  };

  const handleApproveFirstCampaign = async (campaignId: string) => {
    setProcessingReviewId(campaignId);
    try {
      const res = await fetch('/api/admin/campaign-reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'approve', campaignId }),
      });
      const data = await res.json();
      if (res.ok) {
        success('Campaign Approved!', data.message || 'User is now trusted for instant future launches.');
        await fetchCampaignReviews();
        await fetchAuditLogs();
      } else {
        toastError('Approval Failed', data.error || 'Could not approve campaign');
      }
    } catch {
      toastError('Network Error', 'Failed to approve campaign');
    } finally {
      setProcessingReviewId(null);
    }
  };

  const handleRejectSpamCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectModalCampaign) return;
    setProcessingReviewId(rejectModalCampaign.campaign.id);
    try {
      const res = await fetch('/api/admin/campaign-reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reject_spam',
          campaignId: rejectModalCampaign.campaign.id,
          reason: rejectSpamReason.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        success('Rejected as Spam Email', data.message || 'Campaign blocked and escrow refunded.');
        setRejectModalCampaign(null);
        await fetchCampaignReviews();
        await fetchAuditLogs();
      } else {
        toastError('Rejection Failed', data.error || 'Could not reject campaign');
      }
    } catch {
      toastError('Network Error', 'Failed to reject campaign');
    } finally {
      setProcessingReviewId(null);
    }
  };

  const fetchEngagementLogs = async () => {
    try {
      setLoadingEngagement(true);
      const res = await fetch('/api/admin/engagement-sweep');
      if (res.ok) {
        const data = await res.json();
        setEngagementLogs(data.logs || []);
        setEngagementStats({
          pendingMarketingCount: data.pendingMarketingCount || 0,
          pendingPolicyBlockCount: data.pendingPolicyBlockCount || 0,
        });
        setBlockedProfiles(data.blockedProfiles || []);
      }
    } catch {
      // silent
    } finally {
      setLoadingEngagement(false);
    }
  };

  const handleRunEngagementSweep = async () => {
    setRunningSweep(true);
    try {
      const res = await fetch('/api/admin/engagement-sweep', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (res.ok) {
        success(
          'Re-Engagement Sweep Finished',
          `Marketing emails sent: ${data.marketingSentCount || 0}, Policy-restricted profiles: ${data.policyBlockedCount || 0}`
        );
        await fetchEngagementLogs();
        await fetchAuditLogs();
      } else {
        toastError('Sweep Failed', data.error || 'Could not run sweep');
      }
    } catch {
      toastError('Network Error', 'Failed to trigger re-engagement sweep');
    } finally {
      setRunningSweep(false);
    }
  };

  const handleRestoreBlockedProfile = async (targetUserId: string) => {
    try {
      const res = await fetch('/api/admin/engagement-sweep', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'restore_profile', targetUserId }),
      });
      if (res.ok) {
        success('Profile Restored', 'User publishing privileges have been restored.');
        await fetchEngagementLogs();
      }
    } catch {
      toastError('Network Error', 'Failed to restore profile');
    }
  };

  const fetchIntegrations = async () => {
    try {
      const res = await fetch('/api/admin/integrations');
      if (res.ok) {
        const data = await res.json();
        setIntegrations(data.integrations);
        setGscTag(cleanGscToken(data.integrations.google_site_verification_tag) || '');
        setAdsensePubId(data.integrations.google_adsense_publisher_id || '');
        setAdsenseScript(data.integrations.google_adsense_head_script || '');
        setAdsenseEnabled(data.integrations.adsense_enabled ?? false);
        setBannerSlot(data.integrations.ad_slot_dashboard_banner || '');
        setSidebarSlot(data.integrations.ad_slot_viewer_sidebar || '');
      }
    } catch (err) {
      console.warn('Failed to fetch integrations:', err);
    }
  };

  const fetchLiquidity = async () => {
    try {
      setLoadingLiquidity(true);
      const res = await fetch('/api/admin/liquidity');
      if (res.ok) {
        const data = await res.json();
        setLiquidityStats(data.stats);
        setSeedCampaigns(data.seedCampaigns || []);
      }
    } catch (err) {
      console.warn('Failed to fetch liquidity:', err);
    } finally {
      setLoadingLiquidity(false);
    }
  };

  const fetchReports = async () => {
    try {
      setLoadingReports(true);
      const res = await fetch('/api/admin/reports');
      if (res.ok) {
        const data = await res.json();
        setReports(data.reports || []);
      }
    } catch {
      // silent
    } finally {
      setLoadingReports(false);
    }
  };

  const fetchUsers = async () => {
    try {
      setLoadingUsers(true);
      const params = new URLSearchParams();
      if (timeFilter !== 'all') params.set('timeFilter', timeFilter);
      if (statusFilter !== 'all') params.set('statusFilter', statusFilter);
      if (userSearch.trim()) params.set('search', userSearch.trim());
      if (startDate) params.set('startDate', startDate);
      if (endDate) params.set('endDate', endDate);

      const res = await fetch(`/api/admin/users?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setAdminUsers(data.users || []);
      }
    } catch {
      // silent
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchAuditLogs = async () => {
    try {
      const res = await fetch('/api/admin/audit');
      if (res.ok) {
        const data = await res.json();
        setAuditLogs(data.logs || []);
      }
    } catch {
      // silent
    }
  };

  const fetchDbInfo = async () => {
    try {
      setLoadingDb(true);
      const res = await fetch('/api/admin/database');
      if (res.ok) {
        const data = await res.json();
        setDbInfo(data.info);
        setMysqlInfo(data.mysql);
      }
    } catch {
      // silent
    } finally {
      setLoadingDb(false);
    }
  };

  const handleSyncMySQL = async () => {
    try {
      setSyncingMySQL(true);
      const res = await fetch('/api/admin/database', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'sync-mysql' }),
      });
      const data = await res.json();
      if (res.ok) {
        success('MySQL Sync Complete', data.message);
        await fetchDbInfo();
      } else {
        toastError('MySQL Sync Failed', data.error || 'Could not sync to MySQL');
      }
    } catch {
      toastError('Network Error', 'Failed to reach MySQL sync API');
    } finally {
      setSyncingMySQL(false);
    }
  };

  const handleSaveIntegrations = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingIntegrations(true);

    try {
      const res = await fetch('/api/admin/integrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          google_site_verification_tag: cleanGscToken(gscTag),
          google_adsense_publisher_id: adsensePubId.trim(),
          google_adsense_head_script: adsenseScript.trim(),
          adsense_enabled: adsenseEnabled,
          ad_slot_dashboard_banner: bannerSlot.trim(),
          ad_slot_viewer_sidebar: sidebarSlot.trim(),
        }),
      });

      if (res.ok) {
        success('Integrations Saved', 'Settings updated and deployed to public meta/headers.');
        await fetchIntegrations();
        await fetchAuditLogs();
      } else {
        toastError('Failed to save settings');
      }
    } catch {
      toastError('Network error');
    } finally {
      setSavingIntegrations(false);
    }
  };

  const handleToggleLiquidityMaster = async () => {
    if (!liquidityStats) return;
    setTogglingLiquidity(true);
    const nextState = !liquidityStats.liquidity_enabled;

    try {
      const res = await fetch('/api/admin/liquidity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'toggle_liquidity',
          enabled: nextState,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setLiquidityStats(data.stats);
        success(
          nextState ? 'Liquidity Engine Activated' : 'Liquidity Engine Paused',
          nextState
            ? 'Official platform starter campaigns are now active in the exchange queue.'
            : 'Only member-created campaigns will appear in the active queue.'
        );
        await fetchAuditLogs();
      } else {
        toastError('Failed to toggle liquidity engine');
      }
    } catch {
      toastError('Network error while toggling liquidity');
    } finally {
      setTogglingLiquidity(false);
    }
  };

  const handleToggleSeedCampaign = async (campaignId: string) => {
    try {
      const res = await fetch('/api/admin/liquidity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'toggle_campaign',
          campaignId,
        }),
      });

      if (res.ok) {
        success('Campaign Status Updated');
        await fetchLiquidity();
        await fetchAuditLogs();
      } else {
        toastError('Failed to update campaign status');
      }
    } catch {
      toastError('Network error');
    }
  };

  const handleAddSeedCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSeedTitle.trim() || !newSeedUrl.trim()) {
      toastError('Validation Error', 'Title and Destination URL are required.');
      return;
    }

    setAddingSeed(true);
    try {
      const res = await fetch('/api/admin/liquidity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add_seed_campaign',
          title: newSeedTitle.trim(),
          target_url: newSeedUrl.trim(),
          required_duration_sec: newSeedDuration,
          cost_per_action: newSeedCost,
          target_quantity: newSeedQuantity,
          mode: newSeedMode,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        success('Seed Campaign Injected', 'New official starter campaign added to liquidity pool.');
        setNewSeedTitle('');
        setNewSeedUrl('');
        await fetchLiquidity();
        await fetchAuditLogs();
      } else {
        toastError(data.error || 'Failed to add seed campaign');
      }
    } catch {
      toastError('Network error');
    } finally {
      setAddingSeed(false);
    }
  };

  const handleResolveReport = async (reportId: string, action: 'verified_scam' | 'dismissed') => {
    try {
      const res = await fetch('/api/admin/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reportId, action }),
      });
      if (res.ok) {
        success('Report Resolved', `Marked as ${action}.`);
        await fetchReports();
        await fetchAuditLogs();
      } else {
        toastError('Failed to resolve report');
      }
    } catch {
      toastError('Error resolving report');
    }
  };

  const handleToggleSuspension = async (targetUserId: string, currentSuspended: boolean) => {
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetUserId, isSuspended: !currentSuspended }),
      });
      if (res.ok) {
        success('User Updated', currentSuspended ? 'User un-suspended' : 'User suspended');
        await fetchUsers();
        await fetchAuditLogs();
      } else {
        toastError('Error toggling user suspension');
      }
    } catch {
      toastError('Error toggling user suspension');
    }
  };

  const handleBanUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!banModalUser) return;
    setBanningUser(true);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'ban',
          targetUserId: banModalUser.id,
          reason: banReason,
          sendEmail: banSendEmail,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        success('User Banned', `@${banModalUser.username} has been permanently blocked. Suspension email dispatched.`);
        setBanModalUser(null);
        await fetchUsers();
        await fetchAuditLogs();
      } else {
        toastError(data.error || 'Failed to ban user');
      }
    } catch {
      toastError('Network error banning user');
    } finally {
      setBanningUser(false);
    }
  };

  const handleUnbanUser = async (targetUserId: string, username: string) => {
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'unban',
          targetUserId,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        success('Ban Lifted', `@${username} has been restored and unbanned.`);
        await fetchUsers();
        await fetchAuditLogs();
      } else {
        toastError(data.error || 'Failed to unban user');
      }
    } catch {
      toastError('Network error unbanning user');
    }
  };

  const handleDeleteUserSubmit = async () => {
    if (!deleteModalUser) return;
    setDeletingUser(true);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'delete',
          targetUserId: deleteModalUser.id,
          sendEmail: deleteSendEmail,
          reason: deleteReason,
          message: deleteMessage,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        success('User Deleted', `User @${deleteModalUser.username} removed. Confirmation email dispatched.`);
        setDeleteModalUser(null);
        await fetchUsers();
        await fetchAuditLogs();
      } else {
        toastError(data.error || 'Failed to delete user');
      }
    } catch {
      toastError('Network error deleting user');
    } finally {
      setDeletingUser(false);
    }
  };

  const handleSendMessageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageModalUser) return;
    if (!msgSubject.trim() || !msgBody.trim()) {
      toastError('Subject and message body are required.');
      return;
    }

    setSendingMsg(true);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'message',
          targetUserId: messageModalUser.id,
          subject: msgSubject,
          message: msgBody,
          msgType,
          sendEmail: msgSendEmail,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        success('Message Dispatched', data.message || `Message dispatched to @${messageModalUser.username}.`);
        setMessageModalUser(null);
        setMsgSubject('');
        setMsgBody('');
        await fetchAuditLogs();
      } else {
        toastError(data.error || 'Failed to send message');
      }
    } catch {
      toastError('Network error sending message');
    } finally {
      setSendingMsg(false);
    }
  };

  // Stealth 404 Guard:
  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-obsidian-canvas flex items-center justify-center text-slate-800 dark:text-white text-xs">
        <RotateCw className="w-6 h-6 text-brand animate-spin" />
      </div>
    );
  }

  // If not admin, return standard 404 stealth response
  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-obsidian-canvas flex flex-col items-center justify-center text-slate-900 dark:text-white p-6 text-center space-y-3">
        <h1 className="text-4xl font-black font-mono text-slate-400">404</h1>
        <h2 className="text-lg font-black">This page could not be found.</h2>
        <p className="text-xs text-slate-500 font-medium">The requested URL does not exist on this server.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white p-6 sm:p-10 space-y-8 transition-colors">
      <head>
        <meta name="robots" content="noindex, nofollow" />
      </head>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/10">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-rose-50 dark:bg-semantic-crimson/15 text-rose-600 dark:text-semantic-crimson border border-rose-200 dark:border-semantic-crimson/30">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-black text-rose-600 dark:text-semantic-crimson uppercase tracking-wider font-mono">
                RESTRICTED ISOLATED ENVIRONMENT
              </span>
              <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                TrafiLoop System Administration Console
              </h1>
            </div>
          </div>
        </div>

        {/* Tab Switcher & Theme Toggle */}
        <div className="flex items-center gap-3">
          <div className="flex flex-wrap items-center gap-1 bg-white dark:bg-obsidian-card p-1 rounded-2xl border border-slate-200 dark:border-obsidian-border shadow-sm">
            <button
              onClick={() => setActiveTab('integrations')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                activeTab === 'integrations'
                  ? 'bg-brand text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>GSC & AdSense</span>
            </button>
            <button
              onClick={() => {
                setActiveTab('reviews');
                fetchCampaignReviews();
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                activeTab === 'reviews'
                  ? 'bg-brand text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Campaign Reviews</span>
              {pendingReviews.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] font-black bg-rose-500 text-white">
                  {pendingReviews.length}
                </span>
              )}
            </button>
            <button
              onClick={() => {
                setActiveTab('engagement');
                fetchEngagementLogs();
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                activeTab === 'engagement'
                  ? 'bg-brand text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Email Automation</span>
            </button>
            <button
              onClick={() => setActiveTab('liquidity')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                activeTab === 'liquidity'
                  ? 'bg-brand text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Liquidity Engine</span>
            </button>
            <button
              onClick={() => setActiveTab('fraud')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                activeTab === 'fraud'
                  ? 'bg-brand text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Fraud Reports ({reports.filter((r) => r.status === 'pending').length})</span>
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                activeTab === 'users'
                  ? 'bg-brand text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>User Moderation</span>
            </button>
            <button
              onClick={() => setActiveTab('audit')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                activeTab === 'audit'
                  ? 'bg-brand text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Audit Logs</span>
            </button>
            <button
              onClick={() => {
                setActiveTab('database');
                fetchDbInfo();
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                activeTab === 'database'
                  ? 'bg-brand text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>Database & Persistence</span>
            </button>
          </div>

          <ThemeToggle />
        </div>
      </div>

      {/* ==================================================================== */}
      {/* TAB 1: GOOGLE SEARCH CONSOLE & ADSENSE INTEGRATION PANEL */}
      {/* ==================================================================== */}
      {activeTab === 'integrations' && (
        <div className="max-w-4xl space-y-6">
          <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 sm:p-8 space-y-6 shadow-sm">
            <div className="space-y-1">
              <h3 className="font-black text-base text-slate-900 dark:text-white">Google Search Console Integration</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                Save your Google Search Console verification meta tag. It is automatically injected into the root <code className="bg-slate-100 dark:bg-white/10 px-1 py-0.5 rounded font-mono text-[11px]">&lt;head&gt;</code> of TrafiLoop.org so Google can verify ownership instantly.
              </p>
            </div>

            <form onSubmit={handleSaveIntegrations} className="space-y-5 text-xs">
              <div className="space-y-1.5">
                <label className="font-bold text-slate-800 dark:text-slate-300">Google Site Verification Tag Content</label>
                <input
                  type="text"
                  value={gscTag}
                  onChange={(e) => setGscTag(e.target.value)}
                  placeholder="d5c7_5AYzJz25ZLyR0sx-QmuK7Ju8kxVZJladZ1SaYI (or full <meta...> tag)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white font-mono placeholder-slate-400 focus:outline-none focus:border-brand"
                />
                <p className="text-[11px] text-slate-500">
                  Accepts either the raw token or the complete <code className="font-mono text-[10px]">&lt;meta name=&quot;google-site-verification&quot; content=&quot;...&quot; /&gt;</code> tag. It will be cleanly parsed automatically.
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-white/5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-black text-base text-slate-900 dark:text-white">Google AdSense Integration</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                      Inject official AdSense ads and publisher tags across monetized dashboard views.
                    </p>
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={adsenseEnabled}
                      onChange={(e) => setAdsenseEnabled(e.target.checked)}
                      className="w-4 h-4 rounded text-brand focus:ring-brand"
                    />
                    <span className="font-bold text-slate-800 dark:text-slate-200">AdSense Enabled</span>
                  </label>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">Publisher Client ID</label>
                    <input
                      type="text"
                      value={adsensePubId}
                      onChange={(e) => setAdsensePubId(e.target.value)}
                      placeholder="ca-pub-9876543210987654"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white font-mono placeholder-slate-400 focus:outline-none focus:border-brand"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">Custom Head Script Tag</label>
                    <textarea
                      rows={2}
                      value={adsenseScript}
                      onChange={(e) => setAdsenseScript(e.target.value)}
                      placeholder='<script async src="https://pagead2.googlesyndication.com/..."></script>'
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white font-mono placeholder-slate-400 focus:outline-none focus:border-brand"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 dark:text-slate-300">Dashboard Banner Slot ID</label>
                      <input
                        type="text"
                        value={bannerSlot}
                        onChange={(e) => setBannerSlot(e.target.value)}
                        placeholder="1234567890"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white font-mono placeholder-slate-400 focus:outline-none focus:border-brand"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 dark:text-slate-300">Viewer Sidebar Slot ID</label>
                      <input
                        type="text"
                        value={sidebarSlot}
                        onChange={(e) => setSidebarSlot(e.target.value)}
                        placeholder="0987654321"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white font-mono placeholder-slate-400 focus:outline-none focus:border-brand"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={savingIntegrations}
                  className="px-6 py-2.5 rounded-xl font-bold bg-brand hover:bg-brand-hover text-white shadow-md shadow-brand/20 transition-all flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  <span>{savingIntegrations ? 'Saving...' : 'Save Configuration'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 2: PLATFORM LIQUIDITY & STARTER CAMPAIGN ENGINE */}
      {/* ==================================================================== */}
      {activeTab === 'liquidity' && (
        <div className="space-y-6">
          {/* Master Liquidity Engine Control Switch */}
          <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 sm:p-8 space-y-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-500" />
                  <h3 className="font-black text-lg text-slate-900 dark:text-white">
                    Platform Seed Liquidity Engine
                  </h3>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      liquidityStats?.liquidity_enabled
                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25'
                        : 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/25'
                    }`}
                  >
                    {liquidityStats?.liquidity_enabled ? 'Active In Exchange Pool' : 'Paused / Member Only'}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 max-w-2xl font-medium">
                  Bootstraps early platform exchange queues by injecting verified, high-payout starter campaigns (such as <code className="text-sky-600 dark:text-sky-400 font-bold">oklaablog.blogspot.com</code>). When active, incoming visitors always have websites to visit, earn starter credits from, and keep community liquidity flowing.
                </p>
              </div>

              <button
                onClick={handleToggleLiquidityMaster}
                disabled={togglingLiquidity}
                className={`px-5 py-2.5 rounded-2xl text-xs font-black shadow-md transition-all flex items-center gap-2 shrink-0 ${
                  liquidityStats?.liquidity_enabled
                    ? 'bg-amber-600 hover:bg-amber-700 text-white'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                }`}
              >
                {liquidityStats?.liquidity_enabled ? (
                  <>
                    <Pause className="w-4 h-4" />
                    <span>Pause Starter Liquidity</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    <span>Activate Starter Liquidity</span>
                  </>
                )}
              </button>
            </div>

            {/* 4 Liquidity Health Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5 space-y-1">
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Active Starter Pools</span>
                <div className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
                  {liquidityStats?.active_starter_campaigns ?? 0}
                  <span className="text-xs font-medium text-slate-500 ml-1">
                    / {liquidityStats?.total_starter_campaigns ?? 0}
                  </span>
                </div>
                <span className="text-[10px] text-sky-600 dark:text-sky-400 font-bold block">
                  Platform Funded Listings
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5 space-y-1">
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Starter Escrow Reserves</span>
                <div className="text-2xl font-black text-amber-600 dark:text-amber-400 tabular-nums">
                  {(liquidityStats?.total_starter_escrow ?? 0).toLocaleString()}
                  <span className="text-xs font-bold text-slate-500 ml-1">Coins</span>
                </div>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold block">
                  100% Guaranteed Viewer Payouts
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5 space-y-1">
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Active Member Campaigns</span>
                <div className="text-2xl font-black text-slate-900 dark:text-white tabular-nums">
                  {liquidityStats?.active_member_campaigns ?? 0}
                  <span className="text-xs font-medium text-slate-500 ml-1">
                    / {liquidityStats?.total_member_campaigns ?? 0}
                  </span>
                </div>
                <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold block">
                  User Escrow: {(liquidityStats?.total_member_escrow ?? 0).toLocaleString()} Coins
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5 space-y-1">
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">Total Verified Views</span>
                <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {(liquidityStats?.total_views_delivered ?? 0).toLocaleString()}
                </div>
                <span className="text-[10px] text-slate-500 font-medium block">
                  Dwell-Time Enforced (15s–180s)
                </span>
              </div>
            </div>
          </div>

          {/* Add New Starter Campaign Form */}
          <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 sm:p-8 space-y-5 shadow-sm">
            <div className="flex items-center gap-2">
              <Plus className="w-5 h-5 text-brand" />
              <h3 className="font-black text-base text-slate-900 dark:text-white">
                Inject New Platform Starter Campaign
              </h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
              Create an official starter campaign that pays viewers high rewards to visit and keep the community active.
            </p>

            <form onSubmit={handleAddSeedCampaign} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-800 dark:text-slate-300">Campaign Title</label>
                  <input
                    type="text"
                    value={newSeedTitle}
                    onChange={(e) => setNewSeedTitle(e.target.value)}
                    placeholder="e.g. Oklaa Blog - Web Architecture Insights"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white font-medium focus:outline-none focus:border-brand"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-slate-800 dark:text-slate-300">Target Website Destination URL</label>
                  <input
                    type="url"
                    value={newSeedUrl}
                    onChange={(e) => setNewSeedUrl(e.target.value)}
                    placeholder="https://oklaablog.blogspot.com/"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white font-mono focus:outline-none focus:border-brand"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-800 dark:text-slate-300">Dwell Stay Requirement</label>
                  <select
                    value={newSeedDuration}
                    onChange={(e) => setNewSeedDuration(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white font-medium focus:outline-none focus:border-brand"
                  >
                    <option value={15}>15 Seconds</option>
                    <option value={30}>30 Seconds (Standard)</option>
                    <option value={45}>45 Seconds</option>
                    <option value={60}>60 Seconds</option>
                    <option value={120}>120 Seconds</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-slate-800 dark:text-slate-300">Reward per View (Coins)</label>
                  <input
                    type="number"
                    min={5}
                    max={100}
                    value={newSeedCost}
                    onChange={(e) => setNewSeedCost(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white font-mono font-bold focus:outline-none focus:border-brand"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-slate-800 dark:text-slate-300">Target Views Quantity</label>
                  <input
                    type="number"
                    min={50}
                    max={10000}
                    step={50}
                    value={newSeedQuantity}
                    onChange={(e) => setNewSeedQuantity(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white font-mono font-bold focus:outline-none focus:border-brand"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-slate-800 dark:text-slate-300">Economy Mode</label>
                  <select
                    value={newSeedMode}
                    onChange={(e) => setNewSeedMode(e.target.value as 'credit_paid' | 'reciprocal_1to1')}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white font-medium focus:outline-none focus:border-brand"
                  >
                    <option value="credit_paid">Credit-Paid (Coins)</option>
                    <option value="reciprocal_1to1">1:1 Reciprocal Loop</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={addingSeed}
                  className="px-6 py-2.5 rounded-xl font-bold bg-brand hover:bg-brand-hover text-white shadow-md shadow-brand/20 transition-all flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>{addingSeed ? 'Adding...' : 'Inject Starter Campaign'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Seed Campaigns List */}
          <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 sm:p-8 space-y-4 shadow-sm">
            <h3 className="font-black text-base text-slate-900 dark:text-white">
              Configured Starter Liquidity Campaigns ({seedCampaigns.length})
            </h3>

            <div className="space-y-3">
              {seedCampaigns.map((sc) => (
                <div
                  key={sc.id}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
                >
                  <div className="space-y-1 max-w-xl">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                        {sc.title}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                          sc.status === 'active'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                            : 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
                        }`}
                      >
                        {sc.status}
                      </span>
                    </div>

                    <a
                      href={sc.target_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1 font-bold truncate max-w-md"
                    >
                      <span>{sc.target_url}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>

                    <div className="flex items-center gap-4 text-slate-500 pt-1">
                      <span className="flex items-center gap-1 font-bold text-slate-700 dark:text-slate-300">
                        <Clock className="w-3.5 h-3.5 text-amber-500" />
                        {sc.required_duration_sec}s Dwell
                      </span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">
                        +{sc.cost_per_action} Coins Reward
                      </span>
                      <span>
                        Delivered: {sc.completed_quantity} / {sc.target_quantity}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleToggleSeedCampaign(sc.id)}
                      className={`px-4 py-2 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                        sc.status === 'active'
                          ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 hover:bg-amber-500/25 border border-amber-500/30'
                          : 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-500/25 border border-emerald-500/30'
                      }`}
                    >
                      {sc.status === 'active' ? (
                        <>
                          <Pause className="w-3.5 h-3.5" />
                          <span>Pause</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5" />
                          <span>Resume</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 1B: FIRST-TIME CAMPAIGN EMAIL & QUALITY REVIEWS */}
      {/* ==================================================================== */}
      {activeTab === 'reviews' && (
        <div className="space-y-6">
          <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-black text-base text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-brand" />
                <span>First-Time Campaign Review Queue ({pendingReviews.length})</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 font-medium">
                Every user&apos;s first campaign waits here for human email inspection. Approve legitimate publishers once so their future campaigns launch automatically; reject spam-looking emails with clear feedback.
              </p>
            </div>
            <button
              type="button"
              onClick={fetchCampaignReviews}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-800 dark:text-white flex items-center gap-1.5 shrink-0"
            >
              <RotateCw className={`w-3.5 h-3.5 ${loadingReviews ? 'animate-spin' : ''}`} />
              <span>Refresh Queue</span>
            </button>
          </div>

          {/* Pending Reviews */}
          <div className="space-y-3">
            {pendingReviews.length === 0 ? (
              <div className="rounded-3xl border border-slate-200 dark:border-white/5 bg-white dark:bg-obsidian-card p-12 text-center text-xs text-slate-500 font-bold">
                No first-time campaigns waiting for review. All pending creators are caught up!
              </div>
            ) : (
              pendingReviews.map((item) => {
                const camp = item.campaign;
                const creator = item.creator;
                const busy = processingReviewId === camp.id;
                return (
                  <div
                    key={camp.id}
                    className="rounded-2xl border border-amber-300 dark:border-amber-500/30 bg-white dark:bg-obsidian-card p-5 space-y-4 shadow-sm"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="space-y-2 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                            Pending One-Time Approval
                          </span>
                          <span className="text-[11px] font-mono text-slate-500">
                            {new Date(camp.created_at).toLocaleString()}
                          </span>
                        </div>

                        <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                          {camp.title}
                        </h4>

                        <a
                          href={camp.target_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-mono text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1 break-all"
                        >
                          <span>{camp.target_url}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>

                        {/* Creator Email Inspection Box */}
                        <div className="mt-2 p-3 rounded-xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                          <div>
                            <span className="text-[10px] uppercase font-bold text-slate-400 block">
                              Account Email (Inspect Closely)
                            </span>
                            <span className="font-mono font-black text-slate-900 dark:text-white flex items-center gap-1 break-all">
                              <Mail className="w-3.5 h-3.5 text-brand shrink-0" />
                              {creator?.email || 'Unknown'}
                            </span>
                            {creator?.canonical_email && creator.canonical_email !== creator.email && (
                              <span className="text-[10px] font-mono text-amber-600 block">
                                Canonical: {creator.canonical_email}
                              </span>
                            )}
                          </div>
                          <div>
                            <span className="text-[10px] uppercase font-bold text-slate-400 block">
                              Creator Username &amp; Site
                            </span>
                            <span className="font-bold text-slate-800 dark:text-slate-200 block">
                              @{creator?.username || camp.creator_username}
                            </span>
                            <span className="text-[11px] font-mono text-slate-500 block truncate">
                              {creator?.website_domain || 'No domain'}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] uppercase font-bold text-slate-400 block">
                              Campaign Terms
                            </span>
                            <span className="font-bold text-slate-800 dark:text-slate-200 block">
                              {camp.mode === 'credit_paid' ? `${camp.cost_per_action} coins/view` : '1:1 Reciprocal'} • {camp.required_duration_sec}s
                            </span>
                            <span className="text-[11px] text-slate-500 block">
                              Target: {camp.target_quantity} views
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Approve / Reject Controls */}
                      <div className="flex flex-col sm:flex-row lg:flex-col gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleApproveFirstCampaign(camp.id)}
                          className="px-4 py-2.5 rounded-xl text-xs font-black bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white shadow-md shadow-emerald-600/20 flex items-center justify-center gap-1.5 transition-all"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>{busy ? 'Processing...' : 'Approve & Trust (1-Time)'}</span>
                        </button>

                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => {
                            setRejectModalCampaign(item);
                            setRejectSpamReason(
                              'You cannot run this campaign due to spam email. Please use an actual permanent email address to run campaigns.'
                            );
                          }}
                          className="px-4 py-2.5 rounded-xl text-xs font-bold bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 dark:text-rose-400 border border-rose-500/30 flex items-center justify-center gap-1.5 transition-all"
                        >
                          <Ban className="w-4 h-4" />
                          <span>Reject: Spam Email</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Active Community Campaigns (One-Click Remove & Ban) */}
          <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-black text-sm text-slate-900 dark:text-white">
                  Active Community Campaigns ({activeMemberCampaigns.length})
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Live member-submitted campaigns currently visible to users. Remove any suspicious links immediately.
                </p>
              </div>
            </div>

            {activeMemberCampaigns.length === 0 ? (
              <div className="p-6 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas text-center text-xs text-slate-500 font-semibold">
                No active third-party member campaigns right now.
              </div>
            ) : (
              <div className="space-y-2.5 text-xs">
                {activeMemberCampaigns.map((item) => {
                  const camp = item.campaign;
                  const creator = item.creator;
                  return (
                    <div
                      key={camp.id}
                      className="p-4 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                            {camp.platform} • {camp.mode}
                          </span>
                          <span className="font-extrabold text-slate-900 dark:text-white truncate">
                            {camp.title}
                          </span>
                        </div>
                        <a
                          href={camp.target_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] font-mono text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1 break-all"
                        >
                          <span>{camp.target_url}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                        <div className="text-[11px] font-mono text-slate-500">
                          @{creator?.username || camp.creator_username} ({creator?.email || 'Unknown email'}) • {camp.completed_quantity}/{camp.target_quantity} views
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={processingReviewId === camp.id}
                        onClick={() => {
                          setRejectModalCampaign(item);
                          setRejectSpamReason(
                            'Campaign removed by administration due to prohibited referral/bot URL or spam account.'
                          );
                        }}
                        className="px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 dark:text-rose-400 border border-rose-500/30 flex items-center justify-center gap-1.5 shrink-0 transition-all"
                      >
                        <Ban className="w-3.5 h-3.5" />
                        <span>Remove &amp; Block Creator</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Recently Reviewed History */}
          {reviewedHistory.length > 0 && (
            <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 space-y-3 shadow-sm">
              <h4 className="font-black text-sm text-slate-900 dark:text-white">
                Recent Campaign Approval Decisions
              </h4>
              <div className="space-y-2 text-xs">
                {reviewedHistory.map((item) => (
                  <div
                    key={item.campaign.id}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <span className="font-bold text-slate-900 dark:text-white block truncate">
                        {item.campaign.title}
                      </span>
                      <span className="text-[11px] font-mono text-slate-500">
                        @{item.creator?.username} ({item.creator?.email})
                      </span>
                      {item.campaign.review_note && (
                        <span className="text-[11px] text-slate-600 dark:text-slate-400 block mt-0.5">
                          Note: {item.campaign.review_note}
                        </span>
                      )}
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase shrink-0 ${
                        item.campaign.status === 'rejected'
                          ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                          : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {item.campaign.status === 'rejected' ? 'Rejected (Spam Email)' : 'Approved'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Reject Spam Email Modal */}
      {rejectModalCampaign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-white/5">
              <h3 className="font-black text-sm text-rose-600 dark:text-rose-400 flex items-center gap-2">
                <Ban className="w-4 h-4" />
                <span>Reject Campaign: Spam Email Review</span>
              </h3>
              <button
                type="button"
                onClick={() => setRejectModalCampaign(null)}
                className="p-1 text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/10 text-xs space-y-1">
              <div className="text-slate-500">Creator Email:</div>
              <div className="font-mono font-bold text-slate-900 dark:text-white">
                {rejectModalCampaign.creator?.email}
              </div>
            </div>

            <form onSubmit={handleRejectSpamCampaign} className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700 dark:text-slate-300">
                  Review Notice Shown to User
                </label>
                <textarea
                  rows={3}
                  value={rejectSpamReason}
                  onChange={(e) => setRejectSpamReason(e.target.value)}
                  required
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-obsidian-border bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRejectModalCampaign(null)}
                  className="px-4 py-2 rounded-xl font-bold text-slate-600 dark:text-slate-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={Boolean(processingReviewId)}
                  className="px-5 py-2 rounded-xl font-black bg-rose-600 hover:bg-rose-700 text-white shadow-md"
                >
                  {processingReviewId ? 'Rejecting...' : 'Reject & Refund Escrow'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 3: FRAUD & SCAM REPORTS QUEUE */}
      {/* ==================================================================== */}
      {activeTab === 'fraud' && (
        <div className="space-y-4">
          <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 shadow-sm">
            <h3 className="font-black text-base text-slate-900 dark:text-white">Active Fraud Reports</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 font-medium">
              User submissions flagging broken targets, malicious scripts, frame-busting exploits, or abusive campaigns.
            </p>
          </div>

          <div className="space-y-3">
            {reports.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 dark:border-white/5 bg-white dark:bg-obsidian-card p-12 text-center text-xs text-slate-500 font-bold">
                No active fraud reports in queue.
              </div>
            ) : (
              reports.map((report) => (
                <div
                  key={report.id}
                  className="rounded-2xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs shadow-sm"
                >
                  <div className="space-y-1 max-w-xl">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-slate-900 dark:text-white">
                        Reason: {report.reason_category}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                          report.status === 'pending'
                            ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
                            : report.status === 'verified_scam'
                            ? 'bg-rose-500/15 text-rose-700 dark:text-rose-400'
                            : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {report.status}
                      </span>
                    </div>

                    <p className="text-slate-600 dark:text-slate-300 font-medium">
                      Description: {report.description}
                    </p>
                    <span className="text-[10px] text-slate-400 font-mono block">
                      Target Campaign ID: {report.reported_campaign_id}
                    </span>
                  </div>

                  {report.status === 'pending' && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleResolveReport(report.id, 'verified_scam')}
                        className="px-3 py-1.5 rounded-xl font-bold bg-rose-600 hover:bg-rose-700 text-white"
                      >
                        Confirm Scam (Suspend Campaign)
                      </button>
                      <button
                        onClick={() => handleResolveReport(report.id, 'dismissed')}
                        className="px-3 py-1.5 rounded-xl font-bold bg-slate-200 dark:bg-white/10 hover:bg-slate-300 text-slate-800 dark:text-white"
                      >
                        Dismiss
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 4: USER MODERATION & LIVE ACTIVITY INTELLIGENCE */}
      {/* ==================================================================== */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          {/* Main User Registry Container */}
          <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 space-y-6 shadow-sm">
            {/* Header & Telemetry Pills */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <h3 className="font-black text-lg text-slate-900 dark:text-white flex items-center gap-2">
                    <Users className="w-5 h-5 text-brand" />
                    Registered Users &amp; Live Activity Intelligence
                  </h3>
                  <button
                    onClick={() => fetchUsers()}
                    disabled={loadingUsers}
                    title="Refresh user list"
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/5 text-slate-500 transition-colors"
                  >
                    <RotateCw className={`w-3.5 h-3.5 ${loadingUsers ? 'animate-spin text-brand' : ''}`} />
                  </button>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 font-medium mt-1">
                  Monitor active traffic members, inspect verified website backlinks, audit delivered views, and manage moderation sanctions.
                </p>
              </div>

              {/* Quick Telemetry Counters */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs">
                  <span className="text-slate-500 mr-1.5 font-medium">Total:</span>
                  <span className="font-black text-slate-900 dark:text-white font-mono">{adminUsers.length}</span>
                </div>
                <div className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-600 dark:text-emerald-400">
                  <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse mr-1.5" />
                  <span className="font-bold">Active Now:</span>{' '}
                  <span className="font-black font-mono ml-1">
                    {adminUsers.filter((u) => u.is_online).length}
                  </span>
                </div>
                {adminUsers.filter((u) => u.is_banned).length > 0 && (
                  <div className="px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-600 dark:text-rose-400">
                    <span className="font-bold">Banned:</span>{' '}
                    <span className="font-black font-mono ml-1">
                      {adminUsers.filter((u) => u.is_banned).length}
                    </span>
                  </div>
                )}
                {adminUsers.filter((u) => u.appeal_status === 'pending').length > 0 && (
                  <div className="px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-xs text-amber-600 dark:text-amber-400 animate-pulse">
                    <span className="font-bold">Appeals Pending:</span>{' '}
                    <span className="font-black font-mono ml-1">
                      {adminUsers.filter((u) => u.appeal_status === 'pending').length}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Filter Toolbar: Time Presets, Date Picker & Status */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5 space-y-4">
              {/* Row 1: Time Range Filter Buttons */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
                  <Clock className="w-3.5 h-3.5 text-brand" />
                  <span>Activity Time Range:</span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: 'all', label: 'All Time' },
                      { id: 'last_1_min', label: '1 Min' },
                      { id: 'last_5_min', label: '5 Min' },
                      { id: 'last_30_min', label: '30 Min' },
                      { id: 'last_1_hour', label: '1 Hour' },
                      { id: 'today', label: 'Today (24h)' },
                      { id: 'last_7_days', label: '7 Days' },
                      { id: 'custom', label: 'Custom Date' },
                    ] as const
                  ).map((preset) => (
                    <button
                      key={preset.id}
                      onClick={() => setTimeFilter(preset.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                        timeFilter === preset.id
                          ? 'bg-brand text-white shadow-xs scale-102'
                          : 'bg-white dark:bg-obsidian-card hover:bg-slate-200 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/10'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Date Inputs (Conditional) */}
              {timeFilter === 'custom' && (
                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-200 dark:border-white/5 animate-fadeIn">
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-medium text-slate-500">From:</label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-obsidian-card text-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-medium text-slate-500">To:</label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-obsidian-card text-slate-900 dark:text-white"
                    />
                  </div>
                  {(startDate || endDate) && (
                    <button
                      onClick={() => {
                        setStartDate('');
                        setEndDate('');
                      }}
                      className="text-xs text-rose-500 hover:underline font-bold"
                    >
                      Clear Dates
                    </button>
                  )}
                </div>
              )}

              {/* Row 2: Search Input & Status Filter Dropdown */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2 border-t border-slate-200 dark:border-white/5">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search by username, email, website domain, or canonical address..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-obsidian-card text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-brand"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as any)}
                    className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-obsidian-card text-slate-900 dark:text-white focus:outline-none focus:border-brand"
                  >
                    <option value="all">All Statuses</option>
                    <option value="active">Active Only</option>
                    <option value="banned">Permanently Banned</option>
                    <option value="suspended">Suspended</option>
                    <option value="verified">Email Verified</option>
                    <option value="appeals">Appeals Pending</option>
                  </select>
                </div>
              </div>
            </div>

            {/* User Cards / List */}
            <div className="space-y-4">
              {loadingUsers ? (
                <div className="py-12 text-center space-y-2">
                  <RotateCw className="w-6 h-6 animate-spin text-brand mx-auto" />
                  <p className="text-xs text-slate-500 font-bold">Querying user registry &amp; live activity...</p>
                </div>
              ) : adminUsers.length === 0 ? (
                <div className="py-12 text-center space-y-2 border border-dashed border-slate-200 dark:border-white/10 rounded-2xl">
                  <Users className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
                  <p className="text-xs text-slate-500 font-bold">No users match your active time &amp; status filters.</p>
                  <button
                    onClick={() => {
                      setTimeFilter('all');
                      setStatusFilter('all');
                      setUserSearch('');
                      setStartDate('');
                      setEndDate('');
                    }}
                    className="text-xs text-brand hover:underline font-bold"
                  >
                    Reset all filters
                  </button>
                </div>
              ) : (
                adminUsers.map((u) => (
                  <div
                    key={u.id}
                    className={`p-5 rounded-2xl border transition-all ${
                      u.is_banned
                        ? 'bg-rose-50/40 dark:bg-rose-950/15 border-rose-200 dark:border-rose-900/40'
                        : u.appeal_status === 'pending'
                        ? 'bg-amber-50/40 dark:bg-amber-950/15 border-amber-300 dark:border-amber-900/40'
                        : 'bg-slate-50 dark:bg-obsidian-canvas border-slate-200 dark:border-white/5 hover:border-slate-300 dark:hover:border-white/10'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      {/* Left: User Identity & Verified Website Backlink */}
                      <div className="space-y-2 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          {/* Online status indicator dot */}
                          <span
                            className={`w-2.5 h-2.5 rounded-full ${
                              u.is_online
                                ? 'bg-emerald-500 ring-4 ring-emerald-500/20 animate-pulse'
                                : 'bg-slate-300 dark:bg-slate-600'
                            }`}
                            title={u.is_online ? 'Active right now' : `Last active ${u.last_active_relative}`}
                          />
                          <span className="font-black text-sm text-slate-900 dark:text-white font-mono">
                            @{u.username}
                          </span>
                          {u.display_name && u.display_name !== u.username && (
                            <span className="text-xs text-slate-500 font-medium">({u.display_name})</span>
                          )}
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                              u.role === 'admin'
                                ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                                : 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20'
                            }`}
                          >
                            {u.role.toUpperCase()}
                          </span>
                          {u.is_banned && (
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-600 text-white flex items-center gap-1">
                              <Ban className="w-3 h-3" /> BANNED
                            </span>
                          )}
                          {u.is_suspended && !u.is_banned && (
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500 text-white">
                              SUSPENDED
                            </span>
                          )}
                          {u.email_verified && (
                            <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center gap-1 border border-emerald-500/20">
                              <CheckCircle2 className="w-3 h-3" /> Verified
                            </span>
                          )}
                        </div>

                        {/* Email & Canonical Address */}
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                          <span className="flex items-center gap-1.5 font-mono">
                            <Mail className="w-3.5 h-3.5 text-slate-400" />
                            {u.email}
                          </span>
                          {u.canonical_email && u.canonical_email !== u.email && (
                            <span className="text-[11px] text-slate-500 font-mono">
                              (Canonical: {u.canonical_email})
                            </span>
                          )}
                        </div>

                        {/* Primary Website: Guaranteed Do-Follow Link */}
                        {u.website && (
                          <div className="flex items-center gap-2 pt-1">
                            <Globe className="w-3.5 h-3.5 text-brand shrink-0" />
                            <a
                              href={u.website.startsWith('http') ? u.website : `https://${u.website}`}
                              target="_blank"
                              rel="dofollow noopener"
                              className="text-xs font-bold text-brand hover:underline flex items-center gap-1 font-mono group"
                              title="Verified publisher backlink with rel=dofollow"
                            >
                              <span>{u.website.replace(/^https?:\/\//, '')}</span>
                              <ExternalLink className="w-3 h-3 opacity-60 group-hover:opacity-100 transition-opacity" />
                            </a>
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold">
                              Do-Follow Link
                            </span>
                          </div>
                        )}

                        {/* Ban Details & Appeal Notice (if banned) */}
                        {u.is_banned && (
                          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-700 dark:text-rose-300 space-y-1 mt-2">
                            <div className="flex items-center gap-1.5 font-bold">
                              <AlertCircle className="w-3.5 h-3.5" />
                              <span>Ban Reason: {u.ban_reason || 'Rules violation'}</span>
                            </div>
                            {u.appeal_status === 'pending' && (
                              <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200 mt-2 space-y-1.5">
                                <span className="font-bold block text-[11px]">Submitted Ban Appeal:</span>
                                <p className="italic text-xs font-sans">&ldquo;{u.appeal_message}&rdquo;</p>
                                <div className="pt-1">
                                  <button
                                    onClick={() => handleUnbanUser(u.id, u.username)}
                                    className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-all shadow-xs"
                                  >
                                    Approve Appeal &amp; Lift Ban
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Center: Live Performance & Activity Metrics */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {/* Views Gained (Delivered to Campaigns) */}
                        <div className="p-2.5 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-center min-w-20">
                          <span className="text-[10px] text-slate-500 block font-medium">Views Gained</span>
                          <span className="text-xs font-black text-slate-900 dark:text-white font-mono flex items-center justify-center gap-1">
                            <TrendingUp className="w-3 h-3 text-emerald-500" />
                            {u.views_gained.toLocaleString()}
                          </span>
                        </div>

                        {/* Views Completed (Watched as Viewer) */}
                        <div className="p-2.5 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-center min-w-20">
                          <span className="text-[10px] text-slate-500 block font-medium">Views Watched</span>
                          <span className="text-xs font-black text-slate-900 dark:text-white font-mono flex items-center justify-center gap-1">
                            <Eye className="w-3 h-3 text-brand" />
                            {u.views_completed.toLocaleString()}
                          </span>
                        </div>

                        {/* Coin Wallet Balance */}
                        <div className="p-2.5 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-center min-w-20">
                          <span className="text-[10px] text-slate-500 block font-medium">Coins</span>
                          <span className="text-xs font-black text-amber-500 font-mono flex items-center justify-center gap-1">
                            <Coins className="w-3 h-3" />
                            {u.coins_balance.toLocaleString()}
                          </span>
                        </div>

                        {/* Trust Score */}
                        <div className="p-2.5 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-center min-w-20">
                          <span className="text-[10px] text-slate-500 block font-medium">Trust Score</span>
                          <span
                            className={`text-xs font-black font-mono flex items-center justify-center gap-1 ${
                              u.trust_score >= 80
                                ? 'text-emerald-500'
                                : u.trust_score >= 50
                                ? 'text-amber-500'
                                : 'text-rose-500'
                            }`}
                          >
                            <ShieldCheck className="w-3 h-3" />
                            {u.trust_score}/100
                          </span>
                        </div>

                        {/* Last Active relative badge */}
                        <div className="p-2.5 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-center min-w-24">
                          <span className="text-[10px] text-slate-500 block font-medium">Last Active</span>
                          <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 flex items-center justify-center gap-1">
                            <Clock className="w-3 h-3 text-slate-400" />
                            {u.last_active_relative}
                          </span>
                        </div>
                      </div>

                      {/* Right: Moderation Actions Toolbar */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {/* Action 1: Send Message / Email */}
                        <button
                          onClick={() => {
                            setMessageModalUser(u);
                            setMsgSubject(`Important message from TrafiLoop Administration`);
                            setMsgBody('');
                            setMsgType('info');
                          }}
                          className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-obsidian-card hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/10 transition-all flex items-center gap-1.5 shadow-2xs"
                          title="Send direct email / in-app alert"
                        >
                          <Mail className="w-3.5 h-3.5 text-brand" />
                          <span>Message</span>
                        </button>

                        {/* Action 2: Ban / Unban Toggle */}
                        {u.is_banned ? (
                          <button
                            onClick={() => handleUnbanUser(u.id, u.username)}
                            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-all flex items-center gap-1.5 shadow-xs"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>Unban User</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              setBanModalUser(u);
                              setBanReason('Violating traffic exchange rules / automated bot behavior');
                            }}
                            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white transition-all flex items-center gap-1.5 shadow-xs"
                            title="Permanently block user & blacklist email from re-registering"
                          >
                            <Ban className="w-3.5 h-3.5" />
                            <span>Ban User</span>
                          </button>
                        )}

                        {/* Action 3: Delete / Remove User */}
                        <button
                          onClick={() => {
                            setDeleteModalUser(u);
                            setDeleteReason('Account removed by administrator');
                            setDeleteMessage(
                              'Your account records and active campaigns have been removed by system administration. You may re-register a new account in the future if desired.'
                            );
                            setDeleteSendEmail(true);
                          }}
                          className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-obsidian-card hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/40 transition-all flex items-center gap-1.5 shadow-2xs"
                          title="Remove user account from system (Optionally dispatches email)"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* ==================================================================== */}
          {/* MODAL 1: SEND MESSAGE / DIRECT IN-APP & EMAIL NOTIFICATION */}
          {/* ==================================================================== */}
          {messageModalUser && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-fadeIn">
              <div className="w-full max-w-lg rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 shadow-2xl space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-white/10">
                  <div className="flex items-center gap-2">
                    <Mail className="w-5 h-5 text-brand" />
                    <div>
                      <h4 className="font-black text-sm text-slate-900 dark:text-white">
                        Dispatch Message to @{messageModalUser.username}
                      </h4>
                      <p className="text-[11px] text-slate-500 font-mono">{messageModalUser.email}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setMessageModalUser(null)}
                    className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleSendMessageSubmit} className="space-y-3.5">
                  {/* Quick Preset Buttons */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      Quick Message Templates
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setMsgType('warning');
                          setMsgSubject('Official Warning: Platform Exchange Policy Notice');
                          setMsgBody(
                            'Your account has been flagged for abnormal traffic activity or improper site framing. Please ensure all submitted URLs strictly comply with our discovery exchange policies to avoid permanent account suspension.'
                          );
                        }}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/20 transition-all"
                      >
                        ⚠️ Policy Warning
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMsgType('alert');
                          setMsgSubject('Urgent: Account Suspension Warning - TrafiLoop.org');
                          setMsgBody(
                            'Your account is in severe breach of peer discovery rules (e.g. repeated broken links or frame-busting scripts). Failure to rectify your active campaigns within 24 hours will result in permanent account termination.'
                          );
                        }}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/20 transition-all"
                      >
                        🚫 Suspension Notice
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMsgType('alert');
                          setMsgSubject('Notice: Account Scheduled for Removal');
                          setMsgBody(
                            'Your account has been flagged as inactive or non-compliant and is scheduled for administrative removal. If you believe this is in error, please reply to this notice or contact support at info@trafiloop.org.'
                          );
                        }}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-500/10 hover:bg-slate-500/20 text-slate-700 dark:text-slate-300 border border-slate-500/20 transition-all"
                      >
                        🗑️ Removal Notice
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMsgType('info');
                          setMsgSubject('Good News: Free Bonus Credits Added to Your Wallet');
                          setMsgBody(
                            'Thank you for being an active creator on TrafiLoop.org! We have reviewed your discovery dwell performance and awarded bonus credits to your wallet. Keep exploring and launching campaigns!'
                          );
                        }}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 transition-all"
                      >
                        🎁 Credit Grant
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Message Type</label>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { id: 'info', label: 'General Notice' },
                          { id: 'warning', label: 'Warning' },
                          { id: 'alert', label: 'Urgent Alert' },
                        ] as const
                      ).map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setMsgType(t.id)}
                          className={`py-1.5 px-2 rounded-xl text-xs font-bold transition-all ${
                            msgType === t.id
                              ? t.id === 'info'
                                ? 'bg-brand text-white shadow-xs'
                                : t.id === 'warning'
                                ? 'bg-amber-500 text-white shadow-xs'
                                : 'bg-rose-600 text-white shadow-xs'
                              : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Subject</label>
                    <input
                      type="text"
                      value={msgSubject}
                      onChange={(e) => setMsgSubject(e.target.value)}
                      required
                      placeholder="e.g. Account Notice / Policy Warning"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white focus:outline-none focus:border-brand"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Message Body</label>
                    <textarea
                      value={msgBody}
                      onChange={(e) => setMsgBody(e.target.value)}
                      required
                      rows={4}
                      placeholder="Write your direct communication here. This will be recorded in their in-app notifications and dispatched via email."
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white focus:outline-none focus:border-brand"
                    />
                  </div>

                  {/* Send Email Checkbox */}
                  <label className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={msgSendEmail}
                      onChange={(e) => setMsgSendEmail(e.target.checked)}
                      className="w-4 h-4 rounded text-brand accent-brand"
                    />
                    <div className="text-xs">
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        Dispatch as real HTML email via SMTP
                      </span>
                      <span className="text-[11px] text-slate-500 block">
                        Sends directly to <span className="font-mono text-brand font-bold">{messageModalUser.email}</span>
                      </span>
                    </div>
                  </label>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setMessageModalUser(null)}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={sendingMsg}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-brand hover:bg-brand-dark text-white flex items-center gap-1.5 shadow-md"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{sendingMsg ? 'Dispatching...' : 'Send Message & Email'}</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* ==================================================================== */}
          {/* MODAL 2: PERMANENT BAN USER (BLACKLIST EMAIL & PREVENT RE-REGISTRATION) */}
          {/* ==================================================================== */}
          {banModalUser && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-fadeIn">
              <div className="w-full max-w-md rounded-3xl border border-rose-300 dark:border-rose-900/60 bg-white dark:bg-obsidian-card p-6 shadow-2xl space-y-4">
                <div className="flex items-center gap-3 text-rose-600 dark:text-rose-400">
                  <div className="p-2.5 rounded-2xl bg-rose-500/10 border border-rose-500/20">
                    <Ban className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-black text-sm text-slate-900 dark:text-white">
                      Permanently Ban @{banModalUser.username}
                    </h4>
                    <p className="text-[11px] text-slate-500 font-mono">{banModalUser.email}</p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-700 dark:text-rose-300 space-y-2">
                  <p className="font-bold">Important Ban Consequences:</p>
                  <ul className="list-disc list-inside space-y-1 text-[11px]">
                    <li>Their email and canonical address will be added to the permanent blacklist.</li>
                    <li>
                      <strong>They CANNOT register again</strong> using this email or IP.
                    </li>
                    <li>All running campaigns are automatically paused and removed from the active queue.</li>
                    <li>The user will see a ban screen with a form to submit an appeal.</li>
                  </ul>
                </div>

                <form onSubmit={handleBanUserSubmit} className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Reason for Ban (Included in Email &amp; Appeal Screen)
                    </label>
                    <textarea
                      value={banReason}
                      onChange={(e) => setBanReason(e.target.value)}
                      required
                      rows={3}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white focus:outline-none focus:border-rose-500"
                    />
                  </div>

                  {/* Send Ban Email Checkbox */}
                  <label className="flex items-center gap-2 p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/30 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={banSendEmail}
                      onChange={(e) => setBanSendEmail(e.target.checked)}
                      className="w-4 h-4 rounded text-rose-600 accent-rose-600"
                    />
                    <div className="text-xs">
                      <span className="font-bold text-rose-800 dark:text-rose-300">
                        Dispatch official Suspension Notice email
                      </span>
                      <span className="text-[11px] text-slate-500 block">
                        Sends ban reason &amp; appeal instructions to <span className="font-mono">{banModalUser.email}</span>
                      </span>
                    </div>
                  </label>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setBanModalUser(null)}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={banningUser}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white flex items-center gap-1.5 shadow-md"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      <span>{banningUser ? 'Banning & Dispatching...' : 'Confirm Permanent Ban'}</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* ==================================================================== */}
          {/* MODAL 3: DELETE / REMOVE USER (ALLOWED TO RE-REGISTER FRESH) */}
          {/* ==================================================================== */}
          {deleteModalUser && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-fadeIn">
              <div className="w-full max-w-md rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 shadow-2xl space-y-4">
                <div className="flex items-center gap-3 text-slate-900 dark:text-white">
                  <div className="p-2.5 rounded-2xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/30 text-rose-500">
                    <Trash2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-black text-sm">Remove @{deleteModalUser.username}</h4>
                    <p className="text-[11px] text-slate-500 font-mono">{deleteModalUser.email}</p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-700 dark:text-slate-300 space-y-1.5">
                  <p className="font-bold text-slate-900 dark:text-white">Removal Policy:</p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400">
                    This permanently wipes the user profile, coin wallet, campaigns, and sessions from the database. Because their email is <strong>not blacklisted</strong>, they are permitted to re-register fresh if desired.
                  </p>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">Reason for Removal</label>
                    <input
                      type="text"
                      value={deleteReason}
                      onChange={(e) => setDeleteReason(e.target.value)}
                      placeholder="e.g. Inactive profile / Broken campaigns"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white focus:outline-none focus:border-rose-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300">Message to User (In Email)</label>
                    <textarea
                      value={deleteMessage}
                      onChange={(e) => setDeleteMessage(e.target.value)}
                      rows={2}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-obsidian-canvas text-slate-900 dark:text-white focus:outline-none focus:border-rose-500"
                    />
                  </div>

                  {/* Send Removal Email Checkbox */}
                  <label className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={deleteSendEmail}
                      onChange={(e) => setDeleteSendEmail(e.target.checked)}
                      className="w-4 h-4 rounded text-rose-600 accent-rose-600"
                    />
                    <div className="text-xs">
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        Dispatch removal notification email
                      </span>
                      <span className="text-[11px] text-slate-500 block">
                        Sends notice to <span className="font-mono text-rose-500 font-bold">{deleteModalUser.email}</span>
                      </span>
                    </div>
                  </label>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setDeleteModalUser(null)}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteUserSubmit}
                    disabled={deletingUser}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white flex items-center gap-1.5 shadow-md"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{deletingUser ? 'Removing...' : 'Confirm Remove User'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 5: AUDIT LOGS */}
      {/* ==================================================================== */}
      {activeTab === 'audit' && (
        <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 space-y-4 shadow-sm">
          <h3 className="font-black text-base text-slate-900 dark:text-white">System Security & Administrative Audit Trail</h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
            Cryptographically sealed logs of administrative actions, moderation overrides, and integration changes.
          </p>

          <div className="rounded-2xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-obsidian-canvas overflow-hidden">
            <div className="p-4 space-y-2">
              {auditLogs.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-500 font-bold">No administrative actions logged yet.</div>
              ) : (
                auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/5 text-xs flex items-center justify-between shadow-xs"
                  >
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white font-mono">{log.action}</span>
                      <span className="text-[10px] text-slate-500 ml-2 font-medium">by {log.admin_id.slice(0, 8)}...</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {new Date(log.created_at).toLocaleTimeString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 6: DATABASE PERSISTENCE & BACKUP */}
      {/* ==================================================================== */}
      {activeTab === 'database' && (
        <div className="space-y-6">
          {/* Header Card */}
          <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 space-y-3 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                  <Database className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-black text-lg text-slate-900 dark:text-white flex items-center gap-2">
                    Database Storage & Persistence Engine
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                      Persistent Across Builds
                    </span>
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 font-medium mt-0.5">
                    User registrations, campaigns, coin wallets, and transactions survive every GitHub push and deployment automatically.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={fetchDbInfo}
                  disabled={loadingDb}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10 flex items-center gap-2 transition-all"
                >
                  <RotateCw className={`w-3.5 h-3.5 ${loadingDb ? 'animate-spin' : ''}`} />
                  <span>Refresh Status</span>
                </button>
                <a
                  href="/api/admin/database?action=download"
                  download
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-brand hover:bg-brand-hover text-white shadow-md shadow-brand/20 flex items-center gap-2 transition-all hover:scale-[1.02]"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Backup (.json)</span>
                </a>
              </div>
            </div>
          </div>

          {/* Storage Details & Git Protection Status */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Storage Path Card */}
            <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase text-slate-500 flex items-center gap-1.5">
                  <HardDrive className="w-4 h-4 text-brand" />
                  Primary Storage Location
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand/10 text-brand border border-brand/20">
                  Linux Permanent Mount
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5 font-mono text-xs break-all text-slate-800 dark:text-slate-300">
                {dbInfo?.storagePath || 'Resolving persistent storage path...'}
              </div>

              <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Lives outside the ephemeral git build folder (<code className="text-[11px] bg-slate-100 dark:bg-white/5 px-1 py-0.5 rounded">hbuilds/source/</code>).</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Automatic rolling backup active at <code className="text-[11px] bg-slate-100 dark:bg-white/5 px-1 py-0.5 rounded">store.backup.json</code>.</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Can be custom mounted with environment variable <code className="text-[11px] bg-slate-100 dark:bg-white/5 px-1 py-0.5 rounded">TRAFILOOP_DATA_DIR</code>.</span>
                </div>
              </div>
            </div>

            {/* Live Database Metrics Card */}
            <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 space-y-4 shadow-sm">
              <span className="text-xs font-black uppercase text-slate-500 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-emerald-500" />
                Live Database Entities
              </span>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5 space-y-1">
                  <span className="text-[10px] font-bold text-slate-500">Registered Profiles</span>
                  <div className="text-xl font-black text-slate-900 dark:text-white tabular-nums">
                    {dbInfo?.userCount ?? '—'}
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5 space-y-1">
                  <span className="text-[10px] font-bold text-slate-500">Active Wallets</span>
                  <div className="text-xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {dbInfo?.walletCount ?? '—'}
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5 space-y-1">
                  <span className="text-[10px] font-bold text-slate-500">Total Campaigns</span>
                  <div className="text-xl font-black text-brand tabular-nums">
                    {dbInfo?.campaignCount ?? '—'}
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5 space-y-1">
                  <span className="text-[10px] font-bold text-slate-500">Credit Ledger Items</span>
                  <div className="text-xl font-black text-indigo-500 tabular-nums">
                    {dbInfo?.ledgerCount ?? '—'}
                  </div>
                </div>
              </div>

              {dbInfo?.lastModified && (
                <div className="text-[11px] text-slate-500 font-medium">
                  Last state commit: <span className="font-mono text-slate-700 dark:text-slate-300">{new Date(dbInfo.lastModified).toLocaleString()}</span>
                </div>
              )}
            </div>
          </div>

          {/* Hostinger MySQL & phpMyAdmin Integration Card */}
          <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 space-y-4 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-sky-500/10 text-sky-500 border border-sky-500/20">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                    Hostinger MySQL &amp; phpMyAdmin Sync
                    {mysqlInfo?.connected ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        Connected ({mysqlInfo.databaseName})
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                        {mysqlInfo?.enabled ? 'Connecting...' : 'Credentials Needed in Environment Variables'}
                      </span>
                    )}
                  </h4>
                  <p className="text-xs text-slate-500 font-medium">
                    Sync all user registrations, coin wallets, and campaigns directly into your Hostinger MySQL database tables visible in phpMyAdmin.
                  </p>
                </div>
              </div>

              <button
                onClick={handleSyncMySQL}
                disabled={syncingMySQL}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white shadow-md shadow-sky-600/20 flex items-center gap-2 transition-all shrink-0"
              >
                <RotateCw className={`w-3.5 h-3.5 ${syncingMySQL ? 'animate-spin' : ''}`} />
                <span>{syncingMySQL ? 'Syncing to phpMyAdmin...' : 'Push All Users & Campaigns to MySQL'}</span>
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5 space-y-2 text-xs">
              <div className="font-bold text-slate-700 dark:text-slate-300">
                To connect Hostinger MySQL automatically, add these 3 variables in Hostinger hPanel &rarr; Environment variables:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono text-[11px]">
                <div className="p-2 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10">
                  <span className="text-slate-400 block text-[10px]">MYSQL_DATABASE</span>
                  <span className="font-bold text-slate-900 dark:text-white">u740757898_trafiloop</span>
                </div>
                <div className="p-2 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10">
                  <span className="text-slate-400 block text-[10px]">MYSQL_USER</span>
                  <span className="font-bold text-slate-900 dark:text-white">u740757898_admin</span>
                </div>
                <div className="p-2 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10">
                  <span className="text-slate-400 block text-[10px]">MYSQL_PASSWORD</span>
                  <span className="font-bold text-slate-900 dark:text-white">(your database password)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB: AUTOMATED RE-ENGAGEMENT & TRANSACTIONAL EMAIL LOGS */}
      {/* ==================================================================== */}
      {activeTab === 'engagement' && (
        <div className="space-y-6">
          <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-black text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Mail className="w-5 h-5 text-brand" />
                <span>Automated Emails &amp; 5-Day Inactivity Policy Engine</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 font-medium">
                Shows recently dispatched marketing re-engagement emails (random 3 templates at 5+ days inactive), policy blocks after random follow-up deadlines, 1:1 3-watch pause emails, and campaign success emails.
              </p>
              <div className="flex flex-wrap items-center gap-3 mt-2 text-[11px] font-bold">
                <span className="px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                  5+ Day Inactive Candidates: {engagementStats.pendingMarketingCount}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400">
                  Overdue Policy Block Queue: {engagementStats.pendingPolicyBlockCount}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleRunEngagementSweep}
                disabled={runningSweep}
                className="px-4 py-2.5 rounded-xl text-xs font-black bg-brand hover:bg-brand-hover disabled:opacity-60 text-white shadow-md shadow-brand/20 flex items-center gap-1.5"
              >
                <RotateCw className={`w-3.5 h-3.5 ${runningSweep ? 'animate-spin' : ''}`} />
                <span>{runningSweep ? 'Running Sweep...' : 'Run Re-Engagement Sweep Now'}</span>
              </button>
            </div>
          </div>

          {/* Policy-Blocked Profiles (Login Still Allowed) */}
          {blockedProfiles.length > 0 && (
            <div className="rounded-3xl border border-rose-300 dark:border-rose-500/30 bg-white dark:bg-obsidian-card p-6 space-y-3 shadow-sm">
              <h4 className="font-black text-sm text-slate-900 dark:text-white">
                Inactivity Policy-Restricted Profiles ({blockedProfiles.length})
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                These users were restricted from launching campaigns due to prolonged inactivity, while retaining full login access to their dashboard.
              </p>
              <div className="space-y-2 text-xs">
                {blockedProfiles.map((bp) => (
                  <div
                    key={bp.id}
                    className="p-3.5 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <span className="font-extrabold text-slate-900 dark:text-white">
                        {bp.display_name} (@{bp.username})
                      </span>
                      <span className="text-[11px] font-mono text-slate-500 block">{bp.email}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRestoreBlockedProfile(bp.id)}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shrink-0"
                    >
                      Restore Profile
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recent Dispatched Emails Table */}
          <div className="rounded-3xl border border-slate-200 dark:border-obsidian-border bg-white dark:bg-obsidian-card p-6 space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h4 className="font-black text-sm text-slate-900 dark:text-white">
                Recently Sent Automated Emails ({engagementLogs.length})
              </h4>
              <button
                type="button"
                onClick={fetchEngagementLogs}
                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 flex items-center gap-1"
              >
                <RotateCw className={`w-3 h-3 ${loadingEngagement ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>

            {engagementLogs.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 font-semibold">
                No automated marketing or campaign emails dispatched yet.
              </div>
            ) : (
              <div className="space-y-2.5 text-xs">
                {engagementLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3.5 rounded-2xl bg-slate-50 dark:bg-obsidian-canvas border border-slate-200 dark:border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-brand/10 text-brand">
                          {log.email_type.replace(/_/g, ' ')}
                        </span>
                        <span className="font-extrabold text-slate-900 dark:text-white">
                          {log.display_name} (@{log.username})
                        </span>
                        <span className="font-mono text-[11px] text-slate-500">{log.email}</span>
                      </div>
                      <p className="text-[11px] text-slate-700 dark:text-slate-300 truncate">
                        {log.subject} <span className="text-slate-400">• Template: {log.template_name}</span>
                      </p>
                      <div className="text-[10px] text-slate-500 font-mono">
                        Sent: {new Date(log.sent_at).toLocaleString()}
                        {log.deadline_at ? ` • Policy Deadline: ${new Date(log.deadline_at).toLocaleString()}` : ''}
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase shrink-0 ${
                        log.user_returned_after_email
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                          : 'bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {log.user_returned_after_email ? 'Logged Back In' : log.mocked ? 'Logged (Mock SMTP)' : 'Delivered'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
