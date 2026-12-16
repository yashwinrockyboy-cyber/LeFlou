import React, { useState, useEffect } from 'react';
import { UserProfile, CREDIT_COSTS } from '../types';
import {
  OWNER_PAYMENT_NUMBER,
  SUBSCRIPTION_PLANS,
  hasUnlimitedCredits,
  isAuthorizedFullPlanEmail,
  isFreeVipEmail,
  loadRegisteredUsers,
} from '../utils/storage';
import {
  X,
  CreditCard,
  Phone,
  Copy,
  CheckCircle2,
  Send,
  Sparkles,
  Crown,
  Zap,
  ShieldCheck,
  Check,
  MessageSquare,
  FileText,
  Image as ImageIcon,
  Code2,
  QrCode,
  Clock,
  ThumbsUp,
  AlertCircle,
  RefreshCw,
  Gift,
} from 'lucide-react';
import { playUiSound } from '../utils/audio';

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile;
  onUpdateUser: (updated: UserProfile) => void;
  onOpenAuth: () => void;
  highlightReason?: string;
}

interface SubscriptionSubmission {
  id: string;
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  planId: 'Silver' | 'Gold' | 'Platinum' | 'Pro';
  credits: number;
  amountRupees: number;
  amountDollar: number;
  transactionId: string;
  submittedAt: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  approvedBy?: string;
  approvedAt?: number;
}

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onUpdateUser,
  highlightReason,
}) => {
  const [selectedPlanId, setSelectedPlanId] = useState<'Silver' | 'Gold' | 'Platinum'>('Gold');
  const [paymentPhoneOrRef, setPaymentPhoneOrRef] = useState('');
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [activeUsersCount, setActiveUsersCount] = useState<number>(1);
  const [totalUsersCount, setTotalUsersCount] = useState<number>(3);

  // Executive Approval Desk state (strictly Founder / CEO only)
  const [executiveSubmissions, setExecutiveSubmissions] = useState<SubscriptionSubmission[]>([]);
  const [isLoadingDesk, setIsLoadingDesk] = useState(false);
  const [processingSubId, setProcessingSubId] = useState<string | null>(null);

  // Client pending payment state
  const [clientPendingSub, setClientPendingSub] = useState<SubscriptionSubmission | null>(null);

  const isExecutive = isAuthorizedFullPlanEmail(currentUser?.email);
  const isVipFree = isFreeVipEmail(currentUser?.email);
  const isPaidSubscriber =
    isVipFree ||
    currentUser?.plan === 'Gold' ||
    currentUser?.plan === 'Platinum' ||
    currentUser?.plan === 'Pro' ||
    currentUser?.plan === 'Founder' ||
    currentUser?.plan === 'CEO';

  const selectedPlan =
    SUBSCRIPTION_PLANS.find((p) => p.id === selectedPlanId) || SUBSCRIPTION_PLANS[1];

  const fetchExecutiveDesk = async () => {
    setIsLoadingDesk(true);
    try {
      const res = await fetch('/api/subscriptions/list');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.subscriptions)) {
          setExecutiveSubmissions(data.subscriptions);
        }
      }
    } catch {
      // ignore
    } finally {
      setIsLoadingDesk(false);
    }
  };

  const checkClientSubscriptionStatus = async () => {
    if (!currentUser.email) return;
    try {
      const res = await fetch(`/api/subscriptions/check/${encodeURIComponent(currentUser.email)}`);
      if (res.ok) {
        const data = await res.json();
        if (data.hasApproved && data.approvedPlan) {
          if (currentUser.plan !== data.approvedPlan) {
            const approvedCredits = Number(data.approvedCredits) || 5000;
            const currentCredits = typeof currentUser.credits === 'number' ? currentUser.credits : 0;
            const updated: UserProfile = {
              ...currentUser,
              plan: data.approvedPlan,
              credits:
                data.approvedPlan === 'Platinum' || data.isVipFree
                  ? 999999
                  : Math.max(currentCredits, approvedCredits),
              planPeriod: data.isVipFree ? 'permanent' : data.approvedPlan === 'Silver' ? 'day' : 'year',
              isAuthenticated: true,
            };
            onUpdateUser(updated);
            if (!data.isVipFree) {
              setSuccessMessage(
                `🎉 Subscription Approved! Your ${data.approvedPlan} Plan is now ACTIVE!`
              );
              playUiSound('receive');
            }
            setClientPendingSub(null);
          }
        } else if (data.hasPending && Array.isArray(data.submissions) && data.submissions.length > 0) {
          setClientPendingSub(data.submissions[0]);
        }
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetch('/api/users/stats')
        .then((res) => res.json())
        .then((data) => {
          if (data.activeOnlineCount) setActiveUsersCount(data.activeOnlineCount);
          if (data.totalUsersCount) setTotalUsersCount(data.totalUsersCount);
        })
        .catch(() => {
          const locals = loadRegisteredUsers();
          setTotalUsersCount(Math.max(3, locals.length));
        });

      if (isExecutive) {
        fetchExecutiveDesk();
      }

      checkClientSubscriptionStatus();
    }
  }, [isOpen, currentUser.email, isExecutive]);

  // Poll for client approval every 6 seconds while open
  useEffect(() => {
    if (!isOpen || isExecutive || isVipFree) return;
    const interval = setInterval(() => {
      checkClientSubscriptionStatus();
    }, 6000);
    return () => clearInterval(interval);
  }, [isOpen, isExecutive, isVipFree, currentUser.email]);

  if (!isOpen) return null;

  const handleCopyPhone = () => {
    navigator.clipboard.writeText(OWNER_PAYMENT_NUMBER).catch(() => {});
    setCopiedPhone(true);
    playUiSound('click');
    setTimeout(() => setCopiedPhone(false), 2000);
  };

  const handleCopyUpi = () => {
    navigator.clipboard.writeText(`${OWNER_PAYMENT_NUMBER}@upi`).catch(() => {});
    setCopiedUpi(true);
    playUiSound('click');
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  // Client submits UPI payment UTR for Gold / Platinum activation
  const handleSubmitPaymentForApproval = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedPlan.id === 'Silver') {
      setSuccessMessage('✅ SILVER is completely FREE forever! No payment required.');
      return;
    }

    const cleanRef = paymentPhoneOrRef.trim();
    if (!cleanRef) return;

    const digitsOnly = cleanRef.replace(/\D/g, '');
    if (digitsOnly.length < 10) {
      setSuccessMessage(
        `⚠️ Invalid UTR / Reference ID: Please enter your real 12-digit UPI UTR / Transaction Reference number after paying Rs. ${selectedPlan.priceRupees} to ${OWNER_PAYMENT_NUMBER}.`
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/subscriptions/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientName: currentUser.name || 'Client',
          clientEmail: currentUser.email || 'guest@leflou.ai',
          planId: selectedPlan.id,
          credits: selectedPlan.credits,
          amountRupees: selectedPlan.priceRupees,
          amountDollar: selectedPlan.priceDollar,
          transactionId: cleanRef,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setClientPendingSub(data.submission);
        setSuccessMessage(
          `🕒 Payment UTR Claim Submitted! Your ${selectedPlan.name} (${selectedPlan.priceLabel}) upgrade is pending bank verification on ${OWNER_PAYMENT_NUMBER}. It unlocks right after executive confirmation.`
        );
        playUiSound('receive');
        setPaymentPhoneOrRef('');
        if (isExecutive) {
          fetchExecutiveDesk();
        }
      } else {
        const errData = await res.json().catch(() => ({}));
        setSuccessMessage(
          errData.error || 'Could not submit payment. Please verify your 12-digit UPI UTR and try again.'
        );
      }
    } catch {
      setSuccessMessage(
        `Network error. Please try again or WhatsApp your receipt to ${OWNER_PAYMENT_NUMBER}.`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Executive (Founder / CEO) approves subscription
  const handleExecutiveApprove = async (sub: SubscriptionSubmission) => {
    setProcessingSubId(sub.id);
    try {
      const res = await fetch('/api/subscriptions/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: sub.id,
          approverName: currentUser.name || 'Executive Leader',
          approverRole: currentUser.role || 'Founder',
          approverEmail: currentUser.email,
        }),
      });

      if (res.ok) {
        playUiSound('receive');
        setSuccessMessage(
          `✅ Approved ${sub.planId} plan for ${sub.clientName} (${sub.clientEmail})!`
        );
        fetchExecutiveDesk();

        if (currentUser.email && sub.clientEmail.toLowerCase() === currentUser.email.toLowerCase()) {
          const currentCredits = typeof currentUser.credits === 'number' ? currentUser.credits : 0;
          onUpdateUser({
            ...currentUser,
            plan: sub.planId,
            credits: sub.planId === 'Platinum' ? 999999 : currentCredits + sub.credits,
          });
        }
      }
    } catch {
      setSuccessMessage('⚠️ Error approving subscription. Please retry.');
    } finally {
      setProcessingSubId(null);
    }
  };

  const handleExecutiveReject = async (subId: string) => {
    setProcessingSubId(subId);
    try {
      const res = await fetch('/api/subscriptions/reject', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: subId,
          rejecterName: currentUser.name || 'Executive',
          rejecterRole: currentUser.role || 'Executive',
        }),
      });
      if (res.ok) {
        playUiSound('pop');
        fetchExecutiveDesk();
      }
    } catch {
      // ignore
    } finally {
      setProcessingSubId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-in fade-in duration-200">
      <div className="w-full max-w-4xl bg-slate-950 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Top Banner */}
        <div className="p-5 sm:p-6 border-b border-slate-800/80 bg-gradient-to-r from-slate-950 via-indigo-950/40 to-slate-950 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-500/20 via-cyan-500/20 to-indigo-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300 shadow-md shadow-amber-500/10">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-lg font-bold text-white tracking-tight">
                  LE FLOU · Subscription Plans
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-extrabold bg-emerald-500/15 text-emerald-300 border border-emerald-500/35">
                  SILVER FREE · GOLD · PLATINUM
                </span>
                {isExecutive && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">
                    <Crown className="w-3 h-3 text-amber-400" />
                    {currentUser.role || 'EXECUTIVE'} (APPROVAL DESK)
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                SILVER FREE · GOLD Rs. 999/year · PLATINUM Rs. 1,999/year · UPI: {OWNER_PAYMENT_NUMBER}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-900 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* SILVER FREE Highlight Bar */}
        <div className="bg-emerald-950/60 border-b border-emerald-500/40 px-6 py-2.5 flex items-center justify-between gap-3 text-xs text-emerald-200">
          <div className="flex items-center gap-2.5">
            <Gift className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              <strong>SILVER ₹0 Plan Included:</strong> Unlimited Free Chat &amp; Unlimited Free Image Studio · 2 Free Uses/Day on Docs, Forge, Logo &amp; All Other Tools!
            </span>
          </div>
          <span className="font-mono text-[11px] font-bold text-emerald-300 bg-emerald-900/60 px-2.5 py-0.5 rounded border border-emerald-500/30 shrink-0">
            ₹0 FREE
          </span>
        </div>

        {/* Highlight notification if prompted */}
        {highlightReason && (
          <div className="bg-amber-950/40 border-b border-amber-500/30 px-6 py-2.5 flex items-center gap-2.5 text-xs text-amber-200">
            <Zap className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              <strong>Plan Upgrade:</strong> {highlightReason}
            </span>
          </div>
        )}

        {/* Alert Banner */}
        {successMessage && (
          <div className="bg-emerald-950/80 border-b border-emerald-500/40 px-6 py-3 flex items-center gap-3 text-xs text-emerald-200 animate-in fade-in">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span className="font-semibold">{successMessage}</span>
          </div>
        )}

        {/* Modal Scrollable Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
          {/* User Status Bar */}
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-10 h-10 rounded-full border border-amber-400/40 bg-slate-950 p-0.5 object-cover"
              />
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-bold text-white">{currentUser.name}</span>
                  <span className="text-xs font-mono text-slate-400">
                    ({currentUser.email || 'Guest User'})
                  </span>
                </div>
                <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5 flex-wrap">
                  <span>
                    Current Plan:{' '}
                    <strong className="text-amber-300">
                      {isExecutive
                        ? `${currentUser.role || 'Executive'} · PLATINUM VIP (Free)`
                        : isVipFree
                        ? 'PLATINUM VIP (Complimentary Free)'
                        : isPaidSubscriber
                        ? `${currentUser.plan} Plan Active`
                        : 'SILVER FREE'}
                    </strong>
                  </span>
                  <span>•</span>
                  <strong className="text-cyan-400 font-mono text-xs">
                    {hasUnlimitedCredits(currentUser)
                      ? '∞ Unlimited Chat, Images, Docs & All Tools'
                      : currentUser.plan === 'Gold'
                      ? '⚡ Free Chat & Images · 100 Other Uses/day'
                      : '✨ Free Chat & Images · 2 Free Uses/day on Other Tools'}
                  </strong>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs bg-emerald-950/40 border border-emerald-500/30 px-3 py-1.5 rounded-xl text-emerald-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{activeUsersCount} Active Online</span>
              <span className="text-slate-600">|</span>
              <span>{totalUsersCount} Total Users</span>
            </div>
          </div>

          {/* VIP Complimentary Free Platinum Banner (hamdanfaaris@gmail.com, yashwinrockyboy@gmail.com, user@gmail.com) */}
          {isVipFree && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-950/60 via-slate-900 to-emerald-950/60 border border-amber-400/50 space-y-1.5 text-xs shadow-lg">
              <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
                <Crown className="w-4 h-4 text-amber-400" />
                <span>
                  {isExecutive
                    ? '100% Fully Free Platinum VIP Access Active'
                    : '100% Fully Free VIP Platinum Access Active'}
                </span>
              </div>
              <p className="text-slate-200 leading-relaxed">
                Your account (<strong>{currentUser.email}</strong>) is{' '}
                <strong className="text-emerald-300">100% FULLY FREE FOREVER (₹0)</strong> — Unlimited AI Chatbot,
                Unlimited Images, Unlimited Documents, Unlimited Code Studio &amp; Every Tool unlocked with zero payment ever required!
              </p>
            </div>
          )}

          {/* EXECUTIVE SUBSCRIPTION APPROVAL CONTROL DESK (Strictly Founder & CEO ONLY — never user@gmail.com) */}
          {isExecutive && (
            <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-950/50 via-slate-900 to-indigo-950/50 border border-amber-500/50 space-y-3.5 shadow-xl">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Crown className="w-5 h-5 text-amber-400 shrink-0" />
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-2 flex-wrap">
                      <span>Executive Subscription Control Desk</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                        {currentUser.role || 'EXECUTIVE'} ACCESS
                      </span>
                    </h3>
                    <p className="text-xs text-slate-300">
                      Verify UPI receipts on <strong>{OWNER_PAYMENT_NUMBER}</strong> before approving Gold / Platinum upgrades.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={fetchExecutiveDesk}
                  disabled={isLoadingDesk}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 border border-slate-700 cursor-pointer shrink-0"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingDesk ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </button>
              </div>

              <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 flex items-start gap-2.5 text-xs text-rose-200">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white">⚠️ Mandatory Bank / UPI Check ({OWNER_PAYMENT_NUMBER}):</strong>{' '}
                  Check your GPay / PhonePe / Paytm / Bank app first before clicking Approve.
                </div>
              </div>

              <div className="space-y-2">
                {executiveSubmissions.length === 0 ? (
                  <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 text-center text-xs text-slate-300">
                    <div className="font-bold text-emerald-400">✓ 0 Pending Payment Claims</div>
                  </div>
                ) : (
                  executiveSubmissions.map((sub) => {
                    const isPending = sub.status === 'PENDING';
                    const isProcessing = processingSubId === sub.id;

                    return (
                      <div
                        key={sub.id}
                        className={`p-3.5 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs ${
                          isPending
                            ? 'bg-slate-950/90 border-amber-500/40'
                            : sub.status === 'APPROVED'
                            ? 'bg-emerald-950/20 border-emerald-500/30'
                            : 'bg-rose-950/20 border-rose-500/20'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-white text-sm">{sub.clientName}</span>
                            <span className="font-mono text-slate-400">({sub.clientEmail})</span>
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                isPending
                                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                                  : sub.status === 'APPROVED'
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                  : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                              }`}
                            >
                              {sub.status}
                            </span>
                          </div>
                          <div className="text-slate-300 flex items-center gap-2 flex-wrap">
                            <span>
                              Plan: <strong className="text-amber-300 font-bold">{sub.planId}</strong>
                            </span>
                            <span>•</span>
                            <span>Amount: Rs. {sub.amountRupees}</span>
                            <span>•</span>
                            <span>
                              UTR: <code className="text-emerald-300 font-mono">{sub.transactionId}</code>
                            </span>
                          </div>
                        </div>

                        {isPending ? (
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              disabled={isProcessing}
                              onClick={() => handleExecutiveApprove(sub)}
                              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer disabled:opacity-50"
                            >
                              <ThumbsUp className="w-3.5 h-3.5" />
                              <span>{isProcessing ? 'Opening...' : 'Approve'}</span>
                            </button>
                            <button
                              type="button"
                              disabled={isProcessing}
                              onClick={() => handleExecutiveReject(sub.id)}
                              className="px-3 py-2 rounded-xl bg-rose-950/60 hover:bg-rose-900 text-rose-200 border border-rose-500/40 text-xs font-semibold cursor-pointer disabled:opacity-50"
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <div className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>{sub.status === 'APPROVED' ? 'Active' : 'Rejected'}</span>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* Client Pending Approval Banner */}
          {clientPendingSub && clientPendingSub.status === 'PENDING' && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-950/60 to-slate-900 border border-amber-500/50 space-y-2 text-xs">
              <div className="flex items-center gap-2 text-amber-300 font-bold">
                <Clock className="w-4 h-4 text-amber-400" />
                <span>Payment Submitted — Awaiting Verification</span>
              </div>
              <p className="text-slate-300">
                Your upgrade request for <strong>{clientPendingSub.planId}</strong> (Rs.{' '}
                {clientPendingSub.amountRupees}) with UTR:{' '}
                <code className="text-emerald-300 font-mono">{clientPendingSub.transactionId}</code> is
                being verified. This page automatically refreshes once approved!
              </p>
            </div>
          )}

          {/* Subscription Plans Grid */}
          <div>
            <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-amber-400" />
                <span>Choose Your LE FLOU Plan</span>
              </h3>
              <span className="text-xs text-slate-400">
                UPI Payment:{' '}
                <strong className="text-emerald-400 font-mono">{OWNER_PAYMENT_NUMBER}</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {SUBSCRIPTION_PLANS.map((plan) => {
                const isSelected = selectedPlanId === plan.id;
                const isSilver = plan.id === 'Silver';
                const isGold = plan.id === 'Gold';
                const isPlatinum = plan.id === 'Platinum';
                const isCurrentPlan =
                  (isVipFree && isPlatinum) ||
                  (!isVipFree && currentUser.plan === plan.id) ||
                  (!isPaidSubscriber && isSilver);

                return (
                  <div
                    key={plan.id}
                    onClick={() => setSelectedPlanId(plan.id as 'Silver' | 'Gold' | 'Platinum')}
                    className={`relative p-5 rounded-2xl border transition-all flex flex-col justify-between cursor-pointer ${
                      isSelected
                        ? isGold
                          ? 'bg-gradient-to-b from-amber-950/50 to-slate-900 border-amber-400 shadow-xl shadow-amber-500/15 ring-1 ring-amber-400'
                          : isPlatinum
                          ? 'bg-gradient-to-b from-indigo-950/60 to-slate-900 border-cyan-400 shadow-xl shadow-cyan-500/15 ring-1 ring-cyan-400'
                          : 'bg-gradient-to-b from-emerald-950/45 to-slate-900 border-emerald-400 shadow-xl shadow-emerald-500/10 ring-1 ring-emerald-400'
                        : 'bg-slate-900/55 border-slate-800 hover:border-slate-700 hover:bg-slate-900/85'
                    }`}
                  >
                    <span
                      className={`absolute -top-2.5 right-4 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold shadow-md ${
                        isGold
                          ? 'bg-amber-400 text-slate-950'
                          : isPlatinum
                          ? 'bg-cyan-400 text-slate-950'
                          : 'bg-emerald-500 text-slate-950'
                      }`}
                    >
                      {isCurrentPlan ? 'ACTIVE PLAN' : plan.badge}
                    </span>

                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className={`text-sm font-black tracking-wide ${
                            isGold
                              ? 'text-amber-300'
                              : isPlatinum
                              ? 'text-cyan-300'
                              : 'text-emerald-300'
                          }`}
                        >
                          {plan.name}
                        </span>
                      </div>

                      <div className="flex items-baseline gap-1.5 mb-3">
                        <span className="text-2xl sm:text-3xl font-extrabold text-white font-mono">
                          {isSilver || isVipFree ? '₹0' : `Rs. ${plan.priceRupees.toLocaleString('en-IN')}`}
                        </span>
                        <span className="text-xs text-slate-400">
                          {isVipFree ? '100% FREE FOR YOU' : isSilver ? 'FREE' : `/ ${plan.period}`}
                        </span>
                      </div>

                      <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80 mb-3 text-center">
                        <div
                          className={`text-xs font-extrabold ${
                            isGold
                              ? 'text-amber-300'
                              : isPlatinum
                              ? 'text-cyan-300'
                              : 'text-emerald-300'
                          }`}
                        >
                          {isPlatinum
                            ? '👑 Unlimited Everything · All Tools'
                            : isGold
                            ? '🔥 Free Chat & Images · 100 Other/day'
                            : '✨ Free Chat & Images · 2 Other Uses/day'}
                        </div>
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed mb-4">
                        {plan.description}
                      </p>

                      <ul className="space-y-2.5 text-xs text-slate-200 mb-5">
                        {plan.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2">
                            <Check
                              className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                                isGold
                                  ? 'text-amber-400'
                                  : isPlatinum
                                  ? 'text-cyan-400'
                                  : 'text-emerald-400'
                              }`}
                            />
                            <span className="font-medium">{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedPlanId(plan.id as 'Silver' | 'Gold' | 'Platinum');
                        playUiSound('click');
                      }}
                      className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        isCurrentPlan
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : isSelected
                          ? isGold
                            ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-md'
                            : isPlatinum
                            ? 'bg-cyan-400 hover:bg-cyan-300 text-slate-950 shadow-md'
                            : 'bg-emerald-400 hover:bg-emerald-300 text-slate-950 shadow-md'
                          : 'bg-slate-800 hover:bg-slate-700 text-white'
                      }`}
                    >
                      {isCurrentPlan ? (
                        <>
                          <Check className="w-4 h-4 stroke-[3]" />
                          <span>{isVipFree ? '100% FREE — Active Forever' : 'Active on Your Account'}</span>
                        </>
                      ) : isVipFree ? (
                        <>
                          <Check className="w-4 h-4 stroke-[3]" />
                          <span>Included 100% Free</span>
                        </>
                      ) : isSilver ? (
                        <span>Included Free Forever</span>
                      ) : isSelected ? (
                        <>
                          <Check className="w-4 h-4 stroke-[3]" />
                          <span>Selected · {plan.priceLabel}</span>
                        </>
                      ) : (
                        <span>Upgrade to {plan.name} ({plan.priceLabel})</span>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Feature Overview Row */}
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Daily Limits Across LE FLOU Plans:
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/90 text-center">
                <MessageSquare className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
                <div className="text-xs font-bold text-white">AI Chatbot</div>
                <div className="text-xs font-extrabold text-emerald-400 font-mono mt-0.5">
                  FREE All Tiers
                </div>
                <div className="text-[10px] text-slate-500">Knows everything</div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/90 text-center">
                <ImageIcon className="w-4 h-4 text-indigo-400 mx-auto mb-1" />
                <div className="text-xs font-bold text-white">AI Images</div>
                <div className="text-xs font-extrabold text-indigo-400 font-mono mt-0.5">
                  10 / 100 / Unlimited
                </div>
                <div className="text-[10px] text-slate-500">per day by tier</div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/90 text-center">
                <FileText className="w-4 h-4 text-amber-400 mx-auto mb-1" />
                <div className="text-xs font-bold text-white">Documents</div>
                <div className="text-xs font-extrabold text-amber-400 font-mono mt-0.5">
                  2 / 100 / Unlimited
                </div>
                <div className="text-[10px] text-slate-500">per day (.doc / .md)</div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/90 text-center">
                <Code2 className="w-4 h-4 text-cyan-400 mx-auto mb-1" />
                <div className="text-xs font-bold text-white">Forge Studio</div>
                <div className="text-xs font-extrabold text-cyan-400 font-mono mt-0.5">
                  10 / 100 / Unlimited
                </div>
                <div className="text-[10px] text-slate-500">Code &amp; Easy Tools</div>
              </div>
            </div>
          </div>

          {/* Payment Instructions Section (only shown for paid Gold / Platinum if not already VIP Free) */}
          {!isVipFree && selectedPlan.id !== 'Silver' && (
            <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-slate-900 to-indigo-950/40 border border-emerald-500/40 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-5 h-5 text-emerald-400" />
                    <h4 className="text-sm font-bold text-white">
                      Pay {selectedPlan.priceLabel} via UPI:{' '}
                      <span className="text-emerald-300 font-mono text-base">{OWNER_PAYMENT_NUMBER}</span>
                    </h4>
                  </div>
                  <p className="text-xs text-slate-300 mt-1">
                    Pay via Google Pay, PhonePe, Paytm, or BHIM UPI to{' '}
                    <strong>{OWNER_PAYMENT_NUMBER}</strong> or UPI ID{' '}
                    <span className="font-mono text-emerald-300">{OWNER_PAYMENT_NUMBER}@upi</span>.
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={handleCopyPhone}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 text-xs font-bold transition-all cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copiedPhone ? 'Copied!' : `Copy ${OWNER_PAYMENT_NUMBER}`}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyUpi}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-all cursor-pointer"
                  >
                    <QrCode className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{copiedUpi ? 'Copied UPI!' : 'Copy UPI ID'}</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-emerald-500/20">
                <span className="text-xs text-slate-300">
                  Selected Plan: <strong className="text-white">{selectedPlan.name}</strong> ·{' '}
                  <strong className="text-amber-300">{selectedPlan.priceLabel}</strong>
                </span>

                <a
                  href={`https://wa.me/91${OWNER_PAYMENT_NUMBER}?text=${encodeURIComponent(
                    `💳 LE FLOU Subscription Upgrade:\n• User: ${currentUser.name} (${currentUser.email})\n• Plan: ${selectedPlan.name} (${selectedPlan.priceLabel})\n• UPI Number: ${OWNER_PAYMENT_NUMBER}\n• Please verify & activate my plan!`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md shadow-emerald-600/20"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send WhatsApp Receipt</span>
                </a>
              </div>

              <form onSubmit={handleSubmitPaymentForApproval} className="pt-3 border-t border-slate-800/80 space-y-3">
                <label className="text-xs font-semibold text-slate-300 block">
                  Enter 12-Digit UPI UTR / Transaction Reference ID (Paid to {OWNER_PAYMENT_NUMBER}):
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    required
                    value={paymentPhoneOrRef}
                    onChange={(e) => setPaymentPhoneOrRef(e.target.value)}
                    placeholder={`e.g. 428901239845 (12-digit UPI UTR)`}
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-bold text-xs transition-all shadow-md cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  >
                    {isSubmitting ? 'Submitting...' : `Activate ${selectedPlan.name} (${selectedPlan.priceLabel})`}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-900 bg-slate-950 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>
              LE FLOU Official Plans · Arkeon Studios · UPI {OWNER_PAYMENT_NUMBER}
            </span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer text-xs font-semibold"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
