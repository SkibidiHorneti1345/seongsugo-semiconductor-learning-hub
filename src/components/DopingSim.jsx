import { useState, useEffect } from 'react';
import './DopingSim.css';

const LATTICE_SIZE = 4;
const LATTICE_ORIGIN = 60;
const LATTICE_SPACING = 90;
const LATTICE_MIN = 28;
const LATTICE_MAX = 352;

const createInitialAtoms = () => {
  const newAtoms = [];
  for (let y = 0; y < LATTICE_SIZE; y++) {
    for (let x = 0; x < LATTICE_SIZE; x++) {
      newAtoms.push({
        id: y * LATTICE_SIZE + x,
        gridX: x,
        gridY: y,
        type: 'Si',
        valence: 4,
        label: 'Si'
      });
    }
  }
  return newAtoms;
};

const getAtomPosition = (atom) => ({
  x: LATTICE_ORIGIN + atom.gridX * LATTICE_SPACING,
  y: LATTICE_ORIGIN + atom.gridY * LATTICE_SPACING
});

const getAtomById = (atoms, atomId) => atoms.find((atom) => atom.id === atomId);

const getHoleCandidates = (atom) => {
  const pos = getAtomPosition(atom);
  const candidates = [];

  if (atom.gridX < LATTICE_SIZE - 1) candidates.push({ x: pos.x + LATTICE_SPACING / 2, y: pos.y + 4 });
  if (atom.gridY < LATTICE_SIZE - 1) candidates.push({ x: pos.x + 4, y: pos.y + LATTICE_SPACING / 2 });
  if (atom.gridX > 0) candidates.push({ x: pos.x - LATTICE_SPACING / 2, y: pos.y - 4 });
  if (atom.gridY > 0) candidates.push({ x: pos.x - 4, y: pos.y - LATTICE_SPACING / 2 });

  return candidates;
};

const getHolePosition = (atom, occupiedPositions = []) => {
  const candidates = getHoleCandidates(atom);
  if (candidates.length === 0) return getAtomPosition(atom);

  return candidates.reduce((best, candidate) => {
    const nearestOccupied = occupiedPositions.length === 0
      ? Infinity
      : Math.min(...occupiedPositions.map((occupied) => Math.hypot(candidate.x - occupied.x, candidate.y - occupied.y)));
    return nearestOccupied > best.score ? { pos: candidate, score: nearestOccupied } : best;
  }, { pos: candidates[0], score: -Infinity }).pos;
};

const getElectronPosition = (atom) => {
  const pos = getAtomPosition(atom);
  const offsetX = atom.gridX === LATTICE_SIZE - 1 ? -26 : 26;
  const offsetY = atom.gridY === 0 ? 26 : -26;
  return {
    x: pos.x + offsetX,
    y: pos.y + offsetY
  };
};

const createCarrier = (atom, type, id, occupiedPositions = []) => {
  if (type === 'electron') {
    const pos = getElectronPosition(atom);
    return {
      id,
      type,
      x: pos.x,
      y: pos.y,
      vx: (Math.random() - 0.5) * 1.6,
      vy: (Math.random() - 0.5) * 1.6,
      originIdx: atom.id,
      parentIdx: atom.id
    };
  }

  return {
    id,
    type,
    ...getHolePosition(atom, occupiedPositions),
    originIdx: atom.id,
    parentIdx: atom.id
  };
};

const getNextCarrierId = (carriers) => (
  carriers.length > 0 ? Math.max(...carriers.map((carrier) => carrier.id)) + 1 : 0
);

