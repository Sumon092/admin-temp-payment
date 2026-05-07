export type DashboardTransaction = {
    id: string;
    name: string;
    type: string;
    date: string;
    time: string;
    amount: string;
    note: string;
    status: 'completed' | 'pending' | 'failed';
};
