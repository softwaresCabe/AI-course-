// Billing may continue for other statuses even when learning access is suspended.
export const ACCESS_STATUSES = ['active', 'trialing', 'past_due'];
export const grantsAccess = (status?: string | null) => ACCESS_STATUSES.includes(status ?? '');
