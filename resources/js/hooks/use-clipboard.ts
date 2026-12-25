import { useEffect, useState } from 'react';

export function useClipboard() {
    const [result, setResult] = useState<{ copied?: string; error?: string }>({});

    useEffect(() => {
        if (!result.copied) return;

        const timeout = window.setTimeout(() => setResult({}), 2000);

        return () => window.clearTimeout(timeout);
    }, [result]);

    async function copy(text: string) {
        try {
            await navigator.clipboard.writeText(text);
            setResult({ copied: text });
        } catch {
            setResult({ error: 'Copie impossible.' });
        }
    }

    return { copy, ...result };
}