export default function DopingSim() {
  const [atoms, setAtoms] = useState(createInitialAtoms);
  const [selectedAtom, setSelectedAtom] = useState(null);
  const [freeCarriers, setFreeCarriers] = useState([]);

  // Animation of free electrons
  useEffect(() => {
    let frameId;
    const moveCarriers = () => {
      setFreeCarriers(prev => {
        if (prev.every(c => c.type !== 'electron')) return prev;
        return prev.map(c => {
          if (c.type === 'hole') return c; // holes don't move automatically
          let nvx = c.vx;
          let nvy = c.vy;
          let nx = c.x + nvx;
          let ny = c.y + nvy;

          if (nx < LATTICE_MIN || nx > LATTICE_MAX) {
            nvx *= -1;
            nx = Math.max(LATTICE_MIN, Math.min(LATTICE_MAX, nx));
          }
          if (ny < LATTICE_MIN || ny > LATTICE_MAX) {
            nvy *= -1;
            ny = Math.max(LATTICE_MIN, Math.min(LATTICE_MAX, ny));
          }

          return { ...c, x: nx, y: ny, vx: nvx, vy: nvy };
        });
      });
      frameId = requestAnimationFrame(moveCarriers);
    };

    frameId = requestAnimationFrame(moveCarriers);
    return () => cancelAnimationFrame(frameId);
  }, []); // Run animation loop continuously

  const syncCarrierForAtom = (carriers, atom) => {
    const withoutOldCarrier = carriers.filter((carrier) => carrier.originIdx !== atom.id);

    if (atom.type === 'P') {
      return [...withoutOldCarrier, createCarrier(atom, 'electron', getNextCarrierId(withoutOldCarrier))];
    }

    if (atom.type === 'B') {
      const occupiedHoles = withoutOldCarrier.filter((carrier) => carrier.type === 'hole');
      return [...withoutOldCarrier, createCarrier(atom, 'hole', getNextCarrierId(withoutOldCarrier), occupiedHoles)];
    }

    return withoutOldCarrier;
  };

  const handleAtomClick = (atom) => {
    // Cycle type
    let newType, newLabel, newValence;
    if (atom.type === 'Si') { newType = 'P'; newLabel = 'P'; newValence = 5; }
    else if (atom.type === 'P') { newType = 'B'; newLabel = 'B'; newValence = 3; }
    else { newType = 'Si'; newLabel = 'Si'; newValence = 4; }

    const newAtom = { ...atom, type: newType, label: newLabel, valence: newValence };

    setAtoms(prev => prev.map(a => a.id === atom.id ? newAtom : a));
    setSelectedAtom(newAtom);
    setFreeCarriers(prev => syncCarrierForAtom(prev, newAtom));
  };

  const handleAtomKeyDown = (atom, event) => {
    if (!['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    handleAtomClick(atom);
  };

  const handleHoleInteraction = (carrierId, event) => {
    event.stopPropagation();

    setFreeCarriers(prev => prev.map(carrier => {
      if (carrier.id !== carrierId || carrier.type !== 'hole') return carrier;

      const currentAtom = getAtomById(atoms, carrier.parentIdx);
      if (!currentAtom) return carrier;

      const neighbors = atoms.filter((candidate) => {
        const dx = Math.abs(candidate.gridX - currentAtom.gridX);
        const dy = Math.abs(candidate.gridY - currentAtom.gridY);
        return (dx === 1 && dy === 0) || (dx === 0 && dy === 1);
      });

      if (neighbors.length === 0) return carrier;

      const targetAtom = neighbors[Math.floor(Math.random() * neighbors.length)];
      const occupiedHoles = prev.filter((other) => other.id !== carrierId && other.type === 'hole');
      return {
        ...carrier,
        ...getHolePosition(targetAtom, occupiedHoles),
        parentIdx: targetAtom.id
      };
    }));
  };

  return (
    <div className="doping-container glass-panel">
      <div className="sim-header">
        <h2 className="sim-title">실리콘 격자 수동 도핑 시뮬레이터</h2>
        <p className="sim-subtitle">격자 내부의 <b>실리콘(Si) 원자를 선택하여 인(P) 또는 붕소(B)로 변경</b>합니다. 국소적인 N형/P형 영역을 구성할 수 있습니다.</p>
      </div>

      <div className="doping-layout">
        <div className="lattice-container">
          <svg className="lattice-svg" viewBox="0 0 380 380" role="group" aria-label="실리콘 격자 도핑 시뮬레이터">
            {/* Draw Covalent Bonds */}
            {atoms.map((atom) => {
              const startX = 60 + atom.gridX * 90;
              const startY = 60 + atom.gridY * 90;
              return (
                <g key={`bonds-${atom.id}`}>
                  {atom.gridX < LATTICE_SIZE - 1 && (
                    <>
                      <line x1={startX} y1={startY - 4} x2={startX + 90} y2={startY - 4} className="bond-line" />
                      <line x1={startX} y1={startY + 4} x2={startX + 90} y2={startY + 4} className="bond-line" />
                      <circle cx={startX + 40} cy={startY - 4} r="3" className="bond-electron" />
                      <circle cx={startX + 50} cy={startY + 4} r="3" className="bond-electron" />
                    </>
                  )}
                  {atom.gridY < LATTICE_SIZE - 1 && (
                    <>
                      <line x1={startX - 4} y1={startY} x2={startX - 4} y2={startY + 90} className="bond-line" />
                      <line x1={startX + 4} y1={startY} x2={startX + 4} y2={startY + 90} className="bond-line" />
                      <circle cx={startX - 4} cy={startY + 40} r="3" className="bond-electron" />
                      <circle cx={startX + 4} cy={startY + 50} r="3" className="bond-electron" />
                    </>
                  )}
                </g>
              );
            })}

            {/* Draw Atoms */}
            {atoms.map((atom) => {
              const cx = 60 + atom.gridX * 90;
              const cy = 60 + atom.gridY * 90;
              const isSelected = selectedAtom?.id === atom.id;
              
              let atomClass = 'atom-si';
              if (atom.type === 'P') atomClass = 'atom-p';
              if (atom.type === 'B') atomClass = 'atom-b';

              return (
                <g
                  key={`atom-${atom.id}`}
                  className="atom-group"
                  role="button"
                  tabIndex="0"
                  aria-label={`${atom.gridY + 1}행 ${atom.gridX + 1}열 ${atom.label} 원자. 활성화하면 다음 도핑 상태로 변경`}
                  onClick={() => handleAtomClick(atom)}
                  onKeyDown={(event) => handleAtomKeyDown(atom, event)}
                >
                  <circle cx={cx} cy={cy} r="20" className={`atom-node ${atomClass} ${isSelected ? 'atom-selected' : ''}`} />
                  <text x={cx} y={cy + 4} className="atom-label">{atom.label}</text>
                </g>
              );
            })}

            {/* Draw Free Carrier Overlays */}
            {freeCarriers.map((carrier) => (
              <g key={`carrier-${carrier.id}`}>
                {carrier.type === 'electron' ? (
                  <g className="electron-group" transform={`translate(${carrier.x} ${carrier.y})`}>
                    <circle r="13" className="carrier-halo electron-halo" />
                    <circle r="8" className="free-electron" />
                    <text y="3" className="carrier-text">e-</text>
                  </g>
                ) : (
                  <g
                    className="hole-group"
                    transform={`translate(${carrier.x} ${carrier.y})`}
                    onClick={(event) => handleHoleInteraction(carrier.id, event)}
                  >
                    <circle r="12" className="carrier-hit-area" />
                    <circle r="11" className="carrier-halo hole-halo" />
                    <circle r="8" className="carrier-hole" />
                    <circle r="4" className="carrier-hole-inner" />
                    <text y="3" className="hole-text">h+</text>
                  </g>
                )}
              </g>
            ))}
          </svg>
          <div className="hint-banner">
            <span>원자를 선택하면 <b>Si -&gt; P (전자 추가) -&gt; B (정공 추가) -&gt; Si</b> 순서로 전환됩니다.</span>
          </div>
        </div>

        <div className="doping-controls">
          <div className="doping-teaching-panel glass-panel">
            {selectedAtom ? (
              <div className="atom-details animate-fade">
                <h3 className="detail-title">선택된 원자: {selectedAtom.type === 'Si' ? '실리콘 (Si)' : selectedAtom.type === 'P' ? '인 (P)' : '붕소 (B)'}</h3>
                <p className="detail-desc">
                  {selectedAtom.type === 'Si' && '4개의 최외각(가전자) 전자를 가집니다. 인접한 4개의 실리콘 원자와 결합하여 완벽한 공유결합 결정을 구성합니다.'}
                  {selectedAtom.type === 'P' && '5개의 최외각 전자를 가집니다. 4개는 공유결합에 참여하고, 나머지 1개의 전자는 매우 자유롭게 에너지를 얻어 전도대로 올라가 전류를 만듭니다.'}
                  {selectedAtom.type === 'B' && '3개의 최외각 전자를 가집니다. 실리콘 원자와의 공유결합에서 전자 1개가 부족하여 빈자리(정공)를 형성하게 됩니다.'}
                </p>
                <div className="detail-metrics">
                  <span className="d-metric"><b>최외각 전자수:</b> {selectedAtom.valence}개</span>
                  <span className="d-metric"><b>소자역할:</b> {selectedAtom.type === 'Si' ? '기본 격자' : selectedAtom.type === 'P' ? '전자 제공 (도너)' : '전자 수용 (억셉터)'}</span>
                </div>
              </div>
            ) : (
              <div className="doping-summary">
                <h3 className="detail-title">커스텀 도핑 프로필</h3>
                <p className="detail-desc">
                  왼쪽 격자의 원자를 변경하여 P-N 접합이나 N-P-N 트랜지스터 형태의 도핑 구조를 구성할 수 있습니다.
                </p>
                <div className="detail-metrics mt-4">
                  <span className="d-metric color-amber">N형 (P원자) 수: {atoms.filter(a=>a.type==='P').length}</span>
                  <span className="d-metric color-magenta">P형 (B원자) 수: {atoms.filter(a=>a.type==='B').length}</span>
                </div>
              </div>
            )}
          </div>

          <div className="teaching-card glass-panel mt-4" style={{ '--teaching-accent': 'var(--color-primary)' }}>
            <h3 className="mat-name text-sm">불순물 도핑(Doping)</h3>
            <p className="mat-desc text-xs mt-2">
              <b>1. 왜 도핑을 할까요?</b><br/>
              순수한 실리콘(진성 반도체)은 전기가 거의 통하지 않습니다. 불순물을 미량(수백만 분의 1 비율) 섞어줌으로써 전도도를 수만 배 이상 인위적으로 조절할 수 있습니다.
            </p>
            <p className="mat-desc text-xs mt-2">
              <b>2. 다수 캐리어와 소수 캐리어</b><br/>
              N형 반도체에서는 전자가 '다수 캐리어', 정공이 '소수 캐리어'가 됩니다. P형에서는 그 반대입니다.
            </p>
            <p className="mat-desc text-xs mt-2">
              <b>3. 이온화(Ionization)</b><br/>
              전자를 내어준 인(P) 원자는 양이온(P+)이 되고, 전자를 받아 정공을 만든 붕소(B) 원자는 음이온(B-)이 됩니다. 이 이온들은 격자에 고정되어 움직이지 못하지만, 전기장을 형성하여 소자 동작에 관여합니다.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
