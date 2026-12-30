import API from './axios';

export const getMyPayments = async () => {
    const response = await API.get('/payments/my-payments');
    return response.data?.data?.data || response.data?.data;
};

export const getTournamentPayments = async (tournamentId: string) => {
    const response = await API.get(`/payments/tournaments/${tournamentId}`);
    return response.data?.data?.data || response.data?.data;
};
