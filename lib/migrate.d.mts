export function migrate(connection: {query(sql: string, params?: unknown[]): Promise<{rows: unknown[]}>}, postgres: boolean): Promise<void>;
