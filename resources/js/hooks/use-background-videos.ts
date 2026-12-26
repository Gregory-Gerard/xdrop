import { useMediaQuery } from '@base-ui/react/unstable-use-media-query';
import { useState } from 'react';

const videoPreference = 'xdrop.backgroundVideos';

export function useBackgroundVideos() {
    const motionAllowed = useMediaQuery('(prefers-reduced-motion: no-preference)', { noSsr: true });
    const [enabled, setEnabled] = useState(() => {
        try {
            return localStorage.getItem(videoPreference) !== 'false';
        } catch {
            return true;
        }
    });

    function change(checked: boolean) {
        setEnabled(checked);

        try {
            localStorage.setItem(videoPreference, String(checked));
        } catch {
            // Keep the in-memory preference when storage is blocked.
        }
    }

    return { enabled: enabled && motionAllowed, motionAllowed, change };
}
