// A required choice as tap-cards: native radios in labels, inside a fieldset. Spec 5.2.6.

export function ChoiceCards<T extends string>({ legend, name, options, value, onChange, wide }: {
    legend: string;
    name: string;
    options: readonly { value: T; label: string }[];
    value: T | '';
    onChange: (value: T) => void;
    wide?: boolean;
}) {
    return (
        <fieldset className="en-choices" data-wide={wide || undefined}>
            <legend>{legend}</legend>
            <div className="en-choices-grid">
                {options.map(o => (
                    <label key={o.value} className="en-choice">
                        <input type="radio" name={name} value={o.value} checked={value === o.value} required onChange={() => onChange(o.value)} />
                        {o.label}
                    </label>
                ))}
            </div>
        </fieldset>
    );
}
