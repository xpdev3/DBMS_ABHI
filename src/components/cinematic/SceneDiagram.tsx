import { useId } from 'react';
import type { CinematicSceneDefinition } from './scenes';

interface DiagramProps {
  scene: CinematicSceneDefinition;
  activeStep: number;
  staticMode: boolean;
  progress?: number;
}

interface NodeProps {
  x: number;
  y: number;
  width?: number;
  height?: number;
  title: string;
  subtitle?: string;
  active?: boolean;
  accent?: boolean;
}

function Node({ x, y, width = 132, height = 66, title, subtitle, active = false, accent = false }: NodeProps) {
  return (
    <g className={`scene-node${active ? ' is-active' : ''}${accent ? ' is-accent' : ''}`}>
      <rect x={x} y={y} width={width} height={height} rx="12" />
      <text className="scene-node-title" x={x + 13} y={y + 26}>{title}</text>
      {subtitle && <text className="scene-node-subtitle" x={x + 13} y={y + 46}>{subtitle}</text>}
    </g>
  );
}

interface FlowProps {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  active?: boolean;
}

function Flow({ x1, y1, x2, y2, active = false }: FlowProps) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const length = 10;
  const spread = 5;
  const tipX = x2 - Math.cos(angle) * 2;
  const tipY = y2 - Math.sin(angle) * 2;
  const baseX = x2 - Math.cos(angle) * length;
  const baseY = y2 - Math.sin(angle) * length;
  const points = `${tipX},${tipY} ${baseX + Math.sin(angle) * spread},${baseY - Math.cos(angle) * spread} ${baseX - Math.sin(angle) * spread},${baseY + Math.cos(angle) * spread}`;
  return (
    <g className={`scene-flow${active ? ' is-active' : ''}`}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      <polygon points={points} />
    </g>
  );
}

function Label({ x, y, children, active = false }: { x: number; y: number; children: string; active?: boolean }) {
  return <text className={`scene-label${active ? ' is-active' : ''}`} x={x} y={y}>{children}</text>;
}

function ArchitectureScene({ activeStep }: { activeStep: number }) {
  return <>
    <Node x={26} y={132} width={126} title="SQL text" subtitle="SELECT …" active={activeStep === 0} accent />
    <Node x={202} y={48} title="Parse" subtitle="syntax + names" active={activeStep === 0} />
    <Node x={202} y={142} title="Optimize" subtitle="choose a plan" active={activeStep === 1} />
    <Node x={382} y={94} title="Execute" subtitle="operators" active={activeStep === 2} />
    <Node x={500} y={180} width={116} title="Storage" subtitle="buffer pages" active={activeStep === 2} />
    <Node x={382} y={254} title="Result" subtitle="tuples" active={activeStep === 2} accent />
    <Flow x1={152} y1={164} x2={194} y2={82} active={activeStep === 0} />
    <Flow x1={152} y1={174} x2={194} y2={174} active={activeStep === 1} />
    <Flow x1={334} y1={80} x2={374} y2={112} active={activeStep === 1} />
    <Flow x1={334} y1={174} x2={374} y2={142} active={activeStep === 1} />
    <Flow x1={514} y1={130} x2={554} y2={174} active={activeStep === 2} />
    <Flow x1={500} y1={225} x2={514} y2={270} active={activeStep === 2} />
    <Flow x1={448} y1={160} x2={448} y2={246} active={activeStep === 2} />
    <Label x={26} y={48} active={activeStep === 0}>01 · READ</Label>
    <Label x={202} y={30} active={activeStep === 1}>02 · PLAN</Label>
    <Label x={382} y={70} active={activeStep === 2}>03 · RETURN</Label>
  </>;
}

function IndexingScene({ activeStep }: { activeStep: number }) {
  const path = activeStep < 0 ? -1 : activeStep === 0 ? 0 : activeStep === 1 ? 1 : 2;
  return <>
    <Node x={254} y={24} width={132} title="Root" subtitle="50 | 150" active={path === 0} accent />
    <Node x={106} y={132} title="Internal" subtitle="10 | 50" active={path === 1} />
    <Node x={402} y={132} title="Internal" subtitle="150 | 200" />
    <Node x={26} y={254} width={112} title="Leaf" subtitle="10 | 20" active={path === 2} />
    <Node x={158} y={254} width={112} title="Leaf" subtitle="30 | 50" />
    <Node x={370} y={254} width={112} title="Leaf" subtitle="150 | 180" />
    <Node x={502} y={254} width={112} title="Leaf" subtitle="200 | 250" />
    <Flow x1={292} y1={90} x2={190} y2={126} active={path === 1} />
    <Flow x1={318} y1={90} x2={438} y2={126} />
    <Flow x1={148} y1={198} x2={88} y2={248} active={path === 2} />
    <Flow x1={174} y1={198} x2={210} y2={248} />
    <Flow x1={438} y1={198} x2={414} y2={248} />
    <Flow x1={470} y1={198} x2={544} y2={248} />
    <Label x={254} y={16}>SEARCH KEY 30</Label>
    <Label x={26} y={238} active={path === 2}>FOLLOW THE KEY →</Label>
  </>;
}

