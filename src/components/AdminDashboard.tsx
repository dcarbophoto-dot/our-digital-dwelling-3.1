import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  UserProfile,
  getAllUsers,
  adminListUsers,
  adminApproveUser,
  adminResendVerification,
  adminUpdateCredits,
} from '../../services/dbService';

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
  const [manualEmailInput, setManualEmailInput] = useState('');
  const [showManualApproveBox, setShowManualApproveBox] = useState(false);
  const [isApprovingByEmail, setIsApprovingByEmail] = useState(false);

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

  const handleBulkEmail = () => {
    const bccEmails = users.map(u => u.email).filter(Boolean).join(',');
    window.location.href = `mailto:?bcc=${bccEmails}`;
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
            onClick={handleBulkEmail}
            className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none transition-colors"
          >
            Bulk Email All Users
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
                          <div className="text-sm font-medium text-gray-900 dark:text-white">{user.name || 'Unknown Name'}</div>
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
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
