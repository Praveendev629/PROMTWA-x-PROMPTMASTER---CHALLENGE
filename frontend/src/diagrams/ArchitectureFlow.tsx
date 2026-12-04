import { useMemo, useEffect } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  type NodeTypes,
  type NodeProps,
  BackgroundVariant,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import type { ArchEdge, ArchNodeData } from '../types/api';

type FlowNode = Node<ArchNodeData, 'custom'>;

function KindNode({ data }: NodeProps<FlowNode>) {
  const kind = (data.kind || 'service').toLowerCase();
  return (
    <div className={`flow-node kind-${kind}`} aria-label={`${data.kind}: ${data.label}`}>
      <div className="fn-label">{data.label}</div>
      {data.detail ? <div className="fn-detail">{data.detail}</div> : null}
      <div className="flow-handle-note" style={{ marginTop: 4 }}>
        {kind}
      </div>
    </div>
  );
}

const nodeTypes: NodeTypes = { custom: KindNode };

function toFlowNode(n: {
  id: string;
  position: { x: number; y: number };
  data: ArchNodeData;
}): FlowNode {
  return {
    id: n.id,
    type: 'custom',
    position: n.position ?? { x: 0, y: 0 },
    data: n.data,
    draggable: true,
  };
}

function toFlowEdge(e: ArchEdge): Edge {
  return {
    id: e.id,
    source: e.source,
    target: e.target,
    label: e.data?.label,
    animated: false,
  };
}

interface ArchitectureFlowProps {
  nodes: unknown[];
  edges: unknown[];
  ariaLabel: string;
}

export default function ArchitectureFlow({ nodes, edges, ariaLabel }: ArchitectureFlowProps) {
  const initialNodes = useMemo(
    () => (nodes as Array<{ id: string; position: { x: number; y: number }; data: ArchNodeData }>).map(toFlowNode),
    [nodes],
  );
  const initialEdges = useMemo(() => (edges as ArchEdge[]).map(toFlowEdge), [edges]);

  const [flowNodes, setFlowNodes, onNodesChange] = useNodesState<FlowNode>(initialNodes);
  const [flowEdges, setFlowEdges, onEdgesChange] = useEdgesState<Edge>(initialEdges);

  useEffect(() => {
    setFlowNodes(initialNodes);
    setFlowEdges(initialEdges);
  }, [initialNodes, initialEdges, setFlowNodes, setFlowEdges]);

  const summary = flowNodes
    .map((n) => `${n.data.label} (${n.data.kind})`)
    .join(', ');

  return (
    <div>
      <div className="flow-canvas">
        <ReactFlow
          nodes={flowNodes}
          edges={flowEdges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          minZoom={0.3}
          maxZoom={1.6}
          proOptions={{ hideAttribution: true }}
          aria-label={ariaLabel}
        >
          <Background variant={BackgroundVariant.Dots} gap={18} size={1} color="#2e2e35" />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>
      <details style={{ marginTop: 10 }}>
        <summary className="muted small" style={{ cursor: 'pointer' }}>
          Text alternative for the architecture diagram
        </summary>
        <p className="muted small" style={{ marginTop: 8 }}>
          {ariaLabel} Nodes: {summary || 'none'}.
        </p>
        <ul className="list-plain">
          {flowEdges.map((e) => (
            <li key={e.id}>
              {flowNodes.find((n) => n.id === e.source)?.data.label || e.source} →{' '}
              {flowNodes.find((n) => n.id === e.target)?.data.label || e.target}
              {typeof e.label === 'string' && e.label ? ` (${e.label})` : ''}
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