function SqlScene({ activeStep }: { activeStep: number }) {
  return <>
    <Node x={26} y={60} title="Parse" subtitle="SQL → tree" active={activeStep === 0} accent />
    <Node x={202} y={60} title="Bind" subtitle="resolve names" active={activeStep === 0} />
    <Node x={378} y={60} title="Rewrite" subtitle="logical form" active={activeStep === 0} />
    <Node x={378} y={220} title="Plan" subtitle="physical plan" active={activeStep === 1} />
    <Node x={202} y={220} title="Execute" subtitle="iterate rows" active={activeStep === 2} />
    <Node x={26} y={220} title="Result" subtitle="ordered tuples" active={activeStep === 2} accent />
    <Flow x1={158} y1={93} x2={194} y2={93} active={activeStep === 0} />
    <Flow x1={334} y1={93} x2={370} y2={93} active={activeStep === 0} />
    <Flow x1={444} y1={126} x2={444} y2={212} active={activeStep === 1} />
    <Flow x1={370} y1={253} x2={334} y2={253} active={activeStep === 2} />
    <Flow x1={194} y1={253} x2={158} y2={253} active={activeStep === 2} />
    <Label x={26} y={42}>TEXT → LOGICAL PLAN → ROWS</Label>
  </>;
}

function NormalizationScene({ activeStep }: { activeStep: number }) {
  return <>
    <Node x={26} y={106} width={176} height={142} title="Order items" subtitle="order_id, item, price" active={activeStep === 0} accent />
    <Label x={42} y={270}>REPEATING GROUP</Label>
    <Node x={348} y={30} width={150} title="Orders" subtitle="order_id PK" active={activeStep === 1} />
    <Node x={348} y={142} width={150} title="Items" subtitle="order_id FK" active={activeStep === 1} />
    <Node x={348} y={254} width={150} title="Products" subtitle="item_id PK" active={activeStep === 1} />
    <Node x={530} y={142} width={90} title="Keys" subtitle="relations" active={activeStep === 2} accent />
    <Flow x1={202} y1={140} x2={340} y2={60} active={activeStep === 1} />
    <Flow x1={202} y1={176} x2={340} y2={174} active={activeStep === 1} />
    <Flow x1={202} y1={214} x2={340} y2={286} active={activeStep === 1} />
    <Flow x1={498} y1={60} x2={524} y2={160} active={activeStep === 2} />
    <Flow x1={498} y1={174} x2={524} y2={174} active={activeStep === 2} />
    <Flow x1={498} y1={286} x2={524} y2={200} active={activeStep === 2} />
    <Label x={516} y={126}>JOIN KEYS</Label>
  </>;
}

function TransactionsScene({ activeStep }: { activeStep: number }) {
  return <>
    <Label x={30} y={40}>T1 · TRANSFER</Label>
    <Label x={30} y={222}>T2 · TRANSFER</Label>
    <Node x={126} y={50} width={112} title="Begin" subtitle="T1" active={activeStep === 0} />
    <Node x={278} y={50} width={112} title="Lock A" subtitle="shared row" active={activeStep === 1} accent />
    <Node x={430} y={50} width={112} title="Commit" subtitle="release" active={activeStep === 2} accent />
    <Node x={126} y={184} width={112} title="Begin" subtitle="T2" active={activeStep === 0} />
    <Node x={278} y={184} width={112} title="Wait" subtitle="for lock" active={activeStep === 1} />
    <Node x={430} y={184} width={112} title="Abort" subtitle="undo work" active={activeStep === 2} />
    <Flow x1={238} y1={83} x2={270} y2={83} active={activeStep === 0} />
    <Flow x1={390} y1={83} x2={422} y2={83} active={activeStep === 2} />
    <Flow x1={238} y1={217} x2={270} y2={217} active={activeStep === 0} />
    <Flow x1={390} y1={217} x2={422} y2={217} active={activeStep === 2} />
    <Flow x1={334} y1={116} x2={334} y2={178} active={activeStep === 1} />
    <Label x={126} y={320}>ATOMIC: ALL CHANGES OR NONE</Label>
  </>;
}

