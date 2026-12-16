import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  UserProfile,
  getAllUsers,
  adminListUsers,
  adminApproveUser,
  adminResendVerification,
  adminDeleteUser,
  adminUpdateCredits,
  adminSendBulkEmail,
  adminGrantBulkCredits,
  BulkEmailAudience,
  BulkEmailResult,
  BulkCreditAudience,
  BulkCreditResult,
} from '../../services/dbService';
import { auth } from '../../services/firebase';

interface AdminDashboardProps {
  onBack: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onBack }) => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [usingFallback, setUsingFallback] = useState(false);
  const [sortField, setSortField] = useState<'createdAt' | 'lastLoginAt' | 'plan' | 'emailVerified'>('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'verified'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [approvingUid, setApprovingUid] = useState<string | null>(null);
  const [resendingUid, setResendingUid] = useState<string | null>(null);
  const [userToDelete, setUserToDelete] = useState<UserProfile | null>(null);
  const [deletingUid, setDeletingUid] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState('');
  const [manualEmailInput, setManualEmailInput] = useState('');
  const [showManualApproveBox, setShowManualApproveBox] = useState(false);
  const [isApprovingByEmail, setIsApprovingByEmail] = useState(false);

  // Bulk Email Composer State
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkAudience, setBulkAudience] = useState<Exclude<BulkEmailAudience, 'test'>>('all');
  const [bulkSubject, setBulkSubject] = useState('');
  const [bulkBody, setBulkBody] = useState('');
  const [isSendingBulk, setIsSendingBulk] = useState(false);
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [bulkError, setBulkError] = useState('');
  const [bulkResult, setBulkResult] = useState<BulkEmailResult | null>(null);

  // Bulk Credit Grant State
  const [showGrantCreditsModal, setShowGrantCreditsModal] = useState(false);
  const [creditAudience, setCreditAudience] = useState<BulkCreditAudience>('verified');
  const [creditAmountInput, setCreditAmountInput] = useState('5');
  const [creditReason, setCreditReason] = useState('');
  const [isGrantingCredits, setIsGrantingCredits] = useState(false);
  const [creditError, setCreditError] = useState('');
  const [creditResult, setCreditResult] = useState<BulkCreditResult | null>(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminListUsers();
      setUsers(data);
      setUsingFallback(false);
    } catch (fnErr: any) {
      console.warn('adminListUsers unavailable, falling back to Firestore getAllUsers:', fnErr);
      try {
        const data = await getAllUsers();
        setUsers(data);
        setUsingFallback(true);
      } catch (err: any) {
        console.error('Error fetching users for admin:', err);
        setError("Could not load users. Please ensure Firebase Functions are deployed and your admin account is signed in.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleApproveUser = async (user: UserProfile) => {
    if (!user.uid) return;
    setApprovingUid(user.uid);
    setError('');
    setNotice('');
    try {
      await adminApproveUser({ targetUid: user.uid });
      setUsers(prev =>
        prev.map(u =>
          u.uid === user.uid
            ? { ...u, emailVerified: true, manuallyApproved: true, approvedAt: Date.now() }
            : u
        )
      );
      setNotice(`Manually approved ${user.email}. They can now sign in immediately.`);
    } catch (err: any) {
      console.error('Failed to approve user:', err);
      setError(err?.message || `Failed to manually approve ${user.email}.`);
    } finally {
      setApprovingUid(null);
    }
  };

  const handleApproveByEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedEmail = manualEmailInput.trim();
    if (!cleanedEmail) return;
    setIsApprovingByEmail(true);
    setError('');
    setNotice('');
    try {
      const result = await adminApproveUser({ email: cleanedEmail });
      setManualEmailInput('');
      setShowManualApproveBox(false);
      setNotice(`Manually approved ${result.email || cleanedEmail}. They can now sign in immediately.`);
      await fetchUsers();
    } catch (err: any) {
      console.error('Failed to approve by email:', err);
      setError(err?.message || `Could not approve ${cleanedEmail}. Make sure they have signed up first.`);
    } finally {
      setIsApprovingByEmail(false);
    }
  };

  const handleResendVerification = async (user: UserProfile) => {
    if (!user.uid) return;
    setResendingUid(user.uid);
    setError('');
    setNotice('');
    try {
      const res = await adminResendVerification(user.uid);
      if (res?.alreadyVerified) {
        setUsers(prev => prev.map(u => (u.uid === user.uid ? { ...u, emailVerified: true } : u)));
        setNotice(`${user.email} is already verified.`);
      } else {
        setNotice(`Sent a fresh verification email to ${user.email} from ourdigitaldwelling.com.`);
      }
    } catch (err: any) {
      console.error('Failed to resend verification email:', err);
      setError(err?.message || `Failed to resend verification email to ${user.email}.`);
    } finally {
      setResendingUid(null);
    }
  };

  const currentAdminUid = auth.currentUser?.uid;
  const currentAdminEmail = auth.currentUser?.email?.toLowerCase();

  const isCurrentAdminUser = (user: UserProfile) =>
    Boolean(
      (currentAdminUid && user.uid === currentAdminUid) ||
        (currentAdminEmail && user.email?.trim().toLowerCase() === currentAdminEmail)
    );

  const handleRequestDeleteUser = (user: UserProfile) => {
    if (!user.uid || isCurrentAdminUser(user)) return;
    setDeleteError('');
    setUserToDelete(user);
  };

  const handleConfirmDeleteUser = async () => {
    if (!userToDelete?.uid) return;
    const target = userToDelete;
    setDeletingUid(target.uid);
    setDeleteError('');
    setError('');
    setNotice('');
    try {
      await adminDeleteUser(target.uid);
      setUsers(prev => prev.filter(u => u.uid !== target.uid));
      setUserToDelete(null);
      setNotice(`Permanently deleted account for ${target.email || target.name}.`);
    } catch (err: any) {
      console.error('Failed to delete user account:', err);
      setDeleteError(
        err?.message ||
          `Failed to delete ${target.email || target.name}. Make sure the latest Firebase Cloud Functions are deployed.`
      );
    } finally {
      setDeletingUid(null);
    }
  };

  const handleSort = (field: 'createdAt' | 'lastLoginAt' | 'plan' | 'emailVerified') => {
    if (sortField === field) {
      setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection(field === 'emailVerified' ? 'asc' : 'desc');
    }
  };

  const pendingCount = useMemo(
    () => users.filter(u => u.emailVerified === false).length,
    [users]
  );

  const verifiedCount = useMemo(
    () => users.filter(u => u.emailVerified === true).length,
    [users]
  );

  const filteredAndSortedUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = users.filter(u => {
      if (statusFilter === 'pending' && u.emailVerified !== false) return false;
      if (statusFilter === 'verified' && u.emailVerified !== true) return false;
      if (q) {
        const matchEmail = (u.email || '').toLowerCase().includes(q);
        const matchName = (u.name || '').toLowerCase().includes(q);
        if (!matchEmail && !matchName) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortField === 'plan') {
        const cmp = (a.plan || '').localeCompare(b.plan || '');
        return sortDirection === 'asc' ? cmp : -cmp;
      }
      if (sortField === 'emailVerified') {
        const aVal = a.emailVerified ? 1 : 0;
        const bVal = b.emailVerified ? 1 : 0;
        return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
      }
      const aValue = a[sortField] || 0;
      const bValue = b[sortField] || 0;
      return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
    });
  }, [users, statusFilter, searchQuery, sortField, sortDirection]);

  const bulkAudienceStats = useMemo(() => {
    const compute = (aud: Exclude<BulkEmailAudience, 'test'>) => {
      const seen = new Set<string>();
      let count = 0;
      let skipped = 0;
      for (const u of users) {
        const emailLower = (u.email || '').trim().toLowerCase();
        if (!emailLower || u.isDisabled) continue;
        const planLower = (u.plan || 'free').trim().toLowerCase();
        const matches =
          aud === 'all' ||
          (aud === 'verified' && u.emailVerified === true) ||
          (aud === 'pending' && u.emailVerified === false) ||
          (aud === 'free' && planLower === 'free') ||
          (aud === 'paid' && planLower !== 'free');
        if (!matches) continue;
        if (u.marketingUnsubscribed) {
          skipped += 1;
          continue;
        }
        if (seen.has(emailLower)) continue;
        seen.add(emailLower);
        count += 1;
      }
      return { count, skipped };
    };

    return {
      all: compute('all'),
      verified: compute('verified'),
      free: compute('free'),
      paid: compute('paid'),
      pending: compute('pending'),
    };
  }, [users]);

  const selectedBulkStats = bulkAudienceStats[bulkAudience];

  const creditAudienceStats = useMemo(() => {
    const compute = (aud: BulkCreditAudience) => {
      let count = 0;
      let skippedDisabled = 0;
      for (const u of users) {
        if (!u.uid) continue;
        const planLower = (u.plan || 'free').trim().toLowerCase();
        const matches =
          aud === 'all' ||
          (aud === 'verified' && u.emailVerified === true) ||
          (aud === 'free' && planLower === 'free') ||
          (aud === 'paid' && planLower !== 'free');
        if (!matches) continue;
        if (u.isDisabled) {
          skippedDisabled += 1;
          continue;
        }
        count += 1;
      }
      return { count, skippedDisabled };
    };

    return {
      verified: compute('verified'),
      all: compute('all'),
      free: compute('free'),
      paid: compute('paid'),
    };
  }, [users]);

  const selectedCreditStats = creditAudienceStats[creditAudience];
  const parsedCreditAmount = Number(creditAmountInput);
  const isValidCreditAmount =
    Number.isInteger(parsedCreditAmount) && parsedCreditAmount >= 1 && parsedCreditAmount <= 500;

  const handleOpenGrantCreditsModal = () => {
    setCreditError('');
    setCreditResult(null);
    setCreditAudience('verified');
    setCreditAmountInput('5');
    setShowGrantCreditsModal(true);
  };

  const handleGrantBulkCredits = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidCreditAmount) {
      setCreditError('Please enter a whole number between 1 and 500.');
      return;
    }
    if (selectedCreditStats.count === 0) {
      setCreditError('There are no active accounts in this audience.');
      return;
    }

    const audienceLabelMap: Record<BulkCreditAudience, string> = {
      verified: 'verified',
      all: 'active',
      free: 'free-plan',
      paid: 'paid-plan',
    };

    const confirmed = window.confirm(
      `Add +${parsedCreditAmount} credit${parsedCreditAmount === 1 ? '' : 's'} to ${selectedCreditStats.count} ${audienceLabelMap[creditAudience]} account${selectedCreditStats.count === 1 ? '' : 's'} (${parsedCreditAmount * selectedCreditStats.count} total credits)?`
    );
    if (!confirmed) return;

    setIsGrantingCredits(true);
    setCreditError('');
    setCreditResult(null);
    try {
      const res = await adminGrantBulkCredits({
        amount: parsedCreditAmount,
        audience: creditAudience,
        reason: creditReason.trim() || undefined,
      });
      setCreditResult(res);
      setNotice(
        `Added +${res.amount} credit${res.amount === 1 ? '' : 's'} to ${res.updatedCount} account${res.updatedCount === 1 ? '' : 's'} (${res.totalCreditsGranted} total credits granted).`
      );
      await fetchUsers();
    } catch (err: any) {
      console.error('Failed to grant bulk credits:', err);
      setCreditError(
        err?.message || 'Failed to grant bulk credits. Make sure the latest Firebase Cloud Functions are deployed.'
      );
    } finally {
      setIsGrantingCredits(false);
    }
  };

  const handleOpenBulkModal = () => {
    setBulkError('');
    setBulkResult(null);
    setShowBulkModal(true);
  };

  const handleSendTestBulkEmail = async () => {
    if (!bulkSubject.trim() || !bulkBody.trim()) {
      setBulkError('Please enter both a subject and a message first.');
      return;
    }
    setIsSendingTest(true);
    setBulkError('');
    setBulkResult(null);
    try {
      const res = await adminSendBulkEmail({
        subject: bulkSubject.trim(),
        body: bulkBody.trim(),
        audience: 'test',
      });
      setBulkResult(res);
    } catch (err: any) {
      console.error('Failed to send test bulk email:', err);
      setBulkError(err?.message || 'Failed to send test email. Make sure your domain is verified in Resend.');
    } finally {
      setIsSendingTest(false);
    }
  };

  const handleSendBulkEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulkSubject.trim() || !bulkBody.trim()) {
      setBulkError('Please enter both a subject and a message.');
      return;
    }
    if (selectedBulkStats.count === 0) {
      setBulkError('There are no subscribed recipients in this audience.');
      return;
    }
    const confirmed = window.confirm(
      `Send "${bulkSubject.trim()}" to ${selectedBulkStats.count} user${selectedBulkStats.count === 1 ? '' : 's'} from hello@ourdigitaldwelling.com?`
    );
    if (!confirmed) return;

    setIsSendingBulk(true);
    setBulkError('');
    setBulkResult(null);
    try {
      const res = await adminSendBulkEmail({
        subject: bulkSubject.trim(),
        body: bulkBody.trim(),
        audience: bulkAudience,
      });
      setBulkResult(res);
      if (res.sentCount > 0 && res.failedCount === 0) {
        setNotice(`Sent bulk email "${bulkSubject.trim()}" to ${res.sentCount} user${res.sentCount === 1 ? '' : 's'}.`);
      }
    } catch (err: any) {
      console.error('Failed to send bulk email:', err);
      setBulkError(err?.message || 'Failed to send bulk email. Make sure your domain is verified in Resend.');
    } finally {
      setIsSendingBulk(false);
    }
  };

  return (
    <div className="w-full px-[20px] py-[20px] bg-slate-50 dark:bg-slate-900 min-h-screen transition-colors">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setShowManualApproveBox(prev => !prev)}
            className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none transition-colors"
          >
            Approve by Email
          </button>
          <button
            onClick={fetchUsers}
            disabled={loading}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none transition-colors disabled:opacity-50"
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
          <button
            onClick={handleOpenGrantCreditsModal}
            className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-amber-600 hover:bg-amber-700 focus:outline-none transition-colors"
          >
            Grant Credits
          </button>
          <button
            onClick={handleOpenBulkModal}
            className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none transition-colors"
          >
            Bulk Email Users
          </button>
          <button
            onClick={onBack}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none transition-colors"
          >
            Exit Dashboard
          </button>
        </div>
      </div>

      {showManualApproveBox && (
        <form
          onSubmit={handleApproveByEmail}
          className="bg-white dark:bg-gray-800 p-4 rounded-lg mb-6 border border-emerald-200 dark:border-emerald-800 shadow-sm flex flex-wrap items-center gap-3"
        >
          <div className="flex-1 min-w-[240px]">
            <label htmlFor="manual-approve-email" className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
              Manually approve a user who did not receive their confirmation email
            </label>
            <input
              id="manual-approve-email"
              type="email"
              required
              value={manualEmailInput}
              onChange={(e) => setManualEmailInput(e.target.value)}
              placeholder="agent@brokerage.com"
              className="w-full px-3 py-2 text-sm rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div className="flex items-end gap-2 self-end">
            <button
              type="submit"
              disabled={isApprovingByEmail}
              className="px-4 py-2 rounded-md text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 transition-colors"
            >
              {isApprovingByEmail ? 'Approving...' : 'Approve Account'}
            </button>
            <button
              type="button"
              onClick={() => setShowManualApproveBox(false)}
              className="px-3 py-2 rounded-md text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {usingFallback && (
        <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-md mb-6 border border-amber-200 dark:border-amber-800">
          <p className="text-amber-800 dark:text-amber-300 text-sm">
            Live verification status requires the updated Firebase Cloud Functions to be deployed. Deploy functions with <code className="font-mono font-bold">firebase deploy --only functions</code> to enable live verification badges and manual approvals.
          </p>
        </div>
      )}

      {notice && (
        <div className="bg-emerald-50 dark:bg-emerald-900/20 p-4 rounded-md mb-6 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between">
          <p className="text-emerald-800 dark:text-emerald-300 text-sm font-medium">{notice}</p>
          <button onClick={() => setNotice('')} className="text-emerald-700 dark:text-emerald-400 text-xs font-bold hover:underline">Dismiss</button>
        </div>
      )}

      {error ? (
        <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-md mb-6 border border-red-200 dark:border-red-800 flex items-center justify-between">
          <p className="text-red-700 dark:text-red-400 text-sm">{error}</p>
          <button onClick={() => setError('')} className="text-red-700 dark:text-red-400 text-xs font-bold hover:underline">Dismiss</button>
        </div>
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div
          onClick={() => setStatusFilter('all')}
          className="cursor-pointer bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg border border-gray-200 dark:border-gray-700 hover:border-indigo-400 dark:hover:border-indigo-500 transition-colors"
        >
          <div className="px-4 py-5 sm:p-6">
            <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">Total Users</dt>
            <dd className="mt-1 text-3xl font-semibold text-gray-900 dark:text-white">
              {loading ? '...' : users.length}
            </dd>
          </div>
        </div>

        <div
          onClick={() => setStatusFilter(prev => (prev === 'pending' ? 'all' : 'pending'))}
          className={`cursor-pointer bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg border transition-colors ${
            pendingCount > 0
              ? 'border-amber-300 dark:border-amber-700 hover:border-amber-500'
              : 'border-gray-200 dark:border-gray-700 hover:border-indigo-400'
          }`}
        >
          <div className="px-4 py-5 sm:p-6">
            <dt className="text-sm font-medium text-amber-600 dark:text-amber-400 truncate">
              Pending Email Approval
            </dt>
            <dd className="mt-1 flex items-baseline justify-between">
              <span className="text-3xl font-semibold text-gray-900 dark:text-white">
                {loading ? '...' : pendingCount}
              </span>
              <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
                {statusFilter === 'pending' ? 'Showing pending' : 'Click to filter'}
              </span>
            </dd>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg border border-indigo-200 dark:border-indigo-900 transition-colors">
          <div className="px-4 py-5 sm:p-6">
            <dt className="text-sm font-medium text-indigo-500 dark:text-indigo-400 truncate">Marketing Links</dt>
            <dd className="mt-1 text-sm text-gray-900 dark:text-gray-300 mt-2 space-y-2">
              <div><a href="https://instagram.com" target="_blank" rel="noreferrer" className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-300 underline">Instagram Profile</a></div>
              <div><a href="https://facebook.com" target="_blank" rel="noreferrer" className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-300 underline">Facebook Page</a></div>
            </dd>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-lg border border-gray-200 dark:border-gray-700 transition-colors">
        <div className="px-4 py-5 sm:px-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white">User Directory</h3>
            <p className="mt-1 max-w-2xl text-sm text-gray-500 dark:text-gray-400">
              Track user verification status, plans, and credit usage. Manually approve unverified accounts in one click.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-md shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden text-xs font-semibold">
              <button
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-1.5 transition-colors ${
                  statusFilter === 'all'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
              >
                All ({users.length})
              </button>
              <button
                onClick={() => setStatusFilter('pending')}
                className={`px-3 py-1.5 border-l border-gray-200 dark:border-gray-700 transition-colors ${
                  statusFilter === 'pending'
                    ? 'bg-amber-500 text-white'
                    : 'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
              >
                Pending ({pendingCount})
              </button>
              <button
                onClick={() => setStatusFilter('verified')}
                className={`px-3 py-1.5 border-l border-gray-200 dark:border-gray-700 transition-colors ${
                  statusFilter === 'verified'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
              >
                Verified ({verifiedCount})
              </button>
            </div>

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name or email..."
              className="px-3 py-1.5 text-sm rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 w-56"
            />
          </div>
        </div>

        <div className="border-t border-gray-200 dark:border-gray-700 overflow-x-auto max-h-[600px] overflow-y-auto">
          {loading ? (
            <div className="p-8 text-center text-gray-500 dark:text-gray-400">Loading user data...</div>
          ) : filteredAndSortedUsers.length === 0 ? (
            <div className="p-8 text-center text-gray-500 dark:text-gray-400">
              {statusFilter === 'pending' ? 'No users are currently waiting for email verification.' : 'No matching users found.'}
            </div>
          ) : (
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-900 sticky top-0 z-10">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">User</th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors select-none"
                    onClick={() => handleSort('emailVerified')}
                  >
                    <div className="flex items-center gap-1">
                      Verification
                      {sortField === 'emailVerified' && (sortDirection === 'asc' ? '↑' : '↓')}
                    </div>
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors select-none" onClick={() => handleSort('plan')}>
                    <div className="flex items-center gap-1">
                      Plan
                      {sortField === 'plan' && (sortDirection === 'asc' ? '↑' : '↓')}
                    </div>
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Credits</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors select-none" onClick={() => handleSort('createdAt')}>
                    <div className="flex items-center gap-1">
                      Joined
                      {sortField === 'createdAt' && (sortDirection === 'asc' ? '↑' : '↓')}
                    </div>
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors select-none" onClick={() => handleSort('lastLoginAt')}>
                    <div className="flex items-center gap-1">
                      Last Signed In
                      {sortField === 'lastLoginAt' && (sortDirection === 'asc' ? '↑' : '↓')}
                    </div>
                  </th>
                  <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {filteredAndSortedUsers.map((user) => (
                  <tr key={user.uid || user.email} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <img className="h-10 w-10 rounded-full border border-gray-200 dark:border-gray-700" src={user.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.email || 'User')}`} alt="" />
                        </div>
                        <div className="ml-4">
                          <div className="flex items-center gap-2">
                            <div className="text-sm font-medium text-gray-900 dark:text-white">{user.name || 'Unknown Name'}</div>
                            {user.marketingUnsubscribed && (
                              <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400">
                                Unsubscribed
                              </span>
                            )}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            <a href={`mailto:${user.email}`} className="hover:text-indigo-600 dark:hover:text-indigo-400 hover:underline flex items-center gap-1 transition-colors">
                              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                              {user.email}
                            </a>
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      {user.emailVerified === true ? (
                        <div className="flex flex-col gap-0.5">
                          <span className="px-2.5 py-0.5 inline-flex w-fit text-xs leading-5 font-semibold rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300">
                            Verified
                          </span>
                          {user.manuallyApproved && (
                            <span className="text-[10px] text-gray-500 dark:text-gray-400">
                              Manually approved
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300">
                            {user.emailVerified === false ? 'Pending' : 'Unknown'}
                          </span>
                          {user.uid && (
                            <>
                              <button
                                onClick={() => handleApproveUser(user)}
                                disabled={approvingUid === user.uid}
                                className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-md text-xs font-semibold transition-colors shadow-sm"
                              >
                                {approvingUid === user.uid ? 'Approving...' : 'Approve'}
                              </button>
                              <button
                                onClick={() => handleResendVerification(user)}
                                disabled={resendingUid === user.uid}
                                className="px-2 py-1 bg-indigo-50 dark:bg-indigo-900/30 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 disabled:opacity-50 text-indigo-600 dark:text-indigo-400 rounded-md text-xs font-semibold transition-colors border border-indigo-200 dark:border-indigo-800"
                                title="Send a fresh verification email via Resend"
                              >
                                {resendingUid === user.uid ? 'Sending...' : 'Resend'}
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${(user.plan || '').trim().toLowerCase() === 'pay as you go' ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400' : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300'}`}>
                        {user.plan}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400 font-medium">
                      <div className="flex items-center gap-2">
                        <span>{user.credits} credits</span>
                        <button 
                          onClick={async () => {
                            const amt = prompt(`Enter new total credits for ${user.name} (or type e.g. +50 to add):`);
                            if (!amt) return;
                            const isAdd = amt.trim().startsWith('+');
                            const num = parseInt(amt.replace('+', '').trim(), 10);
                            if (isNaN(num)) return;
                            const newCredits = isAdd ? (user.credits || 0) + num : num;
                            const planStr = newCredits > 0 && user.plan === 'free' ? 'Pay as You Go' : user.plan;
                            try {
                              const success = await adminUpdateCredits(user.uid as string, newCredits, planStr);
                              if (success) {
                                setUsers(prev => prev.map(u => u.uid === user.uid ? { ...u, credits: newCredits, plan: planStr } : u));
                                alert("Success! Credits updated.");
                              } else {
                                alert("Failed to update user credits. Please try again.");
                              }
                            } catch(e) { alert("Failed to update user credits."); }
                          }}
                          className="px-2 py-1 bg-indigo-50 dark:bg-indigo-900/30 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 rounded-md text-[10px] font-bold transition-colors border border-indigo-200 dark:border-indigo-800"
                        >
                          Edit
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : 'Never'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      {isCurrentAdminUser(user) ? (
                        <span
                          className="px-2 py-1 inline-flex text-[11px] font-semibold rounded-md bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800"
                          title="You cannot delete your own admin account"
                        >
                          Admin
                        </span>
                      ) : user.uid ? (
                        <button
                          onClick={() => handleRequestDeleteUser(user)}
                          disabled={deletingUid === user.uid}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/40 disabled:opacity-50 text-red-600 dark:text-red-400 rounded-md text-xs font-semibold transition-colors border border-red-200 dark:border-red-800/70"
                          title={`Delete ${user.email || user.name}`}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M3 6h18" />
                            <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                            <line x1="10" x2="10" y1="11" y2="17" />
                            <line x1="14" x2="14" y1="11" y2="17" />
                          </svg>
                          {deletingUid === user.uid ? 'Deleting...' : 'Delete'}
                        </button>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {showBulkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">Bulk Email Users (via Resend)</h2>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Sends individual emails from <span className="font-mono">hello@ourdigitaldwelling.com</span> with an automatic unsubscribe link.
                </p>
              </div>
              <button
                onClick={() => setShowBulkModal(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-xl font-bold px-2"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSendBulkEmail} className="p-6 space-y-5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300 mb-2">
                  Audience
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'all', label: 'All Subscribed' },
                      { id: 'verified', label: 'Verified Only' },
                      { id: 'free', label: 'Free Plan' },
                      { id: 'paid', label: 'Paid / Top-Up' },
                      { id: 'pending', label: 'Pending Approval' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setBulkAudience(opt.id);
                        setBulkResult(null);
                      }}
                      className={`px-3 py-2 rounded-lg text-left border text-xs font-semibold transition-colors ${
                        bulkAudience === opt.id
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-indigo-400'
                      }`}
                    >
                      <div>{opt.label}</div>
                      <div className={`text-[11px] font-normal mt-0.5 ${bulkAudience === opt.id ? 'text-indigo-100' : 'text-gray-500 dark:text-gray-400'}`}>
                        {bulkAudienceStats[opt.id].count} recipient{bulkAudienceStats[opt.id].count === 1 ? '' : 's'}
                      </div>
                    </button>
                  ))}
                </div>
                {selectedBulkStats.skipped > 0 && (
                  <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                    {selectedBulkStats.skipped} unsubscribed user{selectedBulkStats.skipped === 1 ? '' : 's'} automatically excluded.
                  </p>
                )}
                {selectedBulkStats.count > 100 && (
                  <div className="mt-2 p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300">
                    Heads up: Resend's free plan allows up to <strong>100 emails/day</strong>. You have <strong>{selectedBulkStats.count}</strong> recipients selected — filter by segment or upgrade Resend to Pro if you need to send to everyone in one day.
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="bulk-subject" className="block text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300 mb-1.5">
                  Subject
                </label>
                <input
                  id="bulk-subject"
                  type="text"
                  required
                  value={bulkSubject}
                  onChange={(e) => setBulkSubject(e.target.value)}
                  placeholder="New 4K exterior staging & faster virtual decluttering!"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="bulk-body" className="block text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300">
                    Message
                  </label>
                  <span className="text-[11px] text-gray-500 dark:text-gray-400">
                    Tip: use <code className="font-mono bg-gray-100 dark:bg-gray-700 px-1 rounded">{'{{name}}'}</code> to personalize greetings
                  </span>
                </div>
                <textarea
                  id="bulk-body"
                  rows={8}
                  required
                  value={bulkBody}
                  onChange={(e) => setBulkBody(e.target.value)}
                  placeholder={`Hi {{name}},\n\nWe just rolled out a big update at Our Digital Dwelling...\n\nReply anytime if you have questions!`}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-sans"
                />
              </div>

              {bulkError && (
                <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300">
                  {bulkError}
                </div>
              )}

              {bulkResult && (
                <div
                  className={`p-3 rounded-lg border text-xs ${
                    bulkResult.failedCount > 0
                      ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
                      : 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                  }`}
                >
                  {bulkResult.isTest ? (
                    <span>Test email sent to your admin inbox! Check how it looks before sending to everyone.</span>
                  ) : (
                    <div>
                      <div className="font-semibold">
                        Sent to {bulkResult.sentCount} of {bulkResult.totalTargeted} user{bulkResult.totalTargeted === 1 ? '' : 's'}
                        {bulkResult.failedCount > 0 ? ` (${bulkResult.failedCount} failed)` : ''}.
                      </div>
                      {bulkResult.errorDetails && <div className="mt-1">{bulkResult.errorDetails}</div>}
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-gray-200 dark:border-gray-700">
                <button
                  type="button"
                  onClick={handleSendTestBulkEmail}
                  disabled={isSendingTest || isSendingBulk}
                  className="px-4 py-2 rounded-lg text-sm font-semibold border border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-900/30 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 disabled:opacity-50 transition-colors"
                >
                  {isSendingTest ? 'Sending Test...' : 'Send Test to Me'}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowBulkModal(false)}
                    disabled={isSendingBulk}
                    className="px-4 py-2 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={isSendingBulk || isSendingTest || selectedBulkStats.count === 0}
                    className="px-5 py-2 rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-sm"
                  >
                    {isSendingBulk
                      ? 'Sending...'
                      : `Send to ${selectedBulkStats.count} User${selectedBulkStats.count === 1 ? '' : 's'}`}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {showGrantCreditsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">Grant Bulk Credits</h2>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Atomically add bonus credits to active user accounts
                </p>
              </div>
              <button
                onClick={() => !isGrantingCredits && setShowGrantCreditsModal(false)}
                disabled={isGrantingCredits}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-xl font-bold px-2 disabled:opacity-50"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleGrantBulkCredits} className="p-6 space-y-5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300 mb-2">
                  Target Audience
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'verified', label: 'Verified Users' },
                      { id: 'all', label: 'All Active Users' },
                      { id: 'free', label: 'Free Plan' },
                      { id: 'paid', label: 'Paid / Top-Up' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setCreditAudience(opt.id);
                        setCreditResult(null);
                        setCreditError('');
                      }}
                      className={`px-3 py-2.5 rounded-lg text-left border text-xs font-semibold transition-colors ${
                        creditAudience === opt.id
                          ? 'bg-amber-600 text-white border-amber-600'
                          : 'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-amber-400'
                      }`}
                    >
                      <div>{opt.label}</div>
                      <div className={`text-[11px] font-normal mt-0.5 ${creditAudience === opt.id ? 'text-amber-100' : 'text-gray-500 dark:text-gray-400'}`}>
                        {creditAudienceStats[opt.id].count} account{creditAudienceStats[opt.id].count === 1 ? '' : 's'}
                      </div>
                    </button>
                  ))}
                </div>
                {selectedCreditStats.skippedDisabled > 0 && (
                  <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                    {selectedCreditStats.skippedDisabled} disabled account{selectedCreditStats.skippedDisabled === 1 ? '' : 's'} automatically skipped.
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="grant-credits-amount" className="block text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300 mb-1.5">
                  Credits to Add Per Account
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="grant-credits-amount"
                    type="number"
                    min={1}
                    max={500}
                    step={1}
                    required
                    value={creditAmountInput}
                    onChange={(e) => {
                      setCreditAmountInput(e.target.value);
                      setCreditResult(null);
                      setCreditError('');
                    }}
                    className="w-28 px-3 py-2 text-sm font-semibold rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                  <div className="flex items-center gap-1.5">
                    {[5, 10, 20].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => {
                          setCreditAmountInput(String(preset));
                          setCreditResult(null);
                          setCreditError('');
                        }}
                        className={`px-2.5 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                          creditAmountInput === String(preset)
                            ? 'bg-amber-100 dark:bg-amber-900/40 border-amber-400 text-amber-800 dark:text-amber-300'
                            : 'bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-amber-400'
                        }`}
                      >
                        +{preset}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="grant-credits-reason" className="block text-xs font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-300 mb-1.5">
                  Note / Reason (optional, saved for audit log)
                </label>
                <input
                  id="grant-credits-reason"
                  type="text"
                  maxLength={200}
                  value={creditReason}
                  onChange={(e) => setCreditReason(e.target.value)}
                  placeholder="e.g., Holiday bonus credits or 4K launch promo"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {isValidCreditAmount && selectedCreditStats.count > 0 && (
                <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200">
                  Will add <strong>+{parsedCreditAmount} credit{parsedCreditAmount === 1 ? '' : 's'}</strong> to{' '}
                  <strong>{selectedCreditStats.count} account{selectedCreditStats.count === 1 ? '' : 's'}</strong>{' '}
                  (<strong>{parsedCreditAmount * selectedCreditStats.count}</strong> total credits). Disabled accounts are skipped.
                </div>
              )}

              {creditError && (
                <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300">
                  {creditError}
                </div>
              )}

              {creditResult && (
                <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 font-semibold">
                  Added +{creditResult.amount} credit{creditResult.amount === 1 ? '' : 's'} to {creditResult.updatedCount} account{creditResult.updatedCount === 1 ? '' : 's'} ({creditResult.totalCreditsGranted} total credits granted).
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                <button
                  type="button"
                  onClick={() => setShowGrantCreditsModal(false)}
                  disabled={isGrantingCredits}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 transition-colors"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={isGrantingCredits || !isValidCreditAmount || selectedCreditStats.count === 0}
                  className="px-5 py-2 rounded-lg text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 disabled:opacity-50 transition-colors shadow-sm"
                >
                  {isGrantingCredits
                    ? 'Granting...'
                    : `Add +${isValidCreditAmount ? parsedCreditAmount : 0} to ${selectedCreditStats.count} User${selectedCreditStats.count === 1 ? '' : 's'}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {userToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-red-200 dark:border-red-900/70 w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 flex items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 6h18" />
                    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                  </svg>
                </div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">Delete Account</h2>
              </div>
              <button
                onClick={() => !deletingUid && setUserToDelete(null)}
                disabled={Boolean(deletingUid)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-xl font-bold px-2 disabled:opacity-50"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-sm text-gray-700 dark:text-gray-300">
                Are you sure you want to permanently delete this account? This action cannot be undone.
              </p>

              <div className="p-3.5 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 space-y-1 text-sm">
                <div className="font-semibold text-gray-900 dark:text-white">{userToDelete.name || 'Unknown Name'}</div>
                <div className="text-gray-600 dark:text-gray-400 break-all">{userToDelete.email || 'No email'}</div>
                <div className="pt-1 flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                  <span>Plan: <strong className="text-gray-800 dark:text-gray-200">{userToDelete.plan || 'free'}</strong></span>
                  <span>•</span>
                  <span>Credits: <strong className="text-gray-800 dark:text-gray-200">{userToDelete.credits ?? 0}</strong></span>
                </div>
              </div>

              {(userToDelete.plan || '').trim().toLowerCase() !== 'free' && (
                <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300">
                  This user is on a paid plan (<strong>{userToDelete.plan}</strong>). Make sure any active Stripe subscription is cancelled if needed.
                </div>
              )}

              <ul className="text-xs text-gray-500 dark:text-gray-400 list-disc pl-5 space-y-1">
                <li>Removes their Firebase Authentication login</li>
                <li>Deletes their Firestore user profile, projects, and file history</li>
                <li>Deletes their uploaded images from Firebase Storage</li>
              </ul>

              {deleteError && (
                <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300">
                  {deleteError}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                <button
                  type="button"
                  onClick={() => setUserToDelete(null)}
                  disabled={Boolean(deletingUid)}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDeleteUser}
                  disabled={Boolean(deletingUid)}
                  className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 transition-colors shadow-sm"
                >
                  {deletingUid ? 'Deleting...' : 'Delete Permanently'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
