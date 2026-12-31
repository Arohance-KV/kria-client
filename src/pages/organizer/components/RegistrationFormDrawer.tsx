// A paid category's public registration form: publish it, share its link, close or reopen it.
import { useEffect, useState } from 'react';
import { AlertCircle, Check, Copy, ExternalLink, Loader2, Share2 } from 'lucide-react';
import { serverMessage } from '@/api/axios';
import { getCategoryForm, RegistrationFormView, saveCategoryForm, setFormStatus } from '@/api/registrationForm';
import { GATEWAYS } from '@/lib/gateways';
import { cn } from '@/lib/utils';
import { BTN_PRIMARY, BTN_SECONDARY, BTN_SM, FOCUS, inr } from '../shared';
import { CHOICE, Drawer, INPUT, Notice, Spinner } from '../ui';
import { CopyButton } from './PaymentsSection';

interface Props {
    category: { _id: string; name: string; registrationFee: number };
    onClose: () => void;
}

const HOW_IT_WORKS = [
    'Share the form’s link with players.',
    'They confirm their email, fill in their details and pay.',
    'Their entries arrive in Registrations for you to approve.',
];

const PILL = {
    draft: { label: 'Not published', look: 'bg-raised text-fg-muted ring-line', dot: '' },
    open: { label: 'Live', look: 'bg-emerald-400/10 text-emerald-300 ring-emerald-400/30', dot: 'bg-emerald-400' },
    closed: { label: 'Closed', look: 'bg-raised text-fg-muted ring-line', dot: 'bg-fg-subtle' },
} as const;

function StatusPill({ status }: { status: 'draft' | 'open' | 'closed' }) {
    const { label, look, dot } = PILL[status];
    return (
        <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2 py-px text-xs font-medium ring-1 ring-inset', look)}>
            {dot && <span aria-hidden className={cn('h-1.5 w-1.5 rounded-full', dot)} />}
            {label}
        </span>
    );
}

/** The live form's labelled copy button: "Copy link", then "Copied" for 1.5 s. */
function CopyLinkButton({ value }: { value: string }) {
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
        } catch { /* Clipboard blocked: the link stays on screen to copy by hand. */ }
    };
    const Icon = copied ? Check : Copy;
    return (
        <>
            <button type="button" onClick={copy} className={cn(BTN_PRIMARY, BTN_SM)}>
                <Icon aria-hidden className="h-3.5 w-3.5" />{copied ? 'Copied' : 'Copy link'}
            </button>
            <span className="sr-only" aria-live="polite">{copied ? 'Link copied' : ''}</span>
        </>
    );
}

/** A small picture of a form, for the intro row. Decoration only. */
const FormThumb = () => (
    <div aria-hidden className="flex h-24 w-16 shrink-0 flex-col gap-[5px] rounded-[10px] bg-canvas px-[7px] py-2 ring-1 ring-inset ring-white/10">
        <span className="h-[18px] rounded bg-white/[0.06]" />
        <span className="h-1 w-[70%] rounded-sm bg-white/20" />
        <span className="h-1 w-1/2 rounded-sm bg-white/10" />
        <span className="mt-1 h-2.5 rounded-[3px] bg-white/[0.06]" />
        <span className="h-2.5 rounded-[3px] bg-white/[0.06]" />
        <span className="mt-auto h-2.5 rounded-full bg-primary" />
    </div>
);

const StateNote = ({ tone, title, children }: { tone: 'live' | 'closed'; title: string; children: string }) => (
    <div className={cn('flex gap-2.5 rounded-[10px] px-3.5 py-3 text-[13px] text-fg-muted ring-1 ring-inset',
        tone === 'live' ? 'bg-emerald-400/[0.06] ring-emerald-400/20' : 'bg-raised ring-line')}>
        <span aria-hidden className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', tone === 'live' ? 'bg-emerald-400' : 'bg-fg-subtle')} />
        <p><b className="font-semibold text-fg">{title}</b> {children}</p>
    </div>
);

const LINK_BOX = 'flex items-center gap-2 rounded-[10px] border border-line bg-canvas py-1.5 pl-3 pr-1.5';
const NEW_TAB = <span className="sr-only"> (opens in a new tab)</span>;

