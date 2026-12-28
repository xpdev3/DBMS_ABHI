export function analyzeReplicationLag(lagMs: number, readFrom: 'leader' | 'replica' = 'replica') {
  const valid = Number.isFinite(lagMs) && lagMs >= 0;
  const staleReadPossible = valid && readFrom === 'replica' && lagMs > 0;
  return {
    valid,
    staleReadPossible,
    note: !valid
      ? 'Replication lag must be a non-negative finite number.'
      : staleReadPossible
        ? `A replica read can observe a write that is still ${lagMs} ms behind. Use leader reads, version checks, or a freshness guarantee when required.`
        : readFrom === 'leader'
          ? 'Leader reads do not observe replica lag in this model; failover and replication durability are separate concerns.'
          : 'With zero lag, the replica is current in this teaching model.',
  };
}
