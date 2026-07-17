import { useState } from 'react';
import './MosfetSim.css';

export default function MosfetSim() {
  const [vgs, setVgs] = useState(0); // 0V to 4V
  const [vds, setVds] = useState(0); // 0V to 4V

  const vth = 1.0; // Threshold Voltage
  const maxModelCurrent = 30 * Math.pow(4 - vth, 2);

  const adjustVgs = (delta) => {
    setVgs((current) => Math.max(0, Math.min(4, Number((current + delta).toFixed(2)))));
  };

  const adjustVds = (delta) => {
    setVds((current) => Math.max(0, Math.min(4, Number((current + delta).toFixed(2)))));
  };

  const handleGateClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const isUpperHalf = e.clientY - rect.top < rect.height / 2;
    adjustVgs(isUpperHalf ? 0.2 : -0.2);
  };

  const handleDrainClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const isUpperHalf = e.clientY - rect.top < rect.height / 2;
    adjustVds(isUpperHalf ? 0.2 : -0.2);
  };

  const handleTerminalKeyDown = (adjustValue) => (e) => {
    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    adjustValue(['ArrowUp', 'ArrowRight'].includes(e.key) ? 0.2 : -0.2);
  };

  // Compute operational region
  /* eslint-disable no-useless-assignment */
  let mode = '차단 영역';
  let id = 0;

  if (vgs <= vth) {
    mode = '차단 영역 (Cutoff - 꺼짐)';
    id = 0;
  } else {
    const overdrive = vgs - vth;
    if (vds < overdrive) {
      mode = '선형 영역 (Linear / Triode)';
      id = 30 * (2 * overdrive * vds - vds * vds);
    } else {
      mode = '포화 영역 (Saturation - 포화)';
      id = 30 * (overdrive * overdrive);
    }
  }

  /* eslint-enable no-useless-assignment */

  // Visual parameters
  const isChannelFormed = vgs > vth;
  const depletionThickness = Math.min(24, vgs * 6);

  const overdrive = Math.max(0, vgs - vth);
  const thickSource = Math.min(16, overdrive * 5);
  const thickDrain = Math.max(0, Math.min(16, (overdrive - vds) * 5));

  const flowSpeed = id > 0 ? 0.5 + vds * 0.8 : 0;

  const getCurvePoints = () => {
    const points = [];
    const step = 0.1;
    const overdriveVal = Math.max(0, vgs - vth);
    
    for (let x = 0; x <= 4.1; x += step) {
      let yVal = 0;
      if (vgs > vth) {
        if (x < overdriveVal) {
          yVal = 30 * (2 * overdriveVal * x - x * x);
        } else {
          yVal = 30 * (overdriveVal * overdriveVal);
        }
      }
      const graphX = 30 + (x / 4) * 150;
      const graphY = 130 - (yVal / maxModelCurrent) * 100;
      points.push(`${graphX},${graphY}`);
    }
    return points.join(' ');
  };

  const currentDotX = 30 + (vds / 4) * 150;
  const currentDotY = 130 - (id / maxModelCurrent) * 100;

  return (
    <div className="mosfet-container glass-panel">
      <div className="sim-header">
        <h2 className="sim-title">MOSFET 트랜지스터 시뮬레이터</h2>
        <p className="sim-subtitle">게이트 전압(Vgs)과 드레인 전압(Vds)을 조절하여 반전층(채널) 형성을 확인합니다. <b>게이트와 드레인 단자를 선택해 전압을 단계적으로 조절할 수 있습니다.</b></p>
      </div>

      <div className="sim-layout">
        <div className="mosfet-visualizer">
          <div className="visualizer-card">
            <h3 className="card-lbl">NMOS 트랜지스터 수직 단면도</h3>
            <svg className="mosfet-svg" viewBox="0 0 500 240">
              {/* P-substrate (Body) Background */}
              <rect x="20" y="80" width="460" height="140" className="substrate-bg" />

              {/* Source (N+ Well) */}
              <rect x="20" y="80" width="80" height="60" className="well-n" />
              <text x="60" y="115" className="well-lbl">N+ 영역</text>

              {/* Drain (N+ Well) */}
              <rect x="400" y="80" width="80" height="60" className="well-n" />
              <text x="440" y="115" className="well-lbl">N+ 영역</text>

              {/* Metal Contacts with Interaction */}
              <rect x="40" y="40" width="40" height="40" className="contact-metal" />
              
              <g
                onClick={handleGateClick}
                onKeyDown={handleTerminalKeyDown(adjustVgs)}
                role="button"
                tabIndex="0"
                aria-label="게이트 전압 조절. 위쪽 또는 오른쪽 화살표로 증가, 아래쪽 또는 왼쪽 화살표로 감소"
                style={{ cursor: 'ns-resize' }}
              >
                <rect x="150" y="20" width="200" height="30" className="contact-metal interactive-terminal" />
                <text x="250" y="32" fontSize="10" fill="#222" textAnchor="middle" pointerEvents="none">▲ + 0.2V</text>
                <text x="250" y="46" fontSize="10" fill="#222" textAnchor="middle" pointerEvents="none">▼ - 0.2V</text>
              </g>

              <g
                onClick={handleDrainClick}
                onKeyDown={handleTerminalKeyDown(adjustVds)}
                role="button"
                tabIndex="0"
                aria-label="드레인 전압 조절. 위쪽 또는 오른쪽 화살표로 증가, 아래쪽 또는 왼쪽 화살표로 감소"
                style={{ cursor: 'ns-resize' }}
              >
                <rect x="420" y="30" width="40" height="50" className="contact-metal interactive-terminal" />
                <text x="440" y="45" fontSize="10" fill="#222" textAnchor="middle" pointerEvents="none">▲</text>
                <text x="440" y="70" fontSize="10" fill="#222" textAnchor="middle" pointerEvents="none">▼</text>
              </g>

              {/* Oxide Layer */}
              <rect x="150" y="50" width="200" height="30" className="oxide-glass" />
              <text x="250" y="70" className="oxide-lbl">게이트 산화막 (SiO2 절연체)</text>

              {/* Contacts Labels */}
              <text x="60" y="65" className="contact-lbl" pointerEvents="none">소스(S)</text>
              <text x="250" y="15" className="contact-lbl" pointerEvents="none">게이트(G) 전압 인가</text>
              <text x="440" y="25" className="contact-lbl" pointerEvents="none">드레인(D)</text>

              {/* Depletion Region under Gate */}
              {depletionThickness > 0 && (
                <rect 
                  x="100" 
                  y="80" 
                  width="300" 
                  height={depletionThickness} 
                  className="mosfet-depletion"
                />
              )}

              {/* Inversion Channel */}
              {isChannelFormed && (
                <path 
                  d={`M 100,80 
                     L 400,80 
                     L 400,${80 + thickDrain} 
                     L 100,${80 + thickSource} Z`}
                  className="inversion-channel"
                />
              )}

              {/* Dynamic Electron Carrier flow */}
              {id > 0 && (
                <g className="electron-flow-animation">
                  <circle cx="120" cy="84" r="3" className="e-flow" style={{ animationDuration: `${2/flowSpeed}s` }} />
                  <circle cx="200" cy="83" r="3" className="e-flow" style={{ animationDuration: `${1.8/flowSpeed}s`, animationDelay: '0.3s' }} />
                  <circle cx="280" cy="82" r="3" className="e-flow" style={{ animationDuration: `${1.5/flowSpeed}s`, animationDelay: '0.6s' }} />
                  <circle cx="360" cy="81" r="3" className="e-flow" style={{ animationDuration: `${1.2/flowSpeed}s`, animationDelay: '0.9s' }} />
                </g>
              )}

              {/* Body label */}
              <text x="250" y="190" className="substrate-lbl">P형 반도체 기판 (P-Substrate / Body)</text>
              
              {/* Channel / Pinch off labels */}
              {isChannelFormed && thickDrain === 0 && (
                <g>
                  <text x="310" y="115" className="pinch-off-lbl">핀치오프(Pinch-Off) 지점</text>
                  <line x1="380" y1="110" x2="385" y2="85" className="pinch-arrow" />
                </g>
              )}
            </svg>
          </div>
        </div>

        {/* Real-time I-V curve plotter */}
        <div className="mosfet-graphs">
          <div className="visualizer-card">
            <h3 className="card-lbl">드레인 전류 (Id) vs Vds 출력 특성 곡선</h3>
            <svg className="graph-svg" viewBox="0 0 200 150">
              <line x1="30" y1="10" x2="30" y2="130" className="axis-line" />
              <line x1="30" y1="130" x2="190" y2="130" className="axis-line" />
              
              <text x="15" y="20" className="axis-lbl-y">Id (전류)</text>
              <text x="170" y="142" className="axis-lbl-x">Vds (전압)</text>

              {vgs > vth && (
                <polyline 
                  fill="none" 
                  stroke="var(--color-primary)" 
                  strokeWidth="2" 
                  points={getCurvePoints()} 
                />
              )}

              {vgs > vth && (
                <circle 
                  cx={currentDotX} 
                  cy={currentDotY} 
                  r="5" 
                  className="graph-dot" 
                />
              )}
            </svg>
          </div>
        </div>

        <div className="sim-controls">
          <div className="control-group">
            <div className="label-value-row">
              <label className="control-label">게이트-소스 전압 (Vgs)</label>
              <span className="control-value">{vgs.toFixed(2)} V</span>
            </div>
            <input 
              type="range" 
              aria-label="게이트-소스 전압"
              min="0.0" 
              max="4.0" 
              step="0.05"
              value={vgs}
              onInput={(e) => setVgs(Number(e.currentTarget.value))}
              onChange={(e) => setVgs(Number(e.currentTarget.value))}
            />
            <div className="slider-ticks">
              <span>0V</span>
              <span>1V(Vth)</span>
              <span>2V</span>
              <span>3V</span>
              <span>4V</span>
            </div>
          </div>

          <div className="control-group">
            <div className="label-value-row">
              <label className="control-label">드레인-소스 전압 (Vds)</label>
              <span className="control-value color-cyan">{vds.toFixed(2)} V</span>
            </div>
            <input 
              type="range" 
              aria-label="드레인-소스 전압"
              min="0.0" 
              max="4.0" 
              step="0.05"
              value={vds}
              onInput={(e) => setVds(Number(e.currentTarget.value))}
              onChange={(e) => setVds(Number(e.currentTarget.value))}
            />
            <div className="slider-ticks">
              <span>0V</span>
              <span>2.0V</span>
              <span>4.0V</span>
            </div>
          </div>

          <div className="mosfet-status-card glass-panel">
            <h3 className="status-title">{mode}</h3>
            <p className="status-desc">
              {vgs <= vth && '게이트 전압이 문턱 전압(1.0V) 미만입니다. 기판 하단에 전자가 모이지 않아 전류 통로(채널)가 생성되지 않으며, 드레인에 전압을 가해도 전류가 흐르지 않습니다.'}
              {vgs > vth && vds < (vgs - vth) && `게이트 전압이 문턱 전압을 초과하여 채널이 형성되었습니다. 드레인 전압 Vds (${vds.toFixed(2)}V)가 오버드라이브 전압 Vgs - Vth (${(vgs - vth).toFixed(2)}V)보다 작으므로 채널이 가변 저항처럼 기능하며, 전압 증가에 비례해 전류가 증가합니다.`}
              {vgs > vth && vds >= (vgs - vth) && `드레인 전압 Vds (${vds.toFixed(2)}V)가 게이트 오버드라이브 전압 (${(vgs - vth).toFixed(2)}V) 이상에 달했습니다. 드레인 측 전자가 고갈되며 채널이 끝에서 끊기는 핀치오프 현상이 생깁니다. 이후 드레인 전류는 전압이 올라가도 일정한 값으로 포화됩니다.`}
            </p>

            <div className="junction-metrics-grid">
              <div className="j-metric">
                <span className="j-lbl">게이트 오버드라이브 전압 (Vgs - Vth)</span>
                <span className="j-val">{(Math.max(0, vgs - vth)).toFixed(2)} V</span>
              </div>
              <div className="j-metric">
                <span className="j-lbl">드레인 전류 (Id)</span>
                <span className="j-val color-amber">{(id * 0.1).toFixed(2)} mA</span>
              </div>
              <div className="j-metric">
                <span className="j-lbl">채널 연결 상태</span>
                <span className="j-val color-cyan">
                  {vgs <= vth ? '채널 없음' : vds >= (vgs - vth) ? '핀치오프 포화 상태' : '원활한 도통 상태'}
                </span>
              </div>
            </div>
          </div>

          <div className="teaching-card glass-panel mt-4" style={{ '--teaching-accent': 'var(--color-primary)' }}>
            <h3 className="mat-name text-sm">전계 효과 트랜지스터(FET)</h3>
            <p className="mat-desc text-xs mt-2">
              <b>1. 스위치 역할 (Cutoff)</b><br/>
              게이트(G) 전압이 낮으면 소스(S)와 드레인(D) 사이는 서로 극성이 다른 두 개의 다이오드가 마주보는 형태가 되어 전류가 흐를 수 없습니다. 이것이 디지털 '0' 상태입니다.
            </p>
            <p className="mat-desc text-xs mt-2">
              <b>2. 채널 형성 (Inversion)</b><br/>
              게이트 전압이 문턱전압(Vth)을 넘으면 강한 전기장이 형성되어 P형 기판의 소수 캐리어인 전자를 끌어모읍니다. 이렇게 N형 통로(반전층, 채널)가 생겨 스위치가 '1' (On) 상태가 됩니다.
            </p>
            <p className="mat-desc text-xs mt-2">
              <b>3. 핀치오프(Pinch-off)와 포화(Saturation)</b><br/>
              드레인 전압(Vds)이 높아지면 드레인 쪽의 상대적 게이트 전압 차이(Vgd)가 작아져 채널이 좁아지다 끊깁니다. 이후 전류는 포화 영역에서 거의 일정하게 유지됩니다.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
