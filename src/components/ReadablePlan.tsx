import { normalizeExplainPlan, type ExplainPlanNode } from '../lib/explainPlan';
import type { SqlEngineId } from '../lib/sqlEngine';

function PlanNodeView({ node }: { node: ExplainPlanNode }) {
  return <div className="readable-plan-node" style={{ marginLeft: `${node.depth * 18}px` }}>
    <div className="readable-plan-card">
      <span className="readable-plan-label">{node.label}</span>
      <strong>{node.detail}</strong>
      <small>{node.explanation}</small>
    </div>
    {node.children.length > 0 && <div className="readable-plan-children">{node.children.map((child, index) => <PlanNodeView node={child} key={`${child.detail}-${index}`} />)}</div>}
  </div>;
}

export default function ReadablePlan({ plan, engine }: { plan: unknown; engine: SqlEngineId }) {
  const nodes = normalizeExplainPlan(plan, engine);
  if (nodes.length === 0) return <div className="empty-state"><strong>No readable plan steps</strong><p>The engine returned an empty plan.</p></div>;
  return <div className="readable-plan-tree" role="region" aria-label="Readable execution plan">
    <p className="readable-plan-intro">Follow the operations from the access path to any sorting or join work. Explanations describe what the engine is doing, not a benchmark timing.</p>
    {nodes.map((node, index) => <PlanNodeView node={node} key={`${node.detail}-${index}`} />)}
  </div>;
}
