// The player's side of a public registration form: no account or login needed.
// The types mirror server/src/services/formEntry.service.ts.
import API from './axios';

export type PublicForm = {
    formId: string;
    gateway: 'cashfree';
    open: boolean;
    closedReason: 'Entries have closed' | 'This category is full' | "This form isn't taking entries" | null;
    tournament: {
        _id: string; name: string; sport: string; startDate: string; endDate: string; registrationDeadline: string;
        venue: { name: string; address?: string; city: string }; bannerImage?: string;
    };
    category: {
        _id: string; name: string; sport?: string; gender: string; ageGroup: { min?: number; max?: number; label?: string };
        matchType?: string; bracketType: string; registrationFee: number; maxRegistrations?: number; spotsLeft: number | null;
    };
};

export type Gender = 'male' | 'female';
export type SkillLevel = 'beginner' | 'intermediate' | 'advanced' | 'professional';

export type VerifyResult = {
    formToken: string;
    alreadyEntered: boolean;
    account: null | { firstName: string; lastName?: string; phone?: string; dateOfBirth?: string; gender?: Gender };
};

export type StartOrderInput = {
    formToken: string; firstName: string; lastName: string; phone: string; skillLevel: SkillLevel;
    dateOfBirth?: string; gender?: Gender; guardianConsent?: boolean;
};

export type GatewayCheckout = { gateway: 'cashfree'; paymentSessionId: string; mode: 'sandbox' | 'production' };

export type StartOrderResult =
    | { alreadyEntered: true }
    | { alreadyEntered: false; orderId: string; gateway: 'cashfree'; checkout: GatewayCheckout };

export type OrderStatusView = {
    status: 'paid' | 'pending' | 'failed'; formId: string; tournamentName: string; categoryName: string; amount: number;
};

// Server envelope: res.data.data.data holds the payload.
const unwrap = (res: any) => res.data?.data?.data ?? null;

export const getPublicForm = async (formId: string): Promise<PublicForm> => unwrap(await API.get(`/forms/${formId}`));
export const sendFormCode = async (formId: string, email: string): Promise<void> => {
    await API.post(`/forms/${formId}/code`, { email });
};
export const verifyFormCode = async (formId: string, email: string, code: string): Promise<VerifyResult> =>
    unwrap(await API.post(`/forms/${formId}/verify`, { email, code }));
export const startFormOrder = async (formId: string, input: StartOrderInput): Promise<StartOrderResult> =>
    unwrap(await API.post(`/forms/${formId}/orders`, input));
export const getFormOrder = async (orderId: string): Promise<OrderStatusView> =>
    unwrap(await API.get(`/forms/orders/${encodeURIComponent(orderId)}`));
