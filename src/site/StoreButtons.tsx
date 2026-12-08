/** Store listings for the player app. It isn't published yet: null shows "Coming soon". */
export const APP_LINKS: { android: string | null; ios: string | null } = { android: null, ios: null };

const STORES = [['android', 'Google Play'], ['ios', 'App Store']] as const;

export function StoreButtons({ links = APP_LINKS }: { links?: typeof APP_LINKS }) {
    return (
        <>
            {STORES.map(([key, name]) => {
                const url = links[key];
                return url ? (
                    <a key={key} className="store" href={url}><b>{name}</b><small>Download</small></a>
                ) : (
                    <span key={key} className="store" aria-disabled="true"><b>{name}</b><small>Coming soon</small></span>
                );
            })}
        </>
    );
}
