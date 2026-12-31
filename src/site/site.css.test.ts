import { readFileSync } from 'node:fs';
import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

// The SPA keeps site.css loaded after leaving the public pages, so a bare rule
// would restyle the organiser dashboard. Everything must hang off `.site`.
it('site.css is scoped', () => {
    const css = readFileSync('src/site/site.css', 'utf8');
    const root = postcss.parse(css);
    for (const node of root.nodes) {
        if (node.type === 'atrule') expect(['font-face', 'media']).toContain(node.name);
    }
    root.walkRules(rule => {
        for (const s of rule.selectors) expect(s).toMatch(/^(\.site\b|html:has\(\.site\))/);
    });
    expect(css).not.toMatch(/\.ring\b|font-stretch|JetBrains|hero\.webp/);
});

it('keeps a focused header on screen and stops CSS motion under reduced motion', () => {
    const root = postcss.parse(readFileSync('src/site/site.css', 'utf8'));
    const decl = (sel: string, prop: string, within: postcss.Container = root) => {
        let value: string | undefined;
        within.walkRules(r => { if (r.selectors.includes(sel)) r.walkDecls(prop, d => { value = d.value; }); });
        return value;
    };
    // The header slides away on scroll; a keyboard user tabbing into it must still see the focus.
    expect(decl('.site .nav:focus-within', 'transform')).toBe('none');
    const reduce = root.nodes.find((n): n is postcss.AtRule => n.type === 'atrule' && n.params.includes('prefers-reduced-motion: reduce'));
    expect(reduce && decl('.site *', 'transition', reduce)).toMatch(/^none/);
});

describe('registration form pages', () => {
    const root = postcss.parse(readFileSync('src/site/site.css', 'utf8'));
    const media = (params: string) => root.nodes.filter((n): n is postcss.AtRule => n.type === 'atrule' && n.params === params);
    const decl = (sel: string, prop: string, within: postcss.Container[] = [root]) => {
        let value: string | undefined;
        for (const c of within) c.walkRules(r => { if (r.selectors.includes(sel)) r.walkDecls(prop, d => { value = d.value; }); });
        return value;
    };

    // Order ids are kria_ + 24 hex (29 characters); on a phone the end, which tells orders apart, must stay readable.
    it('wraps the order id instead of cutting it off', () => {
        expect(decl('.site .en-mono', 'white-space')).not.toBe('nowrap');
        expect(decl('.site .en-mono', 'text-overflow')).toBeUndefined();
        expect(decl('.site .en-mono', 'overflow-wrap')).toBe('anywhere');
    });

    // At 1001–1090px four fixed columns leave "Intermediate" and "Professional" wider than their cards.
    it('lets the desktop skill cards drop to two columns when four do not fit', () => {
        const cols = decl('.site .en-choices[data-wide] .en-choices-grid', 'grid-template-columns', media('(min-width:1001px)'));
        expect(cols).toMatch(/^repeat\(auto-fill,/);
    });

    // The sticky Pay bar is about 106px tall; a field the keyboard moves to must scroll clear of it.
    it('keeps a focused field clear of the sticky Pay bar on narrow screens', () => {
        const pad = decl('html:has(.site):has(.en-paybar)', 'scroll-padding-bottom', media('(max-width:1000px)'));
        expect(parseInt(pad ?? '0', 10)).toBeGreaterThanOrEqual(120);
    });
});
