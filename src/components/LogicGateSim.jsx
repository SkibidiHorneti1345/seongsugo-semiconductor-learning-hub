import { useState } from 'react';
import './LogicGateSim.css';

export default function LogicGateSim() {
  const [gateType, setGateType] = useState('NOT');
  const [inputA, setInputA] = useState(0);
  const [inputB, setInputB] = useState(0);

  // Compute logic gate output
  let output = 0;
  if (gateType === 'NOT') {
    output = inputA === 0 ? 1 : 0;
  } else if (gateType === 'NAND') {
    output = (inputA === 1 && inputB === 1) ? 0 : 1;
  } else if (gateType === 'NOR') {
    output = (inputA === 0 && inputB === 0) ? 1 : 0;
  }

  // Helper to determine transistor states
  const getTransistorStates = () => {
    if (gateType === 'NOT') {
      return {
        pmosA: inputA === 0 ? 'ON' : 'OFF',
        nmosA: inputA === 1 ? 'ON' : 'OFF',
        pmosB: 'N/A', nmosB: 'N/A'
      };
    } else if (gateType === 'NAND') {
      return {
        pmosA: inputA === 0 ? 'ON' : 'OFF',
        pmosB: inputB === 0 ? 'ON' : 'OFF',
        nmosA: inputA === 1 ? 'ON' : 'OFF',
        nmosB: inputB === 1 ? 'ON' : 'OFF'
      };
    } else if (gateType === 'NOR') {
      return {
        pmosA: inputA === 0 ? 'ON' : 'OFF',
        pmosB: inputB === 0 ? 'ON' : 'OFF',
        nmosA: inputA === 1 ? 'ON' : 'OFF',
        nmosB: inputB === 1 ? 'ON' : 'OFF'
      };
    }
  };

  const tStates = getTransistorStates();

  const toggleA = () => setInputA((current) => current === 0 ? 1 : 0);
  const toggleB = () => setInputB((current) => current === 0 ? 1 : 0);

  const selectTruthRow = (row) => {
    setInputA(row.a);
    if (gateType !== 'NOT') setInputB(row.b);
  };

  const handleTruthRowKeyDown = (event, row) => {
    if (!['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    selectTruthRow(row);
  };

  const renderCircuit = () => {
    if (gateType === 'NOT') {
      return (
        <svg className="circuit-svg" viewBox="0 0 300 300">
          {/* VDD */}
          <line x1="150" y1="30" x2="150" y2="60" className="wire" />
          <text x="140" y="20" className="lbl-vdd">VDD (1)</text>

          {/* PMOS */}
          <circle cx="150" cy="80" r="4" className={`t-gate ${inputA === 0 ? 'on' : 'off'}`} />
          <rect x="135" y="70" width="30" height="20" className={`t-body pmos ${tStates.pmosA === 'ON' ? 'active' : ''}`} />
          <text x="175" y="85" className="t-lbl">PMOS (A)</text>
          
          <g className="interactive-input" onClick={toggleA}>
            <rect x="70" y="70" width="65" height="20" fill="transparent" />
            <line x1="100" y1="80" x2="135" y2="80" className={`wire ${inputA === 1 ? 'high' : 'low'}`} />
            <text x="80" y="85" className={`lbl-in ${inputA === 1 ? 'high' : 'low'}`}>A</text>
            <circle cx="100" cy="80" r="10" className="click-hint" />
          </g>

          {/* Connect PMOS to NMOS */}
          <line x1="150" y1="90" x2="150" y2="210" className={`wire ${output === 1 ? 'high' : 'low'}`} />

          {/* Output Node */}
          <circle cx="150" cy="150" r="4" className="node" />
          <line x1="150" y1="150" x2="220" y2="150" className={`wire ${output === 1 ? 'high' : 'low'}`} />
          <text x="230" y="155" className={`lbl-out ${output === 1 ? 'high' : 'low'}`}>OUT: {output}</text>

          {/* Flow Animation */}
          {output === 1 && tStates.pmosA === 'ON' && (
            <g className="electron-flow-animation">
              {/* Flow from VDD to OUT */}
              <circle cx="150" cy="40" r="2.5" className="e-flow path-y" style={{ animationDelay: '0s' }} />
              <circle cx="150" cy="40" r="2.5" className="e-flow path-y" style={{ animationDelay: '0.4s' }} />
              <circle cx="150" cy="40" r="2.5" className="e-flow path-y" style={{ animationDelay: '0.8s' }} />
            </g>
          )}

          {/* NMOS */}
          <rect x="135" y="210" width="30" height="20" className={`t-body nmos ${tStates.nmosA === 'ON' ? 'active' : ''}`} />
          <text x="175" y="225" className="t-lbl">NMOS (A)</text>
          
          <g className="interactive-input" onClick={toggleA}>
            <rect x="70" y="210" width="65" height="20" fill="transparent" />
            <line x1="100" y1="220" x2="135" y2="220" className={`wire ${inputA === 1 ? 'high' : 'low'}`} />
            <text x="80" y="225" className={`lbl-in ${inputA === 1 ? 'high' : 'low'}`}>A</text>
            <circle cx="100" cy="220" r="10" className="click-hint" />
          </g>

          {/* GND */}
          <line x1="150" y1="230" x2="150" y2="260" className={`wire ${output === 0 ? 'low' : ''}`} />
          <path d="M 130 260 L 170 260 M 140 265 L 160 265 M 145 270 L 155 270" stroke="var(--text-secondary)" strokeWidth="2" fill="none" />
          <text x="175" y="275" className="lbl-gnd">GND (0)</text>

          {/* Flow Animation to GND */}
          {output === 0 && tStates.nmosA === 'ON' && (
            <g className="electron-flow-animation">
              {/* Flow from OUT to GND */}
              <circle cx="150" cy="150" r="2.5" className="e-flow path-y" style={{ animationDelay: '0s' }} />
              <circle cx="150" cy="150" r="2.5" className="e-flow path-y" style={{ animationDelay: '0.4s' }} />
              <circle cx="150" cy="150" r="2.5" className="e-flow path-y" style={{ animationDelay: '0.8s' }} />
            </g>
          )}

        </svg>
      );
    } else if (gateType === 'NAND') {
      return (
        <svg className="circuit-svg" viewBox="0 0 300 300">
          {/* VDD */}
          <line x1="150" y1="20" x2="150" y2="40" className="wire" />
          <line x1="110" y1="40" x2="190" y2="40" className="wire" />
          <text x="140" y="15" className="lbl-vdd">VDD (1)</text>

          {/* PMOS A & B Parallel */}
          <line x1="110" y1="40" x2="110" y2="60" className="wire" />
          <line x1="190" y1="40" x2="190" y2="60" className="wire" />

          <circle cx="110" cy="70" r="4" className={`t-gate ${inputA === 0 ? 'on' : 'off'}`} />
          <rect x="95" y="60" width="30" height="20" className={`t-body pmos ${tStates.pmosA === 'ON' ? 'active' : ''}`} />
          
          <g className="interactive-input" onClick={toggleA}>
            <rect x="30" y="60" width="65" height="20" fill="transparent" />
            <line x1="60" y1="70" x2="95" y2="70" className={`wire ${inputA === 1 ? 'high' : 'low'}`} />
            <text x="40" y="75" className={`lbl-in ${inputA === 1 ? 'high' : 'low'}`}>A</text>
            <circle cx="60" cy="70" r="10" className="click-hint" />
          </g>
          <text x="130" y="75" className="t-lbl">PMOS A</text>

          <circle cx="190" cy="70" r="4" className={`t-gate ${inputB === 0 ? 'on' : 'off'}`} />
          <rect x="175" y="60" width="30" height="20" className={`t-body pmos ${tStates.pmosB === 'ON' ? 'active' : ''}`} />
          
          <g className="interactive-input" onClick={toggleB}>
            <rect x="210" y="60" width="65" height="20" fill="transparent" />
            <line x1="240" y1="70" x2="205" y2="70" className={`wire ${inputB === 1 ? 'high' : 'low'}`} />
            <text x="250" y="75" className={`lbl-in ${inputB === 1 ? 'high' : 'low'}`}>B</text>
            <circle cx="240" cy="70" r="10" className="click-hint" />
          </g>
          <text x="125" y="90" className="t-lbl">PMOS B</text>

          <line x1="110" y1="80" x2="110" y2="110" className={`wire ${tStates.pmosA === 'ON' ? 'high' : 'low'}`} />
          <line x1="190" y1="80" x2="190" y2="110" className={`wire ${tStates.pmosB === 'ON' ? 'high' : 'low'}`} />
          <line x1="110" y1="110" x2="190" y2="110" className={`wire ${output === 1 ? 'high' : 'low'}`} />
          <line x1="150" y1="110" x2="150" y2="130" className={`wire ${output === 1 ? 'high' : 'low'}`} />

          {/* Output Node */}
          <circle cx="150" cy="130" r="4" className="node" />
          <line x1="150" y1="130" x2="220" y2="130" className={`wire ${output === 1 ? 'high' : 'low'}`} />
          <text x="230" y="135" className={`lbl-out ${output === 1 ? 'high' : 'low'}`}>OUT: {output}</text>

          {/* Flow Animation (VDD -> OUT) */}
          {output === 1 && (
            <g className="electron-flow-animation">
              {tStates.pmosA === 'ON' && <circle cx="110" cy="40" r="2.5" className="e-flow path-y" style={{ animationDelay: '0s' }} />}
              {tStates.pmosB === 'ON' && <circle cx="190" cy="40" r="2.5" className="e-flow path-y" style={{ animationDelay: '0.4s' }} />}
            </g>
          )}

          {/* NMOS A & B Series */}
          <line x1="150" y1="130" x2="150" y2="160" className={`wire ${output === 0 || tStates.nmosA === 'ON' ? 'low' : ''}`} />
          
          <rect x="135" y="160" width="30" height="20" className={`t-body nmos ${tStates.nmosA === 'ON' ? 'active' : ''}`} />
          <text x="175" y="175" className="t-lbl">NMOS A</text>
          
          <g className="interactive-input" onClick={toggleA}>
            <rect x="70" y="160" width="65" height="20" fill="transparent" />
            <line x1="100" y1="170" x2="135" y2="170" className={`wire ${inputA === 1 ? 'high' : 'low'}`} />
            <text x="80" y="175" className={`lbl-in ${inputA === 1 ? 'high' : 'low'}`}>A</text>
            <circle cx="100" cy="170" r="10" className="click-hint" />
          </g>

          <line x1="150" y1="180" x2="150" y2="210" className={`wire ${tStates.nmosA === 'ON' && tStates.nmosB === 'ON' ? 'low' : ''}`} />

          <rect x="135" y="210" width="30" height="20" className={`t-body nmos ${tStates.nmosB === 'ON' ? 'active' : ''}`} />
          <text x="175" y="225" className="t-lbl">NMOS B</text>
          
          <g className="interactive-input" onClick={toggleB}>
            <rect x="70" y="210" width="65" height="20" fill="transparent" />
            <line x1="100" y1="220" x2="135" y2="220" className={`wire ${inputB === 1 ? 'high' : 'low'}`} />
            <text x="80" y="225" className={`lbl-in ${inputB === 1 ? 'high' : 'low'}`}>B</text>
            <circle cx="100" cy="220" r="10" className="click-hint" />
          </g>

          <line x1="150" y1="230" x2="150" y2="260" className="wire" />

          {/* Flow Animation (OUT -> GND) */}
          {output === 0 && (
            <g className="electron-flow-animation">
              <circle cx="150" cy="140" r="2.5" className="e-flow path-y" style={{ animationDelay: '0s' }} />
              <circle cx="150" cy="140" r="2.5" className="e-flow path-y" style={{ animationDelay: '0.4s' }} />
            </g>
          )}

          {/* GND */}
          <path d="M 130 260 L 170 260 M 140 265 L 160 265 M 145 270 L 155 270" stroke="var(--text-secondary)" strokeWidth="2" fill="none" />
          <text x="175" y="275" className="lbl-gnd">GND (0)</text>
        </svg>
      );
    } else {
      return (
        <svg className="circuit-svg" viewBox="0 0 300 300">
          {/* VDD */}
          <line x1="150" y1="20" x2="150" y2="40" className="wire" />
          <text x="140" y="15" className="lbl-vdd">VDD (1)</text>

          {/* PMOS A & B Series */}
          <circle cx="150" cy="50" r="4" className={`t-gate ${inputA === 0 ? 'on' : 'off'}`} />
          <rect x="135" y="40" width="30" height="20" className={`t-body pmos ${tStates.pmosA === 'ON' ? 'active' : ''}`} />
          <text x="175" y="55" className="t-lbl">PMOS A</text>

          <g className="interactive-input" onClick={toggleA}>
            <rect x="70" y="40" width="65" height="20" fill="transparent" />
            <line x1="100" y1="50" x2="135" y2="50" className={`wire ${inputA === 1 ? 'high' : 'low'}`} />
            <text x="80" y="55" className={`lbl-in ${inputA === 1 ? 'high' : 'low'}`}>A</text>
            <circle cx="100" cy="50" r="10" className="click-hint" />
          </g>

          <line x1="150" y1="60" x2="150" y2="90" className={`wire ${tStates.pmosA === 'ON' ? 'high' : 'low'}`} />

          <circle cx="150" cy="100" r="4" className={`t-gate ${inputB === 0 ? 'on' : 'off'}`} />
          <rect x="135" y="90" width="30" height="20" className={`t-body pmos ${tStates.pmosB === 'ON' ? 'active' : ''}`} />
          <text x="175" y="105" className="t-lbl">PMOS B</text>

          <g className="interactive-input" onClick={toggleB}>
            <rect x="70" y="90" width="65" height="20" fill="transparent" />
            <line x1="100" y1="100" x2="135" y2="100" className={`wire ${inputB === 1 ? 'high' : 'low'}`} />
            <text x="80" y="105" className={`lbl-in ${inputB === 1 ? 'high' : 'low'}`}>B</text>
            <circle cx="100" cy="100" r="10" className="click-hint" />
          </g>

          <line x1="150" y1="110" x2="150" y2="140" className={`wire ${output === 1 ? 'high' : 'low'}`} />

          {/* Output Node */}
          <circle cx="150" cy="140" r="4" className="node" />
          <line x1="150" y1="140" x2="220" y2="140" className={`wire ${output === 1 ? 'high' : 'low'}`} />
          <text x="230" y="145" className={`lbl-out ${output === 1 ? 'high' : 'low'}`}>OUT: {output}</text>

          {/* Flow Animation (VDD -> OUT) */}
          {output === 1 && (
            <g className="electron-flow-animation">
              <circle cx="150" cy="30" r="2.5" className="e-flow path-y" style={{ animationDelay: '0s' }} />
              <circle cx="150" cy="30" r="2.5" className="e-flow path-y" style={{ animationDelay: '0.4s' }} />
            </g>
          )}

          {/* NMOS A & B Parallel */}
          <line x1="110" y1="140" x2="190" y2="140" className={`wire ${output === 0 ? 'low' : ''}`} />
          <line x1="110" y1="140" x2="110" y2="170" className={`wire ${tStates.nmosA === 'ON' ? 'low' : ''}`} />
          <line x1="190" y1="140" x2="190" y2="170" className={`wire ${tStates.nmosB === 'ON' ? 'low' : ''}`} />

          <rect x="95" y="170" width="30" height="20" className={`t-body nmos ${tStates.nmosA === 'ON' ? 'active' : ''}`} />
          <text x="130" y="185" className="t-lbl">NMOS A</text>

          <g className="interactive-input" onClick={toggleA}>
            <rect x="30" y="170" width="65" height="20" fill="transparent" />
            <line x1="60" y1="180" x2="95" y2="180" className={`wire ${inputA === 1 ? 'high' : 'low'}`} />
            <text x="40" y="185" className={`lbl-in ${inputA === 1 ? 'high' : 'low'}`}>A</text>
            <circle cx="60" cy="180" r="10" className="click-hint" />
          </g>

          <rect x="175" y="170" width="30" height="20" className={`t-body nmos ${tStates.nmosB === 'ON' ? 'active' : ''}`} />
          <text x="125" y="200" className="t-lbl">NMOS B</text>

          <g className="interactive-input" onClick={toggleB}>
            <rect x="210" y="170" width="65" height="20" fill="transparent" />
            <line x1="240" y1="180" x2="205" y2="180" className={`wire ${inputB === 1 ? 'high' : 'low'}`} />
            <text x="250" y="185" className={`lbl-in ${inputB === 1 ? 'high' : 'low'}`}>B</text>
            <circle cx="240" cy="180" r="10" className="click-hint" />
          </g>

          <line x1="110" y1="190" x2="110" y2="220" className="wire" />
          <line x1="190" y1="190" x2="190" y2="220" className="wire" />
          <line x1="110" y1="220" x2="190" y2="220" className="wire" />
          <line x1="150" y1="220" x2="150" y2="240" className="wire" />

          {/* Flow Animation (OUT -> GND) */}
          {output === 0 && (
            <g className="electron-flow-animation">
              {tStates.nmosA === 'ON' && <circle cx="110" cy="150" r="2.5" className="e-flow path-y" style={{ animationDelay: '0s' }} />}
              {tStates.nmosB === 'ON' && <circle cx="190" cy="150" r="2.5" className="e-flow path-y" style={{ animationDelay: '0.4s' }} />}
            </g>
          )}

          {/* GND */}
          <path d="M 130 240 L 170 240 M 140 245 L 160 245 M 145 250 L 155 250" stroke="var(--text-secondary)" strokeWidth="2" fill="none" />
          <text x="175" y="255" className="lbl-gnd">GND (0)</text>
        </svg>
      );
    }
  };

  const truthTableData = gateType === 'NOT' 
    ? [ { a: 0, out: 1 }, { a: 1, out: 0 } ]
    : gateType === 'NAND'
      ? [ { a: 0, b: 0, out: 1 }, { a: 0, b: 1, out: 1 }, { a: 1, b: 0, out: 1 }, { a: 1, b: 1, out: 0 } ]
      : [ { a: 0, b: 0, out: 1 }, { a: 0, b: 1, out: 0 }, { a: 1, b: 0, out: 0 }, { a: 1, b: 1, out: 0 } ];

  return (
    <div className="logic-container glass-panel">
      <div className="sim-header">
        <h2 className="sim-title">CMOS 논리 회로 시뮬레이터</h2>
        <p className="sim-subtitle">MOSFET을 스위치로 활용하여 기본 논리 연산(NOT, NAND, NOR)을 수행하는 CMOS 회로의 동작을 확인합니다. <b>회로도의 입력(A, B) 또는 진리표를 선택하여 상태를 변경할 수 있습니다.</b></p>
      </div>

      <div className="sim-layout">
        <div className="logic-visualizer">
          <div className="visualizer-card relative-card">
            <h3 className="card-lbl">{gateType} 게이트 회로도</h3>
            {renderCircuit()}
            <div className="interactive-hint">회로도 입력 선택</div>
          </div>
          
          <div className="truth-table-card glass-panel">
            <h3 className="card-lbl">진리표 (Truth Table)</h3>
            <table className="truth-table">
              <thead>
                <tr>
                  <th>입력 A</th>
                  {gateType !== 'NOT' && <th>입력 B</th>}
                  <th>출력 OUT</th>
                </tr>
              </thead>
              <tbody>
                {truthTableData.map((row, idx) => {
                  const isActive = gateType === 'NOT' 
                    ? (row.a === inputA)
                    : (row.a === inputA && row.b === inputB);
                  
                  return (
                    <tr 
                      key={idx} 
                      className={isActive ? 'active-row' : ''}
                      role="button"
                      tabIndex="0"
                      aria-label={`입력 ${row.a}${gateType !== 'NOT' ? `, ${row.b}` : ''}, 출력 ${row.out}`}
                      aria-current={isActive ? 'true' : undefined}
                      onClick={() => selectTruthRow(row)}
                      onKeyDown={(event) => handleTruthRowKeyDown(event, row)}
                    >
                      <td className={row.a === 1 ? 'high-text' : 'low-text'}>{row.a}</td>
                      {gateType !== 'NOT' && <td className={row.b === 1 ? 'high-text' : 'low-text'}>{row.b}</td>}
                      <td className={row.out === 1 ? 'out-high' : 'out-low'}>{row.out}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="logic-controls">
          <div className="control-group">
            <label className="control-label">게이트 유형 선택</label>
            <div className="material-grid">
              <button aria-pressed={gateType === 'NOT'} className={`btn-material ${gateType === 'NOT' ? 'active' : ''}`} onClick={() => { setGateType('NOT'); setInputA(0); }}>NOT (인버터)</button>
              <button aria-pressed={gateType === 'NAND'} className={`btn-material ${gateType === 'NAND' ? 'active' : ''}`} onClick={() => { setGateType('NAND'); setInputA(0); setInputB(0); }}>NAND</button>
              <button aria-pressed={gateType === 'NOR'} className={`btn-material ${gateType === 'NOR' ? 'active' : ''}`} onClick={() => { setGateType('NOR'); setInputA(0); setInputB(0); }}>NOR</button>
            </div>
          </div>

          <div className="control-group input-toggles">
            <label className="control-label">입력 신호 조절 (버튼)</label>
            <div className="toggle-row">
              <span className="toggle-lbl">입력 A</span>
              <button aria-label="입력 A 전환" aria-pressed={inputA === 1} className={`btn-toggle ${inputA === 1 ? 'high' : 'low'}`} onClick={toggleA}>
                {inputA === 1 ? 'HIGH (1)' : 'LOW (0)'}
              </button>
            </div>
            {gateType !== 'NOT' && (
              <div className="toggle-row">
                <span className="toggle-lbl">입력 B</span>
                <button aria-label="입력 B 전환" aria-pressed={inputB === 1} className={`btn-toggle ${inputB === 1 ? 'high' : 'low'}`} onClick={toggleB}>
                  {inputB === 1 ? 'HIGH (1)' : 'LOW (0)'}
                </button>
              </div>
            )}
          </div>

          <div className="logic-status-card glass-panel">
            <h3 className="status-title">출력 및 트랜지스터 상태</h3>
            <div className="junction-metrics-grid">
              <div className="j-metric output-metric">
                <span className="j-lbl">최종 출력 (OUT)</span>
                <span className={`j-val ${output === 1 ? 'color-cyan' : 'color-gray'}`} aria-live="polite">
                  {output === 1 ? 'HIGH (1)' : 'LOW (0)'}
                </span>
              </div>
              <div className="j-metric">
                <span className="j-lbl">PMOS (A) 상태</span>
                <span className={`j-val ${tStates.pmosA === 'ON' ? 'color-cyan' : 'color-gray'}`}>{tStates.pmosA}</span>
              </div>
              <div className="j-metric">
                <span className="j-lbl">NMOS (A) 상태</span>
                <span className={`j-val ${tStates.nmosA === 'ON' ? 'color-cyan' : 'color-gray'}`}>{tStates.nmosA}</span>
              </div>
              {gateType !== 'NOT' && (
                <>
                  <div className="j-metric">
                    <span className="j-lbl">PMOS (B) 상태</span>
                    <span className={`j-val ${tStates.pmosB === 'ON' ? 'color-cyan' : 'color-gray'}`}>{tStates.pmosB}</span>
                  </div>
                  <div className="j-metric">
                    <span className="j-lbl">NMOS (B) 상태</span>
                    <span className={`j-val ${tStates.nmosB === 'ON' ? 'color-cyan' : 'color-gray'}`}>{tStates.nmosB}</span>
                  </div>
                </>
              )}
            </div>
            
            <p className="status-desc mt-4">
              {gateType === 'NOT' && output === 1 && '입력 A가 LOW이므로 PMOS가 ON, NMOS가 OFF되어 출력 단자가 VDD에 연결됩니다 (HIGH 출력).'}
              {gateType === 'NOT' && output === 0 && '입력 A가 HIGH이므로 NMOS가 ON, PMOS가 OFF되어 출력 단자가 GND에 연결됩니다 (LOW 출력).'}
              
              {gateType === 'NAND' && output === 1 && '입력 중 하나라도 LOW이면, 직렬로 연결된 NMOS가 차단되고 병렬로 연결된 PMOS 중 하나 이상이 켜져서 출력이 VDD에 연결됩니다 (HIGH 출력).'}
              {gateType === 'NAND' && output === 0 && '모든 입력이 HIGH이므로 병렬 PMOS는 모두 차단되고, 직렬 NMOS가 모두 켜져서 출력이 GND에 연결됩니다 (LOW 출력).'}

              {gateType === 'NOR' && output === 1 && '모든 입력이 LOW이므로 병렬 NMOS는 모두 차단되고, 직렬 PMOS가 모두 켜져서 출력이 VDD에 연결됩니다 (HIGH 출력).'}
              {gateType === 'NOR' && output === 0 && '입력 중 하나라도 HIGH이면, 직렬로 연결된 PMOS가 차단되고 병렬로 연결된 NMOS 중 하나 이상이 켜져서 출력이 GND에 연결됩니다 (LOW 출력).'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
