import { SiteLayout } from '@/site/SiteLayout';
import { usePageTitle } from '@/site/usePageTitle';
import { Hero } from '@/site/home/Hero';
import { LiveBoard } from '@/site/home/LiveBoard';
import { Marquee } from '@/site/home/Marquee';

const HomePage: React.FC = () => {
    usePageTitle('Kria: play, rank up, and run tournaments');
    return (
        <SiteLayout>
            <Hero />
            <LiveBoard />
            <Marquee />
        </SiteLayout>
    );
};

export default HomePage;
