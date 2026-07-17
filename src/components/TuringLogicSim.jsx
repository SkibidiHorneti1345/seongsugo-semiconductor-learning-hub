import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ReactFlow, { 
  ReactFlowProvider, 
  Controls, 
  Background,
  BaseEdge,
  ConnectionLineType,
  Handle,
  Position,
  getBezierPath
} from 'reactflow';
import 'reactflow/dist/style.css';
import { useLogicStore } from '../store/logicStore';
import './TuringLogicSim.css';

// --- Custom Logic Node ---
const LogicNode = ({ id, data }) => {
  const updateNodeValue = useLogicStore((state) => state.updateNodeValue);

  // Define ports based on type
  let inputs = [];
  let outputs = [];
  let showValue = false;
  let bgClass = 'gate-default';
  
  if (['AND', 'OR', 'NAND', 'NOR', 'XOR', 'XNOR'].includes(data.type)) {
    inputs = [{ id: 'in1', top: '30%' }, { id: 'in2', top: '70%' }];
    outputs = [{ id: 'out', top: '50%' }];
  } else if (data.type === 'NOT') {
    inputs = [{ id: 'in', top: '50%' }];
    outputs = [{ id: 'out', top: '50%' }];
  } else if (data.type === 'INPUT') {
    outputs = [{ id: 'out', top: '50%' }];
    showValue = true;
    bgClass = 'gate-io';
  } else if (data.type === 'OUTPUT') {
    inputs = [{ id: 'in', top: '50%' }];
    showValue = true;
    bgClass = 'gate-io';
  } else if (data.type === 'D-FF') {
    inputs = [{ id: 'd', top: '30%', label: 'D' }, { id: 'clk', top: '70%', label: '>' }];
    outputs = [{ id: 'q', top: '50%', label: 'Q' }];
    bgClass = 'gate-seq';
  }

  // Determine indicator color based on output value
  let valColor = 'gray';
  if (data.value === '1') valColor = '#10b981';
  if (data.value === '0') valColor = '#64748b';
  if (data.value === 'U') valColor = '#f59e0b';

  const onToggle = () => {
    if (data.type === 'INPUT') {
      updateNodeValue(id, data.value === '1' ? '0' : '1');
    }
  };

  const nodeValueClass = data.value === '1' ? 'is-high' : data.value === 'U' ? 'is-unknown' : 'is-low';

  return (
    <div
      className={`logic-node ${bgClass} ${nodeValueClass}`}
      onDoubleClick={data.type === 'INPUT' ? onToggle : undefined}
      title={data.type === 'INPUT' ? 'Double-click to toggle INPUT value' : data.type}
    >
      {inputs.map((port) => (
        <div key={port.id} className="port-container input-port" style={{ top: port.top }}>
          {port.label && <span className="port-label-in">{port.label}</span>}
          <Handle 
            type="target" 
            position={Position.Left} 
            id={port.id} 
            className="node-handle"
          />
        </div>
      ))}
      
      <div className="node-content">
        <span className="node-title">{data.type}</span>
        {data.type === 'INPUT' && (
          <button
            type="button"
            className="val-indicator input-value-button nodrag"
            style={{ backgroundColor: valColor }}
            aria-label={`입력값 ${data.value}. 클릭하여 전환`}
            aria-pressed={data.value === '1'}
            onClick={(event) => {
              event.stopPropagation();
              onToggle();
            }}
            onDoubleClick={(event) => event.stopPropagation()}
          >
            {data.value}
          </button>
        )}
        {data.type === 'OUTPUT' && (
          <div className="val-indicator" style={{ backgroundColor: valColor }}>
            {data.value}
          </div>
        )}
      </div>

      {outputs.map((port) => (
        <div key={port.id} className="port-container output-port" style={{ top: port.top }}>
          {port.label && <span className="port-label-out">{port.label}</span>}
          <Handle 
            type="source" 
            position={Position.Right} 
            id={port.id} 
            className="node-handle"
          />
        </div>
      ))}
      
      {!showValue && (
        <div className="status-dot" style={{ backgroundColor: valColor }} />
      )}
    </div>
  );
};

const LogicFlowEdge = ({
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  markerEnd,
  data,
  selected,
}) => {
  const [edgePath] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });
  const signal = data?.signal || 'U';
  const signalClass = signal === '1' ? 'high' : signal === '0' ? 'low' : 'unknown';

  return (
    <g className={`logic-flow-edge signal-${signalClass} ${selected ? 'is-selected' : ''}`}>
      <BaseEdge
        path={edgePath}
        markerEnd={markerEnd}
        className="logic-flow-edge-base"
      />
      {signal === '1' && (
        <path
          d={edgePath}
          className="logic-flow-edge-active"
          aria-hidden="true"
        />
      )}
    </g>
  );
};

const logicNodeTypes = { logicNode: LogicNode };
const logicEdgeTypes = { logicFlow: LogicFlowEdge };

const defaultEdgeOptions = {
  type: 'logicFlow',
  style: { strokeWidth: 3 },
};

const connectionLineStyle = {
  strokeWidth: 3,
  stroke: '#7dd3fc',
};

