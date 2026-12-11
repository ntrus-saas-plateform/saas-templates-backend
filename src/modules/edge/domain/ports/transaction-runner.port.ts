export interface EdgeTransactionRunnerPort {
  inTransaction<T>(operation: (transaction: unknown) => Promise<T>): Promise<T>;
}

export const EDGE_TRANSACTION_RUNNER_PORT = Symbol(
  'EDGE_TRANSACTION_RUNNER_PORT',
);