function DistributedScene({ activeStep }: { activeStep: number }) {
  return <>
    <Node x={26} y={132} width={150} title="Coordinator" subtitle="route + collect" active={activeStep === 2} accent />
    <Node x={238} y={30} width={126} title="Node A" subtitle="partition 1" active={activeStep === 0} />
    <Node x={238} y={142} width={126} title="Node B" subtitle="partition 2" active={activeStep === 0} />
    <Node x={238} y={254} width={126} title="Node C" subtitle="partition 3" active={activeStep === 0} />
    <Node x={454} y={30} width={142} title="Replica A′" subtitle="copy + quorum" active={activeStep === 1} />
    <Node x={454} y={142} width={142} title="Replica B′" subtitle="copy + quorum" active={activeStep === 1} />
    <Node x={454} y={254} width={142} title="Replica C′" subtitle="copy + quorum" active={activeStep === 1} />
    <Flow x1={176} y1={164} x2={230} y2={60} active={activeStep === 2} />
    <Flow x1={176} y1={164} x2={230} y2={174} active={activeStep === 2} />
    <Flow x1={176} y1={164} x2={230} y2={286} active={activeStep === 2} />
    <Flow x1={364} y1={60} x2={446} y2={60} active={activeStep === 1} />
    <Flow x1={364} y1={174} x2={446} y2={174} active={activeStep === 1} />
    <Flow x1={364} y1={286} x2={446} y2={286} active={activeStep === 1} />
    <Label x={26} y={70}>ONE LOGICAL VIEW</Label>
  </>;
}

const mobileFlows: Record<CinematicSceneDefinition['kind'], { label: string; note: string }[]> = {
  architecture: [
    { label: 'SQL text', note: 'SELECT statement' },
    { label: 'Parse + optimize', note: 'names and a plan' },
    { label: 'Execute + storage', note: 'buffered pages' },
    { label: 'Result tuples', note: 'rows returned' },
  ],
  indexing: [
    { label: 'Root', note: 'search keys' },
    { label: 'Internal nodes', note: 'narrow the subtree' },
    { label: 'Leaf', note: 'indexed entry or data page' },
  ],
  sql: [
    { label: 'SQL text', note: 'input statement' },
    { label: 'Parse + bind', note: 'syntax and names' },
    { label: 'Rewrite + plan', note: 'logical and physical plan' },
    { label: 'Execute + result', note: 'iterated tuples' },
  ],
  normalization: [
    { label: 'Order items', note: 'repeating group' },
    { label: 'Orders + items + products', note: 'smaller relations' },
    { label: 'Keys', note: 'preserve the joins' },
  ],
  transactions: [
    { label: 'T1 · Begin', note: 'start the unit of work' },
    { label: 'Lock A', note: 'coordinate shared access' },
    { label: 'T2 · Wait', note: 'avoid conflicting access' },
    { label: 'Commit or abort', note: 'atomic finish' },
  ],
  distributed: [
    { label: 'Coordinator', note: 'route and collect' },
    { label: 'Nodes A / B / C', note: 'data partitions' },
    { label: 'Replicas', note: 'copies and quorum' },
  ],
};

function MobileSceneDiagram({ scene, activeStep, staticMode }: DiagramProps) {
  const nodes = mobileFlows[scene.kind];
  const activeNode = staticMode ? -1 : Math.min(activeStep, nodes.length - 1);
  return (
    <div className="cinematic-mobile-diagram" data-mobile-diagram={scene.kind} role="img" aria-label={`${scene.diagramTitle}. ${scene.diagramDescription}`}>
      {nodes.map((node, index) => (
        <div key={node.label} className="cinematic-mobile-flow">
          <div className={`cinematic-mobile-node${activeNode === index ? ' is-active' : ''}`}>
            <span>{node.label}</span>
            <small>{node.note}</small>
          </div>
          {index < nodes.length - 1 && <span className="cinematic-mobile-arrow" aria-hidden="true">↓</span>}
        </div>
      ))}
    </div>
  );
}

export default function SceneDiagram({ scene, activeStep, staticMode, progress = 0 }: DiagramProps) {
  const id = useId().replace(/:/g, '');
  const titleId = `scene-${id}-title`;
  const descriptionId = `scene-${id}-description`;
  const highlight = staticMode ? -1 : activeStep;
  return (
    <div className="cinematic-diagram" style={{ '--cinematic-progress': progress } as React.CSSProperties} data-cinematic-progress={progress.toFixed(3)}>
      <svg className="cinematic-svg cinematic-svg--desktop" viewBox="0 0 640 340" role="img" aria-labelledby={`${titleId} ${descriptionId}`}>
        <title id={titleId}>{scene.diagramTitle}</title>
        <desc id={descriptionId}>{scene.diagramDescription}</desc>
        <rect className="cinematic-svg-background" x="0" y="0" width="640" height="340" rx="18" />
        {scene.kind === 'architecture' && <ArchitectureScene activeStep={highlight} />}
        {scene.kind === 'indexing' && <IndexingScene activeStep={highlight} />}
        {scene.kind === 'sql' && <SqlScene activeStep={highlight} />}
        {scene.kind === 'normalization' && <NormalizationScene activeStep={highlight} />}
        {scene.kind === 'transactions' && <TransactionsScene activeStep={highlight} />}
        {scene.kind === 'distributed' && <DistributedScene activeStep={highlight} />}
      </svg>
      <MobileSceneDiagram scene={scene} activeStep={activeStep} staticMode={staticMode} />
    </div>
  );
}
