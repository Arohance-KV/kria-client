import { Link } from 'react-router-dom';
import { LegalPage, Mail } from '@/site/LegalPage';

// LAUNCH-AUDIT B8. Every fact here is what the server and the app actually do
// (2026-12-30). Change the text when the code changes: Sentry, for one, isn't
// on yet and isn't listed.

export default function PrivacyPage() {
    return (
        <LegalPage title="Privacy policy">
            <h2>Who we are</h2>
            <p>
                Kria is run by Arohance Tech, based in Bangalore, India. This policy covers the Kria app for Android and the
                website at kria.club, for players and for tournament organisers. &quot;We&quot; means Arohance Tech.
            </p>
            <p>We don't show ads, and we don't sell your data.</p>

            <h2>What we collect</h2>
            <ul>
                <li><b>Your account:</b> your name, email address and mobile number, and a password if you set one. If you sign in with Google, Google gives us your name and email address.</li>
                <li><b>Your profile:</b> your date of birth, gender, the city you enter, your sport, and a profile photo if you add one.</li>
                <li><b>Entries and results:</b> the categories you enter, the skill level you choose, and a snapshot of your age, gender and phone number for the organiser. Also your entry's status, your team and auction result, and your matches, scores, ranks, titles and awards.</li>
                <li><b>Messages:</b> support messages you send us, and the email address we reply to.</li>
                <li><b>Notifications:</b> if you allow notifications, a token that lets us send them to your phone.</li>
                <li><b>Payments:</b> when you pay an entry fee on the organiser's form on kria.club, the payment record: the amount, the order and payment IDs, its status, and the entry details sent with it: your name, phone number, age, gender, photo and skill level. Cashfree handles your card, UPI or bank details. We never see or store them. If you pay with an email that has no Kria account, we make one for it with the name, phone number, date of birth and gender you enter on the form.</li>
                <li><b>Organisers:</b> your name, email and phone, and the tournaments, venues, teams and staff you add.</li>
                <li><b>Technical logs:</b> our server records each request: the time, the IP address, your account, what was requested and the details sent with it, except passwords, sign-in codes and tokens. We use them to keep Kria working and secure.</li>
            </ul>
            <p>
                The app doesn't use your phone's location, contacts, camera or microphone. It reads a photo only when you pick one
                to upload.
            </p>

            <h2>What's public</h2>
            <p>
                Your player profile is public: your name, photo, city, sport, skill level, titles, awards, tournament history,
                results and stats. Anyone can see it in the app or on kria.club, and live scores and brackets show players' names.
                When you enter a tournament, your name, photo, age, gender, skill level and auction result are shown publicly on
                its entry lists, auction screen and team rosters. Your email address, phone number and date of birth are never
                public. The organiser of a tournament you enter also sees your phone number.
            </p>

            <h2>How we use it</h2>
            <ul>
                <li>To run your account and sign you in.</li>
                <li>To enter you into tournaments, and let organisers manage entries, draws, auctions and scoring.</li>
                <li>To build your record, ranks and awards.</li>
                <li>To send you sign-in codes, notifications and replies to your messages.</li>
                <li>To take entry fees on the website and handle refunds.</li>
                <li>To keep Kria secure, stop abuse and fix problems.</li>
                <li>To meet our legal duties, such as keeping tax records.</li>
            </ul>
            <p>We use your data with the consent you give when you create an account, and where the law allows or requires it.</p>

            <h2>Who processes it for us</h2>
            <p>These services handle data only to provide their service to us. Some of them may process it outside India.</p>
            <ul>
                <li><b>MongoDB Atlas</b> stores our database.</li>
                <li><b>Cloudflare R2</b> stores profile photos and tournament images.</li>
                <li><b>Google</b> provides Google sign-in, sends our emails, and delivers push notifications (Firebase Cloud Messaging).</li>
                <li><b>Expo</b> delivers push notifications and app updates to the app.</li>
                <li><b>Cashfree</b> takes payments on the website.</li>
                <li><b>Netlify</b> hosts the website.</li>
                <li><b>Our cloud server provider</b> runs the Kria server.</li>
            </ul>
            <p>We share data with authorities only when the law requires it.</p>

            <h2>Payments</h2>
            <p>
                The Kria app takes no payment. Entries for paid categories are made on the organiser's form on kria.club. You pay
                the entry fee, with nothing added, through Cashfree to Kria. Cashfree receives your name, email address and phone
                number to process the payment. Cashfree's own privacy policy covers what it does with your payment details. The form page loads Cashfree's script
                from Cashfree when it opens.
            </p>

            <h2>How long we keep it</h2>
            <ul>
                <li>Your account and profile: until you delete your account.</li>
                <li>Notifications: 90 days.</li>
                <li>Sign-in codes: 10 minutes, and a code stops working after 5 wrong tries.</li>
                <li>Payment records: as long as Indian tax and accounting law requires, even after you delete your account.</li>
                <li>Technical logs: a short time, then they're deleted.</li>
                <li>Match results: kept, so brackets and records stay correct. After you delete your account, they show &quot;Deleted player&quot;.</li>
            </ul>

            <h2>Deleting your account</h2>
            <p>
                In the app, go to Profile, then Settings, then Delete account. On the web, use{' '}
                <Link to="/delete-account">kria.club/delete-account</Link>, which signs you in with an emailed code.
            </p>
            <p>
                Deleting removes your name, email, phone, date of birth, gender, city, photo, password, push tokens, titles,
                honours and saved events, and deletes your notifications and support messages. Your results and entries stay,
                shown as &quot;Deleted player&quot;, so other players' brackets, auctions and records still add up: an entry keeps
                its age, gender, skill level and auction result, without your name, phone or photo. Payment records, with the
                entry details they hold, are kept, because the law requires it. To close an organiser account, write to <Mail />.
            </p>

            <h2>Your rights</h2>
            <p>
                Under India's Digital Personal Data Protection Act, 2023, you can:
            </p>
            <ul>
                <li>ask us for a summary of the data we hold about you;</li>
                <li>ask us to correct, update or erase it;</li>
                <li>withdraw your consent, which means deleting your account;</li>
                <li>nominate someone to act for you if you die or can't act yourself;</li>
                <li>raise a grievance with us, and then with the Data Protection Board of India.</li>
            </ul>
            <p>
                You can correct most of your data yourself, in Edit profile. For anything else, or a grievance, write to <Mail />{' '}
                with &quot;Privacy&quot; or &quot;Grievance&quot; in the subject. We reply within the time the law sets.
            </p>

            <h2>Children</h2>
            <p>
                Kria is for people aged 13 and over. If you're 13 to 17, you confirm when you sign up that a parent or guardian
                agrees to you using Kria. We don't let anyone under 13 sign up, and if we learn that a child under 13 has an
                account, we close it. A parent or guardian who thinks their child is using Kria without their agreement can write
                to <Mail />.
            </p>

            <h2>Security</h2>
            <p>
                Data travels encrypted (HTTPS). Passwords are stored hashed, never as text. Sign-in codes expire and lock after
                repeated wrong guesses.
            </p>

            <h2>Changes</h2>
            <p>
                If we change this policy, we'll update the date at the top. Before a significant change takes effect, we'll tell
                you in the app or by email.
            </p>

            <h2>Contact</h2>
            <p>Arohance Tech, Bangalore, India. <Mail /></p>
        </LegalPage>
    );
}