export default function RegistrationFormDrawer({ category, onClose }: Props) {
    // undefined while loading (or if it failed to load), null before a form exists.
    const [form, setForm] = useState<RegistrationFormView | null>();
    const [gateway, setGateway] = useState<string>(GATEWAYS[0].key);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const fee = inr(category.registrationFee);

    useEffect(() => {
        getCategoryForm(category._id)
            .then(setForm)
            .catch(e => setError(serverMessage(e, 'Couldn’t load the registration form. Close this and try again.')));
    }, [category._id]);

    const save = async (action: () => Promise<RegistrationFormView>, fallback: string) => {
        setSaving(true);
        setError('');
        try {
            setForm(await action());
        } catch (e) {
            setError(serverMessage(e, fallback));
        }
        setSaving(false);
    };

    const spinner = saving && <Loader2 aria-hidden className="h-4 w-4 animate-spin" />;
    const statusButton = (f: RegistrationFormView, status: 'open' | 'closed', label: string, style: string) => (
        <button type="button" disabled={saving} className={style}
            onClick={() => save(() => setFormStatus(f._id, status), 'Couldn’t change the form. Try again.')}>
            {spinner}{label}
        </button>
    );

    let body: React.ReactNode = null;
    let footer: React.ReactNode;
    if (form === null) {
        body = (
            <>
                <div className="flex items-center gap-4 rounded-xl bg-raised p-4 ring-1 ring-inset ring-line">
                    <FormThumb />
                    <div className="min-w-0">
                        <p className="text-sm font-semibold text-fg">Take paid entries on the web</p>
                        <p className="mt-0.5 text-[13px] text-fg-muted">Publish a form where players enter {category.name} and pay the {fee} entry fee.</p>
                    </div>
                </div>
                <section>
                    <h3 className="mb-2.5 text-sm font-semibold text-fg">How it works</h3>
                    <ol className="grid gap-2.5 text-[13px] text-fg-muted">
                        {HOW_IT_WORKS.map((line, i) => (
                            <li key={line} className="flex items-start gap-2.5">
                                <span aria-hidden className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-raised text-xs font-semibold text-fg ring-1 ring-inset ring-line">{i + 1}</span>
                                <span className="pt-0.5">{line}</span>
                            </li>
                        ))}
                    </ol>
                </section>
                <fieldset className="min-w-0">
                    <legend className="mb-1.5 text-[13px] font-medium text-fg-muted">Payment gateway</legend>
                    <div className="grid gap-1.5">
                        {GATEWAYS.map(g => (
                            <label key={g.key} className={CHOICE}>
                                <input type="radio" name="form-gateway" value={g.key} className="mt-0.5 accent-primary" checked={gateway === g.key}
                                    disabled={saving} onChange={() => setGateway(g.key)} />
                                <span>
                                    <b className="block text-sm font-semibold text-fg">{g.label}</b>
                                    <span className="text-[12.5px] text-fg-subtle">Players pay the entry fee through this gateway.</span>
                                </span>
                            </label>
                        ))}
                    </div>
                </fieldset>
            </>
        );
        footer = (
            <>
                <button type="button" className={BTN_SECONDARY} onClick={onClose}>Cancel</button>
                <button type="button" disabled={saving} className={BTN_PRIMARY}
                    onClick={() => save(() => saveCategoryForm(category._id, gateway), 'Couldn’t publish the form. Try again.')}>
                    {spinner}Publish form
                </button>
            </>
        );
    } else if (form?.status === 'open') {
        const share = `https://wa.me/?text=${encodeURIComponent(`Enter ${category.name} on Kria: ${form.url}`)}`;
        body = (
            <>
                <StateNote tone="live" title="Taking entries.">Anyone with the link can enter while registration is open and the category has spots.</StateNote>
                <div className="grid gap-1.5">
                    <span className="text-[13px] font-medium text-fg-muted">Form link</span>
                    <div className={LINK_BOX}>
                        <a href={form.url} target="_blank" rel="noopener noreferrer" className={cn('min-w-0 flex-1 truncate rounded text-sm text-fg hover:underline', FOCUS)}>{form.url}</a>
                        <CopyLinkButton value={form.url} />
                    </div>
                    <div className="mt-1 grid grid-cols-2 gap-2">
                        <a href={form.url} target="_blank" rel="noopener noreferrer" className={BTN_SECONDARY}>
                            <ExternalLink aria-hidden className="h-4 w-4" />Open form{NEW_TAB}
                        </a>
                        <a href={share} target="_blank" rel="noopener noreferrer" className={BTN_SECONDARY}>
                            <Share2 aria-hidden className="h-4 w-4" />Share on WhatsApp{NEW_TAB}
                        </a>
                    </div>
                </div>
                <dl className="border-t border-line text-sm">
                    <div className="flex items-center justify-between gap-3 border-b border-line py-3.5">
                        <dt className="text-fg-muted"><label htmlFor="form-gateway">Payment gateway</label></dt>
                        <dd>
                            <select id="form-gateway" className={cn(INPUT, 'h-8 w-auto')} value={form.gateway} disabled={saving}
                                onChange={e => save(() => saveCategoryForm(category._id, e.target.value), 'Couldn’t change the gateway. Try again.')}>
                                {GATEWAYS.map(g => <option key={g.key} value={g.key}>{g.label}</option>)}
                            </select>
                        </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3 border-b border-line py-3.5">
                        <dt className="text-fg-muted">Entry fee</dt>
                        <dd className="text-right"><b className="font-semibold text-fg">{fee}</b> <span className="text-[12.5px] text-fg-subtle">· set on the category</span></dd>
                    </div>
                </dl>
            </>
        );
        footer = (
            <>
                <span className="mr-auto text-[12.5px] text-fg-subtle">Closing stops new entries.</span>
                {statusButton(form, 'closed', 'Close form', BTN_SECONDARY)}
            </>
        );
    } else if (form) {
        body = (
            <>
                <StateNote tone="closed" title="Not taking entries.">Players who open the link see that this form isn’t taking entries.</StateNote>
                <div className="grid gap-1.5">
                    <span className="text-[13px] font-medium text-fg-muted">Form link</span>
                    <div className={LINK_BOX}>
                        <span className="min-w-0 flex-1 truncate text-sm text-fg-muted">{form.url}</span>
                        <CopyButton value={form.url} label="Copy form link" />
                    </div>
                    <p className="text-[12.5px] text-fg-subtle">The link stays the same when you reopen the form.</p>
                </div>
            </>
        );
        footer = statusButton(form, 'open', 'Reopen form', BTN_PRIMARY);
    }

    // No badge or footer while loading or after a load error.
    const badge = form === undefined ? undefined : <StatusPill status={form === null ? 'draft' : form.status} />;
    return (
        <Drawer title="Registration form" badge={badge} description={`${category.name} · ${fee} entry fee`} onClose={onClose} footer={footer}>
            <div className="grid gap-5">
                {error && <Notice tone="red" icon={AlertCircle}><span role="alert">{error}</span></Notice>}
                {form === undefined ? !error && <Spinner label="Loading registration form" /> : body}
            </div>
        </Drawer>
    );
}
