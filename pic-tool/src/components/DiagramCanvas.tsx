import {
  Background,
  Controls,
  Edge,
  Handle,
  MiniMap,
  Node,
  NodeChange,
  NodeMouseHandler,
  NodeProps,
  NodeTypes,
  Position,
  ReactFlow
} from "reactflow";
import { ChangeEvent, KeyboardEvent, useCallback, useEffect, useMemo, useState } from "react";
import { NodeKind } from "../core/types";

type NodeData = {
  label: string;
  level: number;
  kind: NodeKind;
  editing?: boolean;
  onStartEdit?: (nodeId: string) => void;
  onCommitEdit?: (nodeId: string, label: string) => void;
};

type DiagramCanvasProps = {
  nodes: Node<NodeData>[];
  edges: Edge[];
  showGrid: boolean;
  onNodesChange: (changes: NodeChange[]) => void;
  onNodeLabelEdit: (nodeId: string, label: string) => void;
};

const EditableNode = ({ id, data }: NodeProps<NodeData>) => {
  const [draft, setDraft] = useState(data.label);

  useEffect(() => {
    setDraft(data.label);
  }, [data.label, data.editing]);

  const commit = useCallback(() => {
    data.onCommitEdit?.(id, draft);
  }, [data, draft, id]);

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      commit();
    }

    if (event.key === "Escape") {
      data.onCommitEdit?.(id, data.label);
    }
  };

  return (
    <>
      <Handle type="target" position={Position.Top} isConnectable={false} />
      <div className="editable-node" onDoubleClick={() => data.onStartEdit?.(id)}>
        {data.editing ? (
          <input
            className="node-inline-input"
            autoFocus
            value={draft}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setDraft(event.target.value)}
            onBlur={commit}
            onKeyDown={handleKeyDown}
          />
        ) : (
          <span>{data.label}</span>
        )}
      </div>
      <Handle type="source" position={Position.Bottom} isConnectable={false} />
    </>
  );
};

export const DiagramCanvas = ({
  nodes,
  edges,
  showGrid,
  onNodesChange,
  onNodeLabelEdit
}: DiagramCanvasProps) => {
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);

  const handleNodeDoubleClick: NodeMouseHandler = (_event, node) => {
    setEditingNodeId(node.id);
  };

  const handleCommitEdit = useCallback(
    (nodeId: string, label: string) => {
      onNodeLabelEdit(nodeId, label);
      setEditingNodeId(null);
    },
    [onNodeLabelEdit]
  );

  const renderedNodes: Node<NodeData>[] = useMemo(
    () =>
      nodes.map((node) => ({
        ...node,
        type: "editableNode",
        data: {
          ...node.data,
          editing: editingNodeId === node.id,
          onStartEdit: setEditingNodeId,
          onCommitEdit: handleCommitEdit
        }
      })),
    [editingNodeId, handleCommitEdit, nodes]
  );

  const nodeTypes: NodeTypes = useMemo(
    () => ({
      editableNode: EditableNode
    }),
    []
  );

  return (
    <section className="canvas-panel" id="diagram-export-target">
      <ReactFlow
        nodes={renderedNodes}
        edges={edges}
        fitView
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onNodeDoubleClick={handleNodeDoubleClick}
      >
        {showGrid ? <Background gap={20} size={1} color="#d1d5db" /> : null}
        <MiniMap zoomable pannable />
        <Controls />
      </ReactFlow>
    </section>
  );
};
