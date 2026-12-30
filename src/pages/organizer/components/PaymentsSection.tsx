import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { Check, ChevronDown, ChevronRight, Copy } from 'lucide-react';
import { getTournamentPayments } from '@/api/payment';
import { GATEWAY_LABEL } from '@/lib/gateways';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchRegistrationsByTournament, Registration } from '@/store/slices/registrationSlice';
import { cn } from '@/lib/utils';
import { BTN_SECONDARY, FOCUS, inr, Tone, ToneBadge } from '../shared';
import { Avatar, COLHEAD, EmptyState, PageHead, PANEL, ROW, SearchInput, SegTabs, Spinner, Toolbar } from '../ui';

type PayStatus = 'created' | 'paid' | 'failed' | 'refund_due' | 'refunded';
type Payment = {
    _id: string; playerId: string; categoryId: string; registrationId?: string;
    gateway: string; gatewayOrderId: string; gatewayPaymentId?: string;
    amount: number; status: PayStatus; createdAt: string;
};

const PAY_STATUS: Record<PayStatus, { label: string; tone: Tone }> = {
    paid: { label: 'Paid', tone: 'green' },
    created: { label: 'Checkout started', tone: 'neutral' },
    failed: { label: 'Failed', tone: 'red' },
    refund_due: { label: 'Refund due', tone: 'amber' },
    refunded: { label: 'Refunded', tone: 'blue' },
};
const TABS: { key: 'all' | PayStatus; label: string }[] = [
    { key: 'all', label: 'All' }, { key: 'paid', label: 'Paid' }, { key: 'created', label: 'Checkout started' },
    { key: 'failed', label: 'Failed' }, { key: 'refund_due', label: 'Refund due' }, { key: 'refunded', label: 'Refunded' },
];

const COLS = 'grid-cols-[minmax(0,1fr)_auto] @5xl:grid-cols-[minmax(0,1.4fr)_7.5rem_9.5rem_5rem_minmax(0,1fr)_2rem]';
const WIDE = 'hidden @5xl:block';
const NARROW = '@5xl:hidden';
const statusOf = (s: string) => PAY_STATUS[s as PayStatus] ?? { label: s, tone: 'neutral' as Tone };
const day = (d: string) => (d ? format(new Date(d), 'd MMM') : '—');
const playerName = (r: Registration) => [r.profile?.firstName, r.profile?.lastName].filter(Boolean).join(' ');

export const CopyButton = ({ value, label }: { value: string; label: string }) => {
    const [copied, setCopied] = useState(false);
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        } catch { /* Clipboard blocked: the ID stays on screen to copy by hand. */ }
    };
    const Icon = copied ? Check : Copy;
    return (
        <button type="button" onClick={copy} aria-label={label}
            className={cn('inline-flex h-6 w-6 items-center justify-center rounded-md align-middle text-fg-subtle hover:bg-white/[0.05] hover:text-fg', FOCUS)}>
            <Icon aria-hidden className="h-3.5 w-3.5" />
            <span className="sr-only" aria-live="polite">{copied ? 'Copied' : ''}</span>
        </button>
    );
};

const Metric = ({ label, value, sub }: { label: string; value: string | number; sub: string }) => (
    <div className="bg-panel px-4 py-3.5 sm:px-5">
        <p className="text-[13px] text-fg-muted">{label}</p>
        <p className="mt-1.5 text-[22px] font-semibold leading-[30px] tracking-tight tabular-nums text-fg">{value}</p>
        <p className="mt-0.5 text-xs text-fg-subtle">{sub}</p>
    </div>
);

