// The package ships no types. Only what checkout.ts calls.
declare module '@cashfreepayments/cashfree-js' {
    export function load(options: { mode: 'sandbox' | 'production' }): Promise<null | {
        checkout(options: { paymentSessionId: string; redirectTarget: '_modal' }): Promise<unknown>;
    }>;
}
