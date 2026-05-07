import { useEffect, useState } from 'react';

function read(varNames: string[]): string[] {
    if (typeof document === 'undefined') return varNames.map(() => '');
    const s = getComputedStyle(document.documentElement);
    return varNames.map((v) => s.getPropertyValue(v).trim() || '');
}

/**
 * Reads CSS custom properties from :root and re-reads whenever the theme
 * changes (detected via MutationObserver on the html style attribute).
 */
export function useCSSVars(varNames: readonly string[]): string[] {
    const names = varNames as string[];
    const [values, setValues] = useState<string[]>(() => read(names));

    useEffect(() => {
        setValues(read(names));
        const obs = new MutationObserver(() => setValues(read(names)));
        obs.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['style'],
        });
        return () => obs.disconnect();
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    return values;
}
