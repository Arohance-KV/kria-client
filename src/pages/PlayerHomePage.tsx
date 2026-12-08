import { useState } from 'react';
import { PlayerNavigation } from '@/components/PlayerNavigation';
import { PlayerFilterMenu, FilterState } from '@/components/PlayerFilterMenu';
import { SiteFooter } from '@/site/SiteFooter';

const PlayerHomePage = () => {
    const [filters, setFilters] = useState<FilterState>({ sport: 'All', city: 'All' });

    return (
        <div
            className="min-h-screen text-white font-montserrat flex flex-col items-center"
            style={{
                background: 'linear-gradient(135deg, #1a1613 0%, #121110 40%, #0a0a0a 100%)',
            }}
        >
            <PlayerNavigation />
            <PlayerFilterMenu filters={filters} onFilterChange={setFilters} />
            <SiteFooter />
        </div>
    );
};

export default PlayerHomePage;
