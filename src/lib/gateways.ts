/** Names of the payment gateways. Old payments were taken through Razorpay. */
export const GATEWAY_LABEL: Record<string, string> = { cashfree: 'Cashfree', razorpay: 'Razorpay' };

/** The gateways an organizer can pick for a registration form. */
export const GATEWAYS = [{ key: 'cashfree', label: 'Cashfree' }] as const;
