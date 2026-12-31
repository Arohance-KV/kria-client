// Where the player lands after paying, in the same tab or after a full page load from a UPI app
// or bank. The server makes the entry when it sees the money; this page only reports.
import React, { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { getFormOrder, type OrderStatusView } from '@/api/formEntry';
import { Check, CircleHelp, Clock, Copy, X } from 'lucide-react';
import { inr } from '@/site/home/data';
import { CheckoutLayout } from '@/site/CheckoutLayout';
import { KriaMark } from '@/site/KriaMark';
import { StoreButtons } from '@/site/StoreButtons';
import { usePageTitle } from '@/site/usePageTitle';
import { CheckingSpinner } from './parts/CheckingSpinner';
import { StateBlock } from './parts/StateBlock';

const EVERY_MS = 3000;
const MAX_CHECKS = 20;

/** Copies the order number. A blocked clipboard does nothing: the number stays on screen. */
function CopyOrder({ value }: { value: string }) {
    const [copied, setCopied] = useState(false);
    useEffect(() => {
        if (!copied) return;
        const timer = setTimeout(() => setCopied(false), 1500);
        return () => clearTimeout(timer);
    }, [copied]);
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
        } catch {
            // In-app browsers and older Android can refuse; the player can still read it off the screen.
        }
    };
    return (
        <>
            <button type="button" className="en-copy" aria-label="Copy order number" onClick={copy}>
                {copied ? <Check aria-hidden size={16} /> : <Copy aria-hidden size={16} />}
            </button>
            <span className="en-copied" aria-live="polite">{copied ? 'Copied' : ''}</span>
        </>
    );
}

export default function EnterDonePage() {
    const { formId = '' } = useParams();
    const [params] = useSearchParams();
    const orderId = params.get('order_id') ?? '';
    const [order, setOrder] = useState<OrderStatusView | null>(null);
    const [unknown, setUnknown] = useState(!orderId);
    const [gaveUp, setGaveUp] = useState(false);
    const [round, setRound] = useState(0); // "Check again" starts a new one
    usePageTitle('Your entry · Kria');

    useEffect(() => {
        if (!orderId) return;
        let left = false;
        let timer: ReturnType<typeof setTimeout>;
        let checks = 0;
        // The next check is booked only once this one has answered, so two never overlap.
        const check = async () => {
            checks++;
            try {
                const next = await getFormOrder(orderId);
                if (left) return;
                setOrder(next);
                if (next.status !== 'pending') return;
            } catch (err) {
                if (left) return;
                // The server refuses this order id (not a slow-down): asking again won't help.
                const status = (err as { response?: { status?: number } }).response?.status;
                if (status && status >= 400 && status < 500 && status !== 429) return setUnknown(true);
            }
            if (checks < MAX_CHECKS) timer = setTimeout(check, EVERY_MS);
            else setGaveUp(true);
        };
        check();
        return () => {
            left = true;
            clearTimeout(timer);
        };
    }, [orderId, round]);

    const checkAgain = () => {
        setGaveUp(false);
        setRound(r => r + 1);
    };

    const back = <Link className="lnk" to={`/enter/${formId}`}>Back to the form</Link>;

    let body: React.ReactNode;
    if (unknown) {
        body = (
            <StateBlock tone="neutral" icon={<CircleHelp aria-hidden size={26} />} title="We couldn't find this payment.">
                {back}
            </StateBlock>
        );
    } else if (order?.status === 'paid') {
        body = (
            <>
                <div className="en-done-hero">
                    <span className="en-done-badge"><span><Check aria-hidden size={26} strokeWidth={3} /></span></span>
                    <p className="en-eyebrow">Payment received</p>
                    <h1 className="d en-done-h">You're in</h1>
                    <p className="en-done-sub">We've emailed you a confirmation.</p>
                </div>
                {/* The order view carries no sport, so the receipt starts at the tournament (spec 5.3). */}
                <section className="en-receipt" aria-label="Your entry">
                    <div className="en-receipt-top">
                        <p className="en-receipt-t">{order.tournamentName}</p>
                        <p className="en-receipt-c">{order.categoryName}</p>
                    </div>
                    <div className="en-perf" aria-hidden="true"><i /><i /></div>
                    <dl className="en-receipt-list">
                        <dt>Amount paid</dt>
                        <dd><b>{inr(order.amount)}</b></dd>
                        <dt>Status</dt>
                        <dd><span className="en-chip en-chip-or">Waiting for organiser</span></dd>
                        <dt>Order</dt>
                        <dd className="en-order"><span className="en-mono">{orderId}</span><CopyOrder value={orderId} /></dd>
                    </dl>
                </section>
                <section className="en-next" aria-labelledby="en-next-h">
                    <h2 id="en-next-h">What happens next</h2>
                    <ol>
                        <li data-state="done">
                            <span className="en-next-dot"><Check aria-hidden size={15} strokeWidth={3} /></span>
                            <span><b>Payment received</b><small>Just now</small></span>
                        </li>
                        <li data-state="now" aria-current="step">
                            <span className="en-next-dot">2</span>
                            <span><b>The organiser confirms your entry</b><small>It shows as waiting until they do.</small></span>
                        </li>
                        <li>
                            <span className="en-next-dot">3</span>
                            <span><b>Follow the draw in the Kria app</b><small>Your matches and scores, live.</small></span>
                        </li>
                    </ol>
                </section>
                <section className="en-app" aria-labelledby="en-app-h">
                    <div className="en-app-top">
                        <span className="en-app-tile"><KriaMark /></span>
                        <div>
                            <h2 id="en-app-h">Get the Kria app</h2>
                            <p>Sign in with the email you used here.</p>
                        </div>
                    </div>
                    <div className="en-app-stores"><StoreButtons /></div>
                </section>
            </>
        );
    } else if (order?.status === 'failed') {
        body = (
            <StateBlock tone="danger" icon={<X aria-hidden size={26} />} title="Payment didn't go through">
                <p>You don't have an entry yet. Try again, or pick another way to pay.</p>
                <Link className="btn pri" to={`/enter/${formId}`}>Try again</Link>
            </StateBlock>
        );
    } else if (gaveUp) {
        // Also where a player lands who closed the payment window, so there's always a way back.
        body = (
            <StateBlock tone="neutral" icon={<Clock aria-hidden size={26} />} title="We haven't had your payment yet">
                <p>If you paid, we'll email you once your entry is in. If you closed the payment window, go back to the form to pay.</p>
                <button className="btn pri" type="button" onClick={checkAgain}>Check again</button>
                {back}
            </StateBlock>
        );
    } else {
        body = (
            <StateBlock tone="neutral" icon={<CheckingSpinner />} title="Checking your payment">
                <p>This usually takes a few seconds. Keep this page open.</p>
                {back}
            </StateBlock>
        );
    }

    return (
        <CheckoutLayout secure={false}>
            {/* Announced: the result replaces the waiting line without the player doing anything. */}
            <div className="en-page" aria-live="polite">{body}</div>
        </CheckoutLayout>
    );
}