export default function PaymentsSection({ tournamentId }: { tournamentId: string }) {
    const dispatch = useAppDispatch();
    const { tournamentRegistrations: regs, categories } = useAppSelector(s => s.registration);
    const [payments, setPayments] = useState<Payment[] | null>(null);
    const [error, setError] = useState('');
    const [tab, setTab] = useState<'all' | PayStatus>('all');
    const [q, setQ] = useState('');
    const [open, setOpen] = useState<string | null>(null);

    const load = () => {
        setPayments(null);
        setError('');
        getTournamentPayments(tournamentId)
            .then(data => setPayments(Array.isArray(data) ? data : []))
            .catch(e => setError(e?.response?.data?.message || 'Check your connection and try again.'));
    };
    useEffect(() => {
        load();
        // Names come from the registrations list; a failure there only falls back to player IDs.
        dispatch(fetchRegistrationsByTournament({ tournamentId }));
    }, [dispatch, tournamentId]);

    // Paid payments carry their registration; unfinished checkouts don't, so fall back to the player's other entries.
    const rows = (payments ?? []).map(p => {
        const reg = regs.find(r => r._id === p.registrationId) ?? regs.find(r => r.playerId === p.playerId);
        return {
            ...p,
            name: (reg && playerName(reg)) || p.playerId,
            category: categories.find(c => c._id === p.categoryId)?.name ?? '',
        };
    });

    const paid = rows.filter(p => p.status === 'paid');
    const received = Math.round(paid.reduce((s, p) => s + p.amount, 0) * 100) / 100;
    const count = (s: PayStatus) => rows.filter(p => p.status === s).length;

    const needle = q.trim().toLowerCase();
    const list = rows.filter(p => (tab === 'all' || p.status === tab)
        && (!needle || [p.name, p.gatewayOrderId, p.gatewayPaymentId].join(' ').toLowerCase().includes(needle)));

    const head = <PageHead title="Payments" desc="Entry fees players paid online for this tournament. Read-only." />;

    if (error) return (
        <div className="space-y-6">
            {head}
            <div className={PANEL}>
                <EmptyState title="Payments didn't load" text={error}
                    action={<button type="button" onClick={load} className={BTN_SECONDARY}>Try again</button>} />
            </div>
        </div>
    );
    if (!payments) return <div className="space-y-6">{head}<Spinner label="Loading payments" /></div>;

    return (
        <div className="@container space-y-6">
            {head}
            <section aria-label="Payment summary" className="grid gap-px overflow-hidden rounded-xl border border-line bg-line @2xl:grid-cols-3">
                <Metric label="Received" value={inr(received)} sub={`From ${paid.length} paid ${paid.length === 1 ? 'entry' : 'entries'}`} />
                <Metric label="Refund due" value={count('refund_due')} sub="Paid entries to refund" />
                <Metric label="Not completed" value={count('created') + count('failed')} sub={`${count('created')} checkout started · ${count('failed')} failed`} />
            </section>

            <section aria-label="Payments" className={cn(PANEL, 'overflow-hidden')}>
                {rows.length === 0 ? (
                    <EmptyState title="No payments yet" text="Online entry fees show up here once players pay for a paid category." />
                ) : (
                    <>
                        <Toolbar>
                            <SegTabs<'all' | PayStatus> label="Status" value={tab} onChange={setTab}
                                items={TABS.map(t => ({ ...t, count: t.key === 'all' ? rows.length : count(t.key) }))} />
                            <SearchInput label="Search payments" placeholder="Search player or order ID" value={q} onChange={setQ} />
                        </Toolbar>
                        {list.length === 0 ? (
                            <EmptyState title="No payments match" text="Try another status, or clear the search."
                                action={<button type="button" onClick={() => { setTab('all'); setQ(''); }} className={BTN_SECONDARY}>Clear filters</button>} />
                        ) : (
                            <>
                                <div aria-hidden className={cn(COLHEAD, COLS, 'hidden @5xl:grid')}>
                                    <span>Player</span><span className="text-right">Amount</span><span>Status</span><span>Date</span><span>Order ID</span><span />
                                </div>
                                <ul className="divide-y divide-line">
                                    {list.map(p => {
                                        const isOpen = open === p._id;
                                        return (
                                            <li key={p._id}>
                                                <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : p._id)}
                                                    className={cn(ROW, COLS, 'w-full text-left transition-colors hover:bg-white/[0.025]', isOpen && 'bg-white/[0.025]', FOCUS)}>
                                                    <span className="flex min-w-0 items-center gap-2.5">
                                                        <Avatar name={p.name} />
                                                        <span className="min-w-0">
                                                            <span className="block truncate text-sm font-medium text-fg">{p.name}</span>
                                                            <span className="mt-0.5 block truncate text-[13px] text-fg-subtle">
                                                                {p.category}<span className={NARROW}>{p.category && ' · '}{day(p.createdAt)}</span>
                                                            </span>
                                                            <span className={cn(NARROW, 'mt-1.5 block')}><ToneBadge {...statusOf(p.status)} /></span>
                                                        </span>
                                                    </span>
                                                    <span className="text-right text-[13.5px] tabular-nums text-fg">
                                                        {inr(p.amount)}
                                                    </span>
                                                    <span className={WIDE}><ToneBadge {...statusOf(p.status)} /></span>
                                                    <span className={cn(WIDE, 'text-[13.5px] tabular-nums text-fg-muted')}>{day(p.createdAt)}</span>
                                                    <span className={cn(WIDE, 'truncate font-mono text-[12.5px] text-fg-subtle')}>{p.gatewayOrderId}</span>
                                                    <span className={cn(WIDE, 'text-fg-subtle')}>
                                                        {isOpen ? <ChevronDown aria-hidden className="h-4 w-4" /> : <ChevronRight aria-hidden className="h-4 w-4" />}
                                                    </span>
                                                </button>
                                                {isOpen && (
                                                    <div className="grid gap-3 px-4 pb-4 pt-1 sm:px-5">
                                                        <div className="flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] text-fg-subtle">
                                                            <span>{GATEWAY_LABEL[p.gateway] ?? p.gateway}</span>
                                                            <span className="break-all">Order <span className="font-mono">{p.gatewayOrderId}</span> <CopyButton value={p.gatewayOrderId} label="Copy order ID" /></span>
                                                            {p.gatewayPaymentId && (
                                                                <span className="break-all">Payment <span className="font-mono">{p.gatewayPaymentId}</span> <CopyButton value={p.gatewayPaymentId} label="Copy payment ID" /></span>
                                                            )}
                                                        </div>
                                                        {p.status === 'created' && (
                                                            <p className="text-[12.5px] text-fg-subtle">The player opened checkout but didn't finish paying. No payment confirmed yet.</p>
                                                        )}
                                                        {p.status === 'refund_due' && (
                                                            <p className="text-[12.5px] text-fg-subtle">The entry was rejected or the tournament cancelled. Kria refunds this through {GATEWAY_LABEL[p.gateway] ?? p.gateway}, and it shows Refunded once done.</p>
                                                        )}
                                                    </div>
                                                )}
                                            </li>
                                        );
                                    })}
                                </ul>
                            </>
                        )}
                    </>
                )}
            </section>
        </div>
    );
}
