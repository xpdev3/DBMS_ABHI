import type { ComponentType } from 'react';
import { ErBuilderLab, HashIndexLab, JoinAnimatorLab, NormalizationLab, RelationalAlgebraLab, SqlFlowLab } from './DataLabs';
import { AriesRecoveryLab, IsolationAnomalyLab, LockingDeadlockLab, MvccLab, TransactionTimelineLab } from './ConcurrencyLabs';
import { DistributedConsistencyLab, ReplicationShardingLab, StorageEngineLab } from './SystemLabs';
import { IndexBenchmarkLab, QueryPlanLab } from './RealEngineLabs';

const labs: Record<string, ComponentType> = {
  'lab-er-builder': ErBuilderLab,
  'lab-rel-algebra': RelationalAlgebraLab,
  'lab-sql-flow': SqlFlowLab,
  'lab-join-animator': JoinAnimatorLab,
  'lab-normalization': NormalizationLab,
  'lab-hashing': HashIndexLab,
  'lab-tx-timeline': TransactionTimelineLab,
  'lab-isolation-anomalies': IsolationAnomalyLab,
  'lab-locking-deadlock': LockingDeadlockLab,
  'lab-mvcc': MvccLab,
  'lab-aries-wal': AriesRecoveryLab,
  'lab-query-plan': QueryPlanLab,
  'lab-index-bench': IndexBenchmarkLab,
  'lab-storage-engine': StorageEngineLab,
  'lab-rep-shard': ReplicationShardingLab,
  'lab-distributed-cap': DistributedConsistencyLab,
};

export default function AdditionalLab({ labId }: { labId: string }) {
  const Lab = labs[labId];
  return Lab ? <Lab /> : null;
}
