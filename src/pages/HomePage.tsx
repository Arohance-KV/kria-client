import { SiteLayout } from '@/site/SiteLayout';
import { usePageTitle } from '@/site/usePageTitle';
import { Hero } from '@/site/home/Hero';
import { LiveBoard } from '@/site/home/LiveBoard';
import { Marquee } from '@/site/home/Marquee';
import { Journey } from '@/site/home/Journey';
import { Sports } from '@/site/home/Sports';
import { Organisers } from '@/site/home/Organisers';

const HomePage: React.FC = () => {
    usePageTitle('Kria: play, rank up, and run tournaments');
    return (
        <SiteLayout>
            <Hero />
            <LiveBoard />
            <Marquee />
            <Journey />
            <Sports />
            <Organisers />
        </SiteLayout>
    );
};

export default HomePage;
