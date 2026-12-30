// A paid category's public registration form: publish it, copy its link, close or reopen it.
import { useEffect, useState } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import { serverMessage } from '@/api/axios';
import { getCategoryForm, RegistrationFormView, saveCategoryForm, setFormStatus } from '@/api/registrationForm';
import { GATEWAYS } from '@/lib/gateways';
import { cn } from '@/lib/utils';
import { BTN_PRIMARY, BTN_SECONDARY, FOCUS, inr } from '../shared';
import { Drawer, Field, INPUT, Notice, Spinner } from '../ui';
import { CopyButton } from './PaymentsSection';

interface Props {
    category: { _id: string; name: string; registrationFee: number };
    onClose: () => void;
}

export default function RegistrationFormDrawer({ category, onClose }: Props) {
    // undefined while loading (or if it failed to load), null before a form exists.
    const [form, setForm] = useState<RegistrationFormView | null>();
    const [gateway, setGateway] = useState<string>(GATEWAYS[0].key);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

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

    const gatewaySelect = (value: string, onChange: (v: string) => void) => (
        <Field id="form-gateway" label="Gateway" help="Players pay the entry fee through this gateway.">
            <select id="form-gateway" className={INPUT} value={value} disabled={saving} onChange={e => onChange(e.target.value)}>
                {GATEWAYS.map(g => <option key={g.key} value={g.key}>{g.label}</option>)}
            </select>
        </Field>
    );
    const spinner = saving && <Loader2 aria-hidden className="h-4 w-4 animate-spin" />;
    const statusButton = (f: RegistrationFormView, status: 'open' | 'closed', label: string, style: string) => (
        <button type="button" disabled={saving} className={cn(style, 'justify-self-start')}
            onClick={() => save(() => setFormStatus(f._id, status), 'Couldn’t change the form. Try again.')}>
            {spinner}{label}
        </button>
    );

    return (
        <Drawer title="Registration form" description={`${category.name} · ${inr(category.registrationFee)} entry fee`} onClose={onClose}>
            <div className="grid gap-4">
                {error && <Notice tone="red" icon={AlertCircle}><span role="alert">{error}</span></Notice>}

                {form === undefined ? !error && <Spinner label="Loading registration form" /> : form === null ? (
                    <>
                        <p className="text-[13px] leading-relaxed text-fg-muted">
                            Publish a web form where players enter this category and pay the fee.
                        </p>
                        {gatewaySelect(gateway, setGateway)}
                        <button type="button" disabled={saving} className={cn(BTN_PRIMARY, 'justify-self-start')}
                            onClick={() => save(() => saveCategoryForm(category._id, gateway), 'Couldn’t publish the form. Try again.')}>
                            {spinner}Publish form
                        </button>
                    </>
                ) : form.status === 'open' ? (
                    <>
                        <Field label="Form link" help="Share this link with players.">
                            <div className="flex items-center gap-2 rounded-lg border border-line bg-canvas px-3 py-2 text-sm">
                                <a href={form.url} target="_blank" rel="noreferrer" className={cn('min-w-0 flex-1 break-all rounded text-fg hover:underline', FOCUS)}>{form.url}</a>
                                <CopyButton value={form.url} label="Copy form link" />
                            </div>
                        </Field>
                        {gatewaySelect(form.gateway, v => save(() => saveCategoryForm(category._id, v), 'Couldn’t change the gateway. Try again.'))}
                        {statusButton(form, 'closed', 'Close form', BTN_SECONDARY)}
                    </>
                ) : (
                    <>
                        <p className="text-[13px] leading-relaxed text-fg-muted">This form is closed, so it isn’t taking entries.</p>
                        {statusButton(form, 'open', 'Reopen form', BTN_PRIMARY)}
                    </>
                )}
            </div>
        </Drawer>
    );
}
