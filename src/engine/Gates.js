export const LOGIC = {
  ZERO: '0',
  ONE: '1',
  U: 'U'
};

const andTable = {
  '0': { '0': '0', '1': '0', 'U': '0' },
  '1': { '0': '0', '1': '1', 'U': 'U' },
  'U': { '0': '0', '1': 'U', 'U': 'U' }
};

const orTable = {
  '0': { '0': '0', '1': '1', 'U': 'U' },
  '1': { '0': '1', '1': '1', 'U': '1' },
  'U': { '0': 'U', '1': '1', 'U': 'U' }
};

const xorTable = {
  '0': { '0': '0', '1': '1', 'U': 'U' },
  '1': { '0': '1', '1': '0', 'U': 'U' },
  'U': { '0': 'U', '1': 'U', 'U': 'U' }
};

export const notGate = (val) => {
  if (val === '0') return '1';
  if (val === '1') return '0';
  return 'U';
};

export const evaluateGate = (type, inputs) => {
  if (inputs.length === 0) return LOGIC.U;

  if (type === 'NOT') {
    return notGate(inputs[0] || LOGIC.U);
  }

  // Handle multi-input gates
  let result = inputs[0] || LOGIC.U;
  for (let i = 1; i < inputs.length; i++) {
    const val = inputs[i] || LOGIC.U;
    if (type === 'AND' || type === 'NAND') result = andTable[result][val];
    else if (type === 'OR' || type === 'NOR') result = orTable[result][val];
    else if (type === 'XOR' || type === 'XNOR') result = xorTable[result][val];
  }

  // Invert if necessary
  if (type === 'NAND' || type === 'NOR' || type === 'XNOR') {
    result = notGate(result);
  }

  return result;
};
