import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { LenisProvider, getAppLenis } from '@/context/LenisContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { sportRegistry } from '@/sports/registry';

// Pages load on first visit, keeping marketing-only libraries (framer-motion) out of the app bundle.
const HomePage = lazy(() => import('./pages/HomePage'));
const SignInPage = lazy(() => import('./pages/auth/SignInPage'));
const SignUpPage = lazy(() => import('./pages/auth/SignUpPage'));
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage'));
const OrganizerHomePage = lazy(() => import('./pages/organizer/OrganizerHomePage'));
const CreateTournamentPage = lazy(() => import('./pages/organizer/CreateTournamentPage'));
const TournamentDetailPage = lazy(() => import('./pages/organizer/TournamentDetailPage'));
const AuctionDisplay = lazy(() => import('./pages/AuctionDisplay'));
const BracketPage = lazy(() => import('./pages/BracketPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const DeleteAccountPage = lazy(() => import('./pages/DeleteAccountPage'));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const SupportPage = lazy(() => import('./pages/SupportPage'));
const OurStoryPage = lazy(() => import('./pages/OurStoryPage'));
const LiveScoreboardPage = lazy(() => import('./pages/LiveScoreboardPage'));
const OrganizerProfilePage = lazy(() => import('./pages/organizer/OrganizerProfilePage'));
const EnterPage = lazy(() => import('./pages/enter/EnterPage'));
const EnterDonePage = lazy(() => import('./pages/enter/EnterDonePage'));

function ScrollToTop() {
    const { pathname } = useLocation();
    useEffect(() => {
        const lenis = getAppLenis();
        if (lenis) {
            lenis.scrollTo(0, { immediate: true });
        } else {
            window.scrollTo(0, 0);
        }
    }, [pathname]);
    return null;
}

function App() {
    return (
        <LenisProvider>
            <Router>
                <ScrollToTop />
                <Suspense fallback={null}>
                    <Routes>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/contact" element={<ContactPage />} />
                        {/* Account deletion without the app (Google Play requirement, LAUNCH-AUDIT B7) */}
                        <Route path="/delete-account" element={<DeleteAccountPage />} />
                        <Route path="/privacy" element={<PrivacyPage />} />
                        <Route path="/terms" element={<TermsPage />} />
                        <Route path="/support" element={<SupportPage />} />
                        <Route path="/story" element={<OurStoryPage />} />
                        <Route path="/login" element={<SignInPage />} />
                        <Route path="/register" element={<SignUpPage />} />
                        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

                        {/* Public Auction Display (Broadcast Screen) */}
                        <Route path="/auction/:tournamentId/:categoryId" element={<AuctionDisplay />} />

                        {/* Public Bracket View */}
                        <Route path="/bracket/:tournamentId/:categoryId" element={<BracketPage />} />

                        {/* Public Live Scoreboard (Broadcast Screen) */}
                        <Route path="/live/:matchId" element={<LiveScoreboardPage />} />

                        {/* Public registration form for a paid category (players with or without an account) */}
                        <Route path="/enter/:formId" element={<EnterPage />} />
                        <Route path="/enter/:formId/done" element={<EnterDonePage />} />

                        {/* Player portal is off for now: players use the mobile app. Its pages stay in
                            src/pages; restore the /player/* and /players/:id routes here to bring it back. */}
                        <Route path="/player/*" element={<Navigate to="/" replace />} />
                        <Route path="/players/*" element={<Navigate to="/" replace />} />

                        {/* Protected Organizer Routes */}
                        <Route element={<ProtectedRoute allowedRoles={['organizer']} />}>
                            <Route path="/organizer/home" element={<OrganizerHomePage />} />
                            <Route path="/organizer/profile" element={<OrganizerProfilePage />} />
                            <Route path="/organizer/tournament/create" element={<CreateTournamentPage />} />
                            <Route path="/organizer/tournament/:id" element={<TournamentDetailPage />} />

                            {/* Sport-plugin-contributed organizer routes. Empty in Phase 0. */}
                            {sportRegistry.list().flatMap(plugin => plugin.organizerRoutes ?? [])}
                        </Route>
                    </Routes>
                </Suspense>
            </Router>
        </LenisProvider>
    );
}

export default App;