// --- Sidebar Toolbox ---
const Sidebar = () => {
  const nodes = useLogicStore((state) => state.nodes);
  const unavailableNodeTypes = useMemo(() => new Set(
    nodes
      .filter((node) => ['INPUT', 'OUTPUT'].includes(node.data?.type))
      .map((node) => node.data.type)
  ), [nodes]);
  const isNodeTypeAvailable = (nodeType) => !unavailableNodeTypes.has(nodeType);

  const onDragStart = (event, nodeType) => {
    if (!isNodeTypeAvailable(nodeType)) {
      event.preventDefault();
      return;
    }

    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  const gates = ['INPUT', 'OUTPUT', 'AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR', 'D-FF'];
  const addNode = useLogicStore((state) => state.addNode);
  const clearCanvas = useLogicStore((state) => state.clearCanvas);
  const deleteSelected = useLogicStore((state) => state.deleteSelected);

  return (
    <aside className="sim-toolbox glass-panel">
      <h3 className="toolbox-title">부품 상자</h3>
      <div className="gate-list">
        {gates.map(g => {
          const isDisabled = !isNodeTypeAvailable(g);

          return (
          <button
            type="button"
            key={g}
            className={`dnd-node ${isDisabled ? 'is-disabled' : ''}`}
            disabled={isDisabled}
            aria-disabled={isDisabled}
            onDragStart={(event) => onDragStart(event, g)} 
            onClick={() => addNode(g)}
            draggable={!isDisabled}
            title={`${g} 블록 추가`}
          >
            {g}
          </button>
          );
        })}
      </div>
      <div className="flex gap-2 mt-4">
        <button 
          className="btn-material flex-1" 
          onClick={deleteSelected} 
          style={{ backgroundColor: 'rgba(234, 179, 8, 0.2)', color: '#eab308', border: '1px solid #eab308' }}
        >
          선택 삭제
        </button>
        <button 
          className="btn-material flex-1" 
          onClick={clearCanvas} 
          style={{ backgroundColor: 'rgba(239, 68, 68, 0.2)', color: '#f87171', border: '1px solid #ef4444' }}
        >
          전체 초기화
        </button>
      </div>
      <div className="toolbox-instructions">
        <p>1. 부품을 선택하거나 드래그합니다.</p>
        <p>2. 포트를 드래그하여 연결합니다.</p>
        <p>3. <b>INPUT</b> 노드는 선택하면 토글됩니다.</p>
        <p>4. 노드를 선택하고 <b>Backspace</b>키를 누르면 삭제됩니다.</p>
      </div>

      <div className="teaching-card mt-4 p-3 rounded" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', '--teaching-accent': '#10b981' }}>
        <h3 className="text-sm font-bold text-emerald-400 mb-2">튜링 완전성</h3>
        <p className="text-xs text-slate-300 mb-2">
          <b>1. 조합 논리 (Combinational Logic)</b><br/>
          AND, OR, NOT 게이트처럼 현재의 입력에 의해서만 출력이 결정되는 회로입니다. 
        </p>
        <p className="text-xs text-slate-300 mb-2">
          <b>2. 순차 논리 (Sequential Logic)</b><br/>
          과거의 상태를 기억(메모리)하는 회로입니다. 플립플롭(D-FF)이나 피드백 루프(출력을 다시 입력으로 연결)를 통해 구현됩니다.
        </p>
        <p className="text-xs text-slate-300">
          <b>3. 튜링 완전(Turing Complete)</b><br/>
          이 시뮬레이터는 피드백 연산을 허용하므로 이론상 충분한 시간과 메모리가 주어지면 범용 계산 구조를 표현할 수 있습니다.
        </p>
      </div>
    </aside>
  );
};

// --- Main Flow Component ---
const TuringFlow = () => {
  const reactFlowWrapper = useRef(null);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);
  
  const nodes = useLogicStore((state) => state.nodes);
  const edges = useLogicStore((state) => state.edges);
  const onNodesChange = useLogicStore((state) => state.onNodesChange);
  const onEdgesChange = useLogicStore((state) => state.onEdgesChange);
  const onConnect = useLogicStore((state) => state.onConnect);
  const addNode = useLogicStore((state) => state.addNode);
  const canAddNode = useLogicStore((state) => state.canAddNode);
  const isValidConnection = useCallback((connection) => connection.source !== connection.target, []);

  useEffect(() => {
    if (!reactFlowInstance || nodes.length === 0) return undefined;

    const timer = window.setTimeout(() => {
      reactFlowInstance.fitView({ padding: 0.25, duration: 180, maxZoom: 1.25 });
    }, 80);

    return () => window.clearTimeout(timer);
  }, [nodes.length, reactFlowInstance]);

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow');
      if (!type || !reactFlowInstance) return;
      if (!canAddNode(type)) return;

      const position = reactFlowInstance.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      addNode(type, position);
    },
    [reactFlowInstance, addNode, canAddNode]
  );

  return (
    <div className="turing-flow-container" ref={reactFlowWrapper}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        isValidConnection={isValidConnection}
        onInit={setReactFlowInstance}
        onDrop={onDrop}
        onDragOver={onDragOver}
        nodeTypes={logicNodeTypes}
        edgeTypes={logicEdgeTypes}
        deleteKeyCode={['Backspace', 'Delete']}
        connectionRadius={72}
        defaultEdgeOptions={defaultEdgeOptions}
        connectionLineType={ConnectionLineType.Bezier}
        connectionLineStyle={connectionLineStyle}
        fitView
        className="dark-theme-flow"
      >
        <Background color="#334155" gap={20} size={1} />
        <Controls />
      </ReactFlow>
    </div>
  );
};

// --- Container Component ---
export default function TuringLogicSim() {
  return (
    <div className="turing-sim-wrapper glass-panel">
      <div className="sim-header">
        <h2 className="sim-title">튜링 완전(Turing-Complete) 논리 회로 시뮬레이터</h2>
        <p className="sim-subtitle">AND, OR, NOT 같은 기본 게이트부터 D 플립플롭(메모리)까지 지원하는 이벤트 기반 시뮬레이터입니다. 부품을 배치하고 연결하여 회로를 설계합니다.</p>
      </div>
      <div className="turing-sim-body">
        <ReactFlowProvider>
          <Sidebar />
          <TuringFlow />
        </ReactFlowProvider>
      </div>
    </div>
  );
}
