export interface RaftElectionInput {
  nodes: number;
  isolatedNodes: number;
  candidate?: string;
  term?: number;
}

export interface RaftNodeState {
  id: string;
  term: number;
  role: 'follower' | 'candidate' | 'leader';
  votedFor: string | null;
  isolated: boolean;
}

export interface RaftElectionResult {
  nodes: RaftNodeState[];
  candidate: string;
  term: number;
  votes: number;
  majority: number;
  leader: string | null;
  canElect: boolean;
  events: string[];
}

/** A deterministic single-election Raft model, not a full consensus implementation. */
export function simulateRaftElection({ nodes, isolatedNodes, candidate = 'node-1', term = 1 }: RaftElectionInput): RaftElectionResult {
  const count = Math.max(2, Math.floor(nodes));
  const isolated = Math.min(count - 1, Math.max(0, Math.floor(isolatedNodes)));
  const candidateId = `node-${Math.min(count, Math.max(1, Math.floor(Number(candidate.replace(/\D/g, '')) || 1)))}`;
  const electionTerm = Number.isFinite(term) ? Math.max(1, Math.floor(term)) : 1;
  const majority = Math.floor(count / 2) + 1;
  const ids = Array.from({ length: count }, (_, index) => `node-${index + 1}`);
  const isolatedIds = new Set(ids.slice(0, isolated));
  const candidateIsolated = isolatedIds.has(candidateId);
  // A candidate can only collect votes from its connected partition. If it is
  // isolated, its own partition is the minority and cannot win.
  const voters = ids.filter((id) => isolatedIds.has(id) === candidateIsolated);
  const votes = voters.length;
  const canElect = votes >= majority;
  const leader = canElect ? candidateId : null;
  const states = ids.map((id): RaftNodeState => ({
    id,
    term: electionTerm,
    role: id === candidateId ? (canElect ? 'leader' : 'candidate') : leader === id ? 'leader' : 'follower',
    votedFor: !isolatedIds.has(id) || candidateIsolated ? candidateId : null,
    isolated: isolatedIds.has(id),
  }));
  // The candidate votes for itself; other reachable nodes vote for it in this
  // simplified election. Isolated nodes outside its partition do not vote.
  for (const state of states) {
    if (state.isolated !== candidateIsolated) state.votedFor = null;
    else state.votedFor = candidateId;
  }
  return {
    nodes: states,
    candidate: candidateId,
    term: electionTerm,
    votes,
    majority,
    leader,
    canElect,
    events: [
      `${candidateId} starts election for term ${electionTerm}.`,
      `${votes}/${count} reachable vote(s); ${majority} required.`,
      canElect ? `${candidateId} becomes leader.` : 'No leader is elected; the candidate partition lacks a majority.',
    ],
  };
}
