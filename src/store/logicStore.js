import { create } from 'zustand';
import { addEdge, applyNodeChanges, applyEdgeChanges } from 'reactflow';
import { LogicSimulator } from '../engine/LogicSimulator.js';
import { LOGIC } from '../engine/Gates.js';
import { v4 as uuidv4 } from 'uuid';

const simulator = new LogicSimulator();
const shouldRebuildForGraphChanges = (changes) => (
  changes.some((change) => ['add', 'remove', 'reset', 'replace'].includes(change.type))
);
const limitedNodeTypes = new Set(['INPUT', 'OUTPUT']);

const getSourceSignals = (nodes) => new Map(
  nodes.map((node) => [node.id, node.data?.value || LOGIC.U])
);

const syncEdgesWithNodeSignals = (edges, nodes) => {
  const sourceSignals = getSourceSignals(nodes);

  return edges.map((edge) => {
    const signal = sourceSignals.get(edge.source) || LOGIC.U;
    const data = { ...(edge.data || {}), signal };
    const edgeType = edge.type || 'logicFlow';

    if (edge.type === edgeType && edge.data?.signal === signal) {
      return edge;
    }

    return {
      ...edge,
      type: edgeType,
      data,
    };
  });
};

export const useLogicStore = create((set, get) => ({
  nodes: [],
  edges: [],

  canAddNode: (type) => (
    !limitedNodeTypes.has(type) || !get().nodes.some((node) => node.data?.type === type)
  ),
  
  onNodesChange: (changes) => {
    set((state) => {
      const nodes = applyNodeChanges(changes, state.nodes);
      return {
        nodes,
        edges: syncEdgesWithNodeSignals(state.edges, nodes),
      };
    });
    if (shouldRebuildForGraphChanges(changes)) {
      get().rebuildNetlist();
    }
  },
  
  onEdgesChange: (changes) => {
    set((state) => ({
      edges: syncEdgesWithNodeSignals(applyEdgeChanges(changes, state.edges), state.nodes),
    }));
    if (shouldRebuildForGraphChanges(changes)) {
      get().rebuildNetlist();
    }
  },
  
  onConnect: (connection) => {
    if (connection.source === connection.target) return;

    const targetHandle = connection.targetHandle || 'in';
    const availableEdges = get().edges.filter((edge) => (
      edge.target !== connection.target || (edge.targetHandle || 'in') !== targetHandle
    ));
    const sourceNode = get().nodes.find((node) => node.id === connection.source);
    const signal = sourceNode?.data?.value || LOGIC.U;

    set({
      edges: addEdge({
        ...connection,
        type: 'logicFlow',
        data: { signal },
        style: { strokeWidth: 3 },
      }, availableEdges)
    });
    get().rebuildNetlist();
  },

  addNode: (type, position) => {
    if (!get().canAddNode(type)) return null;

    const nodeIndex = get().nodes.length;
    const fallbackPosition = {
      x: 30 + (nodeIndex % 2) * 135,
      y: 30 + Math.floor(nodeIndex / 2) * 82,
    };
    const newNode = {
      id: uuidv4(),
      type: 'logicNode', // Custom node type we will define
      position: position || fallbackPosition,
      data: {
        type,
        value: ['D-FF', 'OUTPUT'].includes(type) ? LOGIC.U : LOGIC.ZERO,
      },
    };
    set({ nodes: [...get().nodes, newNode] });
    get().rebuildNetlist();
    return newNode;
  },

  clearCanvas: () => {
    set({ nodes: [], edges: [] });
    get().rebuildNetlist();
  },

  deleteSelected: () => {
    set((state) => {
      const selectedNodeIds = new Set(state.nodes.filter((node) => node.selected).map((node) => node.id));
      const nodes = state.nodes.filter((node) => !selectedNodeIds.has(node.id));
      const edges = state.edges.filter((edge) => (
        !edge.selected && !selectedNodeIds.has(edge.source) && !selectedNodeIds.has(edge.target)
      ));

      return {
        nodes,
        edges: syncEdgesWithNodeSignals(edges, nodes),
      };
    });
    get().rebuildNetlist();
  },

  updateNodeValue: (nodeId, val) => {
    // This is called when a user clicks an INPUT node
    const nodes = get().nodes.map(n => 
      n.id === nodeId ? { ...n, data: { ...n.data, value: val } } : n
    );
    set((state) => ({
      nodes,
      edges: syncEdgesWithNodeSignals(state.edges, nodes),
    }));
    
    // Push update to simulator
    simulator.updateInputNode(nodeId, val);
    
    // Tick the engine
    get().tickSimulation();
  },

  rebuildNetlist: () => {
    const { nodes, edges } = get();
    simulator.loadNetlist(nodes, edges);
    
    simulator.onNodeUpdate = (id, newOutput) => {
      // Find node and update its visual data
      set((state) => {
        const nodes = state.nodes.map(n => 
          n.id === id ? { ...n, data: { ...n.data, value: newOutput } } : n
        );

        return {
          nodes,
          edges: syncEdgesWithNodeSignals(state.edges, nodes),
        };
      });
    };

    get().tickSimulation();
    set((state) => ({
      edges: syncEdgesWithNodeSignals(state.edges, state.nodes),
    }));
  },

  tickSimulation: () => {
    simulator.tick();
  }
}));
