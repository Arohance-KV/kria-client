import { Link } from 'react-router-dom';
import { LegalPage, Mail } from '@/site/LegalPage';

// LAUNCH-AUDIT B8. The refund line states only what the system does (a rejected
// or cancelled paid entry is marked refund due, H13); everything else goes to
// a person, until there is a refund policy.

export default function TermsPage() {
    return (
        <LegalPage title="Terms of use">
            <h2>Who we are</h2>
            <p>
                Kria is run by Arohance Tech, based in Bangalore, India. These terms are an agreement between you and Arohance Tech
                for the Kria app and the website at kria.club. By creating an account or using Kria, you agree to them and to our{' '}
                <Link to="/privacy">Privacy policy</Link>.
            </p>

            <h2>Who can use Kria</h2>
            <p>
                You must be 13 or over. If you're 13 to 17, a parent or guardian must agree to you using Kria, and you confirm
                that when you sign up.
            </p>

            <h2>Your account</h2>
            <ul>
                <li>Give your real name and accurate details. Organisers rely on them to place you in the right category.</li>
                <li>Keep one account, and keep your password and sign-in codes to yourself.</li>
                <li>You're responsible for what happens on your account. Tell us at <Mail /> if you think someone else is using it.</li>
            </ul>

            <h2>Tournaments and organisers</h2>
            <p>
                Organisers run their tournaments on Kria. They set the rules and fees, approve or reject entries, and run the
                draws, auctions and scoring. Kria provides the tools and isn't the organiser of an event unless it says so. Take
                any question or dispute about a tournament to its organiser first.
            </p>

            <h2>Entries and fees</h2>
            <p>
                Some categories have an entry fee. Paid entries are made on the website, through the organiser, not in the app.
                The fee you pay includes payment and platform charges, which are shown before you pay.
            </p>
            <p>
                If an organiser rejects your paid entry, or calls off the tournament, your payment is refunded to the way you paid.
                For any other refund, including when you withdraw, write to <Mail />. The organiser's rules for that tournament
                apply.
            </p>

            <h2>How to behave</h2>
            <ul>
                <li>Don't give false details, or pretend to be someone else.</li>
                <li>Don't harass, threaten or abuse other players, organisers or staff.</li>
                <li>Don't enter false scores or tamper with results.</li>
                <li>Don't try to break, overload or get around Kria's security, or copy its data in bulk.</li>
                <li>Don't use Kria for anything illegal.</li>
            </ul>

            <h2>Your content</h2>
            <p>
                Your photo and the details you add stay yours. You let us store, show and use them to run Kria, for example on
                your public profile. Upload only what you have the right to. We may remove content that breaks these terms.
            </p>

            <h2>Results and records</h2>
            <p>
                Organisers, their scorers and players enter scores. We may correct mistakes. Results stay after you delete your
                account, shown as &quot;Deleted player&quot;, so other players' records still add up.
            </p>

            <h2>Ending your use</h2>
            <p>
                You can delete your account at any time, in the app or at{' '}
                <Link to="/delete-account">kria.club/delete-account</Link>. We may suspend or close an account that breaks these
                terms or the law.
            </p>

            <h2>Kria as it is</h2>
            <p>
                We work to keep Kria running and accurate, but it's provided as it is: we can't promise it will always be
                available or free of errors. As far as the law allows, we aren't liable for indirect losses, and our total
                liability to you is limited to the fees you paid through Kria in the 12 months before the claim.
            </p>

            <h2>Law and courts</h2>
            <p>Indian law governs these terms. The courts at Bengaluru have jurisdiction over any dispute.</p>

            <h2>Changes</h2>
            <p>
                If we change these terms, we'll update the date at the top. Before a significant change takes effect, we'll tell
                you in the app or by email. Using Kria after that means you accept the new terms.
            </p>

            <h2>Contact</h2>
            <p>Arohance Tech, Bangalore, India. <Mail /></p>
        </LegalPage>
    );
}
