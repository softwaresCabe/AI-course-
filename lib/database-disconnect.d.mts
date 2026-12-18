export function isDatabaseDisconnect(error: unknown): boolean;
export function retryDatabaseDisconnect<T>(run: () => Promise<T>): Promise<T>;
