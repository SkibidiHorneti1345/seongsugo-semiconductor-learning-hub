import { useState, useRef } from 'react';
import './PNJunctionSim.css';

export default function PNJunctionSim() {
  const [bias, setBias] = useState(0); // -3.0V (Reverse) to +1.0V (Forward)
  const [isDragging, setIsDragging] = useState(false);
  const svgRef = useRef(null);

  // Calculate parameters based on bias voltage
  /* eslint-disable no-useless-assignment */
  const vbi = 0.7; // Built-in potential
  const maxDepletionWidth = 140; // Max visual half-width at reverse bias
  const minDepletionWidth = 25;  // Min visual half-width at forward bias
  
  let depletionWidthFactor = 1.0;
  if (bias >= vbi) {
    depletionWidthFactor = 0.2;
  } else {
    depletionWidthFactor = Math.sqrt(1 - bias / vbi);
  }

  /* eslint-enable no-useless-assignment */

  const baseW = 60;
  const wPixels = Math.max(minDepletionWidth, Math.min(maxDepletionWidth, baseW * depletionWidthFactor));

  // Determine current conduction state
  let currentFlow = 0; // 0: none, 1: leakage, 2: small, 3: high forward
  if (bias > 0.3) {
    currentFlow = bias > 0.65 ? 3 : 2;
  } else if (bias < -0.1) {
    currentFlow = 1;
  }

  const bandFermiMinY = 28;
  const bandFermiMaxY = 142;
  const bandEquilibriumY = 95;
  const efnY = bias < 0
    ? bandEquilibriumY + (bias / 3.0) * (bandEquilibriumY - bandFermiMinY)
    : bandEquilibriumY + bias * (bandFermiMaxY - bandEquilibriumY);
  const rightBandOffset = Math.max(-10, Math.min(38, (vbi - bias) * 11));
  const fieldStrokeWidth = Math.min(5, Math.max(1.5, 2.5 + (vbi - bias) * 0.7));

  const setClampedBias = (value) => {
    setBias(Math.max(-3, Math.min(1, Number(value))));
  };

  // Pointer event handlers for dragging the energy band
  const handlePointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    updateBiasFromPointer(e);
  };

  const updateBiasFromPointer = (e) => {
    const svg = svgRef.current;
    if (!svg) return;

    const rect = svg.getBoundingClientRect();
    // Map pointer movement into the bounded band-diagram control rail.
    const scaleY = 170 / rect.height;
    const y = Math.max(bandFermiMinY, Math.min(bandFermiMaxY, (e.clientY - rect.top) * scaleY));

    let newBias = y <= bandEquilibriumY
      ? ((y - bandEquilibriumY) / (bandEquilibriumY - bandFermiMinY)) * 3.0
      : (y - bandEquilibriumY) / (bandFermiMaxY - bandEquilibriumY);
    
    // Clamp bias
    newBias = Math.max(-3.0, Math.min(1.0, newBias));
    setBias(newBias);
  };

  const handlePointerMove = (e) => {
    if (!isDragging) return;
    updateBiasFromPointer(e);
  };

  const handlePointerUp = (e) => {
    setIsDragging(false);
    if (e.target.hasPointerCapture?.(e.pointerId)) {
      e.target.releasePointerCapture(e.pointerId);
    }
  };

  const handleBandKeyDown = (e) => {
    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    const delta = ['ArrowUp', 'ArrowLeft'].includes(e.key) ? -0.05 : 0.05;
    setBias((current) => Math.max(-3, Math.min(1, Number((current + delta).toFixed(2)))));
  };

  return (
    <div className="pn-container glass-panel">
      <div className="sim-header">
        <h2 className="sim-title">P-N 접합 시뮬레이터</h2>
        <p className="sim-subtitle">에너지 밴드 다이어그램의 <b>N측 페르미 준위(우측 붉은선)를 위아래로 조절</b>하여 바이어스 전압을 인가합니다.</p>
      </div>

      <div className="sim-layout">
        <div className="junction-visualizer">
          {/* SVG representation of physical P-N junction */}
          <div className="visualizer-card">
            <h3 className="card-lbl">접합부 전하 운반자 및 이온 분포</h3>
            <svg className="junction-svg" viewBox="0 0 500 220">
              <defs>
                <marker id="pn-efield-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="strokeWidth">
                  <path d="M 0 0 L 8 4 L 0 8 Z" fill="#ff9f43" />
                </marker>
              </defs>
              {/* P-region background */}
              <rect x="0" y="20" width="250" height="140" className="p-bg" />
              {/* N-region background */}
              <rect x="250" y="20" width="250" height="140" className="n-bg" />

              {/* Junction Boundary */}
              <line x1="250" y1="20" x2="250" y2="160" className="junction-midline" />

              {/* Depletion Region Overlay */}
              <rect 
                x={250 - wPixels} 
                y="20" 
                width={wPixels * 2} 
                height="140" 
                className="depletion-region-overlay" 
              />

              {/* Fixed Ions inside depletion region */}
              {/* Left: Negative acceptor ions (B-) */}
              {wPixels > 30 && (
                <g>
                  <circle cx={250 - wPixels/2} cy="50" r="10" className="ion ion-negative" />
                  <text x={250 - wPixels/2} y="54" className="ion-text">-</text>
                  <circle cx={250 - wPixels/2} cy="100" r="10" className="ion ion-negative" />
                  <text x={250 - wPixels/2} y="104" className="ion-text">-</text>
                  <circle cx={250 - wPixels/2} cy="130" r="10" className="ion ion-negative" />
                  <text x={250 - wPixels/2} y="134" className="ion-text">-</text>
                </g>
              )}

              {/* Right: Positive donor ions (P+) */}
              {wPixels > 30 && (
                <g>
                  <circle cx={250 + wPixels/2} cy="50" r="10" className="ion ion-positive" />
                  <text x={250 + wPixels/2} y="54" className="ion-text">+</text>
                  <circle cx={250 + wPixels/2} cy="100" r="10" className="ion ion-positive" />
                  <text x={250 + wPixels/2} y="104" className="ion-text">+</text>
                  <circle cx={250 + wPixels/2} cy="130" r="10" className="ion ion-positive" />
                  <text x={250 + wPixels/2} y="134" className="ion-text">+</text>
                </g>
              )}

              {/* Free Holes (P-side, outside depletion) */}
              <g className={`carrier-flow-${currentFlow}`}>
                <circle cx={Math.min(230 - wPixels, 40)} cy="60" r="7" className="c-hole" />
                <circle cx={Math.min(230 - wPixels, 120)} cy="120" r="7" className="c-hole" />
                <circle cx={Math.min(230 - wPixels, 180)} cy="80" r="7" className="c-hole" />
                <circle cx={Math.min(230 - wPixels, 100)} cy="40" r="7" className="c-hole" />
              </g>

              {/* Free Electrons (N-side, outside depletion) */}
              <g className={`carrier-flow-${currentFlow}`}>
                <circle cx={Math.max(270 + wPixels, 460)} cy="60" r="6" className="c-elec" />
                <circle cx={Math.max(270 + wPixels, 380)} cy="120" r="6" className="c-elec" />
                <circle cx={Math.max(270 + wPixels, 320)} cy="80" r="6" className="c-elec" />
                <circle cx={Math.max(270 + wPixels, 400)} cy="40" r="6" className="c-elec" />
              </g>

              {/* Current Carrier Flow animations */}
              {currentFlow >= 2 && (
                <g className="carrier-transit-animation">
                  <circle cx="280" cy="70" r="6" className="c-elec moving-left-fast" />
                  <circle cx="200" cy="50" r="6" className="c-elec moving-left-fast" />
                  <circle cx="220" cy="110" r="7" className="c-hole moving-right-fast" />
                  <circle cx="300" cy="90" r="7" className="c-hole moving-right-fast" />
                </g>
              )}

              {/* Electric Field Indicator */}
              {bias < vbi && (
                <g className="efield-indicator">
                  <line 
                    x1={250 + wPixels - 10} 
                    y1="150" 
                    x2={250 - wPixels + 10} 
                    y2="150" 
                    className="efield-arrow" 
                    markerEnd="url(#pn-efield-arrow)"
                    style={{ strokeWidth: fieldStrokeWidth }}
                  />
                  <text x="250" y="145" className="efield-lbl">자체 전기장(E-Field)</text>
                </g>
              )}

              {/* Region Labels */}
              <text x="50" y="38" className="region-lbl">P형 영역</text>
              <text x="410" y="38" className="region-lbl">N형 영역</text>

              {/* Depletion Region Label */}
              <text x="250" y="195" className="depletion-lbl">
                공핍 영역 폭: {(wPixels * 0.1).toFixed(2)} µm
              </text>
            </svg>
          </div>

          {/* SVG Energy Band diagram - INTERACTIVE */}
          <div className="visualizer-card mt-12 relative">
            <div className="band-card-header">
              <h3 className="card-lbl">에너지 밴드 휨(Band Bending) 분포</h3>
              <span className="band-drag-hint">N측 페르미 준위 조절</span>
            </div>
            <svg 
              className={`band-svg ${isDragging ? 'dragging' : ''}`} 
              viewBox="0 0 500 170"
              ref={svgRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              onKeyDown={handleBandKeyDown}
              role="slider"
              tabIndex="0"
              aria-label="N측 페르미 준위로 바이어스 조절"
              aria-valuemin="-3"
              aria-valuemax="1"
              aria-valuenow={bias.toFixed(2)}
              style={{ cursor: 'ns-resize', touchAction: 'none' }}
            >
              <defs>
                <clipPath id="band-diagram-clip">
                  <rect x="20" y="24" width="460" height="126" rx="4" />
                </clipPath>
              </defs>
              <g clipPath="url(#band-diagram-clip)">
                <path
                  d={`M 20,40 L 210,40 Q 250,${40 + rightBandOffset/2} 290,${40 + rightBandOffset} L 480,${40 + rightBandOffset}`}
                  fill="none"
                  stroke="var(--color-amber)"
                  strokeWidth="2.5"
                />

                <path
                  d={`M 20,110 L 210,110 Q 250,${110 + rightBandOffset/2} 290,${110 + rightBandOffset} L 480,${110 + rightBandOffset}`}
                  fill="none"
                  stroke="var(--color-cyan)"
                  strokeWidth="2.5"
                />

                <line x1="20" y1="95" x2="250" y2="95" className="fermi-line" />

                {/* Draggable Fermi Line */}
                <g className="draggable-band">
                  <line x1="250" y1={efnY} x2="480" y2={efnY} className="fermi-line line-red" style={{ strokeWidth: isDragging ? 4 : 2 }} />
                </g>
              </g>

              <text x="30" y="32" className="band-lbl-text color-amber">Ec (전도대)</text>
              <text x="30" y="125" className="band-lbl-text color-cyan">Ev (가전자대)</text>

              <g className="draggable-band">
                <rect x="250" y={efnY - 15} width="230" height="30" fill="transparent" />
                <text x="430" y={efnY - 5} className="fermi-label" style={{ fontWeight: isDragging ? 'bold' : 'normal', fill: '#ef4444' }}>
                  Efn 조절
                </text>
              </g>

              <text x="30" y="90" className="fermi-label">Efp (P측 페르미)</text>
            </svg>
          </div>
        </div>

        <div className="sim-controls">
          <div className="control-group">
            <div className="label-value-row">
              <label className="control-label">인가 전압 (바이어스)</label>
              <span className={`control-value ${bias > 0 ? 'color-amber' : bias < 0 ? 'color-magenta' : ''}`}>
                {bias > 0 ? '+' : ''}{bias.toFixed(2)} V
              </span>
            </div>
            <input 
              type="range" 
              aria-label="인가 전압"
              min="-3.0" 
              max="1.0" 
              step="0.05"
              value={bias}
              onInput={(e) => setClampedBias(e.currentTarget.value)}
              onChange={(e) => setClampedBias(e.currentTarget.value)}
            />
            <div className="slider-ticks pn-slider-ticks" aria-hidden="true">
              <span className="pn-tick pn-tick-start">-3.0 V 역바이어스</span>
              <span className="pn-tick pn-tick-mid">-1.0 V</span>
              <span className="pn-tick pn-tick-zero">0 V</span>
              <span className="pn-tick pn-tick-end">+1.0 V 순바이어스</span>
            </div>
          </div>

          <div className="bias-status-card glass-panel">
            <h3 className="status-title">
              {bias === 0 && '평형 상태 (외부 전압 없음)'}
              {bias < 0 && '역방향 바이어스 모드'}
              {bias > 0 && bias < vbi && '순방향 바이어스 (확산 차단 상태)'}
              {bias >= vbi && '순방향 바이어스 (도통 전도 상태)'}
            </h3>
            
            <p className="status-desc">
              {bias === 0 && '접합면에 자연적으로 약 0.7V의 내부 전위차가 형성됩니다. 접합부의 자유 전자와 정공이 서로 재결합하면서 공핍영역이 생기고 전위 장벽으로 인해 추가적인 확산이 차단됩니다.'}
              {bias < 0 && 'P측에 음의 전압을 가해 정공을 접합면 밖으로 당기고, N측도 전자를 당겨 공핍 영역이 넓어집니다. 에너지 장벽이 대폭 증가하여 전류 흐름이 차단됩니다(소량의 누설전류만 존재).'}
              {bias > 0 && bias < vbi && '바이어스 전압이 내부 장벽 전압을 점차 상쇄하여 공핍 영역 두께가 감소하고 장벽 높이가 낮아집니다. 아주 작은 확산 전류만 흐르기 시작합니다.'}
              {bias >= vbi && '순방향 전압이 내부 빌트인 전위(~0.7V)를 넘어섭니다. 에너지 장벽과 공핍층이 매우 작아지며, 다량의 전자와 정공이 접합면을 넘어 교차 전도됩니다.'}
            </p>

            <div className="junction-metrics-grid">
              <div className="j-metric">
                <span className="j-lbl">공핍 영역 폭</span>
                <span className="j-val">{(wPixels * 0.1).toFixed(3)} µm</span>
              </div>
              <div className="j-metric">
                <span className="j-lbl">전위 장벽 에너지</span>
                <span className="j-val">{(Math.max(0, vbi - bias)).toFixed(2)} eV</span>
              </div>
              <div className="j-metric">
                <span className="j-lbl">확산 전류 밀도</span>
                <span className="j-val">
                  {currentFlow === 3 && '원활한 순방향 도통'}
                  {currentFlow === 2 && '미세 순방향 전류'}
                  {currentFlow === 1 && '미세 역방향 누설'}
                  {currentFlow === 0 && '순전류 없음'}
                </span>
              </div>
            </div>
          </div>

          <div className="teaching-card glass-panel mt-4" style={{ '--teaching-accent': 'var(--color-magenta)' }}>
            <h3 className="mat-name text-sm">P-N 접합 다이오드의 원리</h3>
            <p className="mat-desc text-xs mt-2">
              <b>1. 공핍 영역(Depletion Region)</b><br/>
              P형과 N형이 만나면 접합면 근처의 전자와 정공이 결합하여 사라집니다. 전하를 띤 캐리어가 없는 이 영역이 바로 '공핍 영역'이며, 남은 이온들(+,-)이 내부 전기장을 만듭니다.
            </p>
            <p className="mat-desc text-xs mt-2">
              <b>2. 밴드 휨 (Band Bending)</b><br/>
              열평형 상태에서는 페르미 준위(Ef)가 일치해야 하므로, 에너지 밴드가 휘어집니다. 이 휘어진 경사가 바로 전자가 넘어가기 힘든 에너지 장벽(전위 장벽)입니다.
            </p>
            <p className="mat-desc text-xs mt-2">
              <b>3. 정류 작용 (Rectification)</b><br/>
              순바이어스(+)를 걸면 밴드의 단차가 낮아져 전류가 빠르게 증가합니다. 역바이어스(-)를 걸면 단차가 더욱 높아져 미세 누설전류 외의 전류가 거의 차단됩니다. 이 비대칭 전류 특성이 정류 동작의 기반입니다.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
