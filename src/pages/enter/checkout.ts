import { load } from '@cashfreepayments/cashfree-js';
import type { GatewayCheckout } from '@/api/formEntry';

/**
 * Opens Cashfree's checkout over the page, then goes to the done page however it
 * ended: only the server knows whether the money is in. Throws if the checkout
 * never opened. Methods that leave the page come back to the same URL through the
 * order's return_url.
 */
export async function openCheckout(checkout: GatewayCheckout, formId: string, orderId: string, navigate: (to: string) => void): Promise<void> {
    const cashfree = await load({ mode: checkout.mode });
    if (!cashfree) throw new Error('Cashfree.js not available');
    try {
        await cashfree.checkout({ paymentSessionId: checkout.paymentSessionId, redirectTarget: '_modal' });
    } catch {
        // Nothing to say here: the done page asks the server what happened.
    }
    navigate(`/enter/${formId}/done?order_id=${encodeURIComponent(orderId)}`);
}
