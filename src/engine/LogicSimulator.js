import { PriorityQueue } from './PriorityQueue.js';
import { evaluateGate, LOGIC } from './Gates.js';

export class LogicSimulator {
  constructor() {
    this.nodes = {}; // { id: { type, inputs: { handleId: val }, output: val, state?: any } }
    this.edges = []; // { source, sourceHandle, target, targetHandle }
    this.events = new PriorityQueue();
    this.time = 0;
    this.onNodeUpdate = null; // Callback for UI updates
  }

  loadNetlist(nodes, edges) {
    this.nodes = {};
    this.edges = [];
    this.events = new PriorityQueue();
    this.time = 0;

    nodes.forEach(n => {
      this.nodes[n.id] = {
        id: n.id,
        type: n.data.type || 'NOT', // AND, OR, NOT, D-FF, CLOCK, INPUT, OUTPUT
        inputs: {},
        output: n.data.value || LOGIC.U,
        state: n.data.type === 'D-FF'
          ? { prevClk: LOGIC.U, q: n.data.value || LOGIC.U }
          : null,
      };
      
      // If it's an INPUT node, initialize its output
      if (n.data.type === 'INPUT') {
        this.nodes[n.id].output = n.data.value || LOGIC.ZERO;
      }
    });

    this.edges = edges;

    this.edges.forEach(edge => {
      const sourceNode = this.nodes[edge.source];
      const targetNode = this.nodes[edge.target];
      if (!sourceNode || !targetNode) return;

      const handle = edge.targetHandle || 'in';
      targetNode.inputs[handle] = sourceNode.output;
    });

    Object.values(this.nodes).forEach((node) => {
      if (node.type === 'D-FF') {
        node.state.prevClk = node.inputs.clk || LOGIC.U;
      }
    });
    
    // Evaluate initial states
    Object.keys(this.nodes).forEach(id => {
      if (this.nodes[id].type !== 'INPUT') {
        this.scheduleEvaluation(id, 0);
      }
    });
  }

  updateInputNode(nodeId, value) {
    if (!this.nodes[nodeId]) return;
    this.nodes[nodeId].output = value;
    if (this.onNodeUpdate) this.onNodeUpdate(nodeId, value);
    this.propagateSignal(nodeId, value);
  }

  tick() {
    // Process events until the current time step is exhausted or max iterations reached to prevent infinite loops in one frame
    let iterations = 0;
    const MAX_ITERATIONS = 1000;

    while (!this.events.isEmpty() && iterations < MAX_ITERATIONS) {
      const nextEvent = this.events.peek();
      
      // Optional: We can advance time to nextEvent.time if we want strict temporal simulation.
      // For simple interactive sim, advancing time globally isn't strictly necessary, 
      // but it helps order events correctly.
      this.time = Math.max(this.time, nextEvent.time);
      
      const event = this.events.pop();
      this.evaluateNode(event.nodeId);
      iterations++;
    }
  }

  scheduleEvaluation(nodeId, delayTime) {
    this.events.push({ time: this.time + delayTime, nodeId });
  }

  propagateSignal(sourceId, value) {
    // Find all edges connected to this output
    const connections = this.edges.filter(e => e.source === sourceId);
    
    connections.forEach(conn => {
      const targetNode = this.nodes[conn.target];
      if (!targetNode) return;

      // Update target input
      const handle = conn.targetHandle || 'in';
      
      if (targetNode.inputs[handle] !== value) {
        targetNode.inputs[handle] = value;
        // Schedule evaluation with a delay of 1 unit to prevent zero-delay infinite loops
        this.scheduleEvaluation(targetNode.id, 1);
      }
    });
  }

  evaluateNode(nodeId) {
    const node = this.nodes[nodeId];
    if (!node) return;

    let newOutput = node.output;

    if (['AND', 'OR', 'NAND', 'NOR', 'XOR', 'XNOR', 'NOT'].includes(node.type)) {
      // Gather inputs, defaulting unconnected ports to ZERO (pull-down)
      let inputVals;
      if (node.type === 'NOT') {
        inputVals = [node.inputs['in'] || LOGIC.ZERO];
      } else {
        inputVals = [node.inputs['in1'] || LOGIC.ZERO, node.inputs['in2'] || LOGIC.ZERO];
      }
      newOutput = evaluateGate(node.type, inputVals);
      
    } else if (node.type === 'D-FF') {
      // D Flip-Flop: Rising edge triggered
      const clk = node.inputs['clk'] || LOGIC.U;
      const d = node.inputs['d'] || LOGIC.U;
      
      // If we see a rising edge (clk goes 1, and previous state was 0)
      // Since we don't store previous clock locally in this simple model, 
      // we need to track it in `state`.
      if (!node.state) node.state = { prevClk: LOGIC.U, q: LOGIC.U };
      
      if (node.state.prevClk === LOGIC.ZERO && clk === LOGIC.ONE) {
        node.state.q = d;
      }
      node.state.prevClk = clk;
      newOutput = node.state.q;
      
    } else if (node.type === 'OUTPUT') {
      newOutput = node.inputs['in'] || LOGIC.U;
    }

    // If output changed, propagate
    if (newOutput !== node.output) {
      node.output = newOutput;
      if (this.onNodeUpdate) {
        this.onNodeUpdate(nodeId, newOutput);
      }
      this.propagateSignal(nodeId, newOutput);
    }
  }
}
