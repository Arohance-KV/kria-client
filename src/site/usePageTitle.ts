import { useEffect } from 'react';

export function usePageTitle(title: string) {
    useEffect(() => {
        const previous = document.title;
        document.title = title;
        // Dashboard pages set no title, so leaving the site must not leave this one on the tab.
        return () => { document.title = previous; };
    }, [title]);
}
