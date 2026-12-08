import { readFileSync } from 'node:fs';
import postcss from 'postcss';
import { expect, it } from 'vitest';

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
