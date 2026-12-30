// The organizer's side of a paid category's public registration form.
import API from './axios';

export type RegistrationFormView = {
    _id: string; tournamentId: string; categoryId: string; gateway: 'cashfree'; status: 'open' | 'closed'; url: string;
};

// Server envelope: res.data.data.data holds the payload.
const unwrap = (res: any) => res.data?.data?.data ?? null;

/** Null until the organizer publishes one. */
export const getCategoryForm = async (categoryId: string): Promise<RegistrationFormView | null> =>
    unwrap(await API.get(`/forms/categories/${categoryId}`));
/** Publishes the form, or changes only its gateway. */
export const saveCategoryForm = async (categoryId: string, gateway: string): Promise<RegistrationFormView> =>
    unwrap(await API.put(`/forms/categories/${categoryId}`, { gateway }));
export const setFormStatus = async (formId: string, status: 'open' | 'closed'): Promise<RegistrationFormView> =>
    unwrap(await API.post(`/forms/${formId}/status`, { status }));
