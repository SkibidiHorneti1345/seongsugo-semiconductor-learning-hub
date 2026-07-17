import { useState, useEffect, useMemo, useRef } from 'react';
import './BandGapSim.css';
import { MATERIALS, calculateBandGap, calculateThermalPairCount } from './bandGapPhysics';

const createInitialElectrons = () => {
  const valNodes = [];
  const rows = 2;
  const cols = 8;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      valNodes.push({
        id: r * cols + c,
        row: r,
        baseX: 40 + c * 45 + (r % 2) * 15,
        isExcited: false,
        isManuallyExcited: false,
        excitedX: 0,
        excitedY: 0,
        speedX: (Math.random() - 0.5) * 1.5,
        speedY: (Math.random() - 0.5) * 1.0,
        lifetime: 0
      });
    }
  }
  return valNodes;
};

const getBandLayout = (eg) => {
  const clampedEg = Math.max(0.55, Math.min(5.5, eg));
  const gapPx = 64 + ((clampedEg - 0.55) / 4.95) * 126;
  const centerY = 175;
  const ecY = centerY - gapPx / 2;
  const evY = centerY + gapPx / 2;

  return {
    ecY,
    evY,
    efY: centerY,
    conductionTop: 20,
    conductionBottom: ecY,
    valenceTop: evY,
    valenceBottom: 330
  };
};

const getExcitedY = (layout) => {
  const minY = Math.max(35, layout.conductionTop + 18);
  const maxY = Math.max(minY + 8, layout.ecY - 20);
  return minY + Math.random() * (maxY - minY);
};

const getValencePosition = (electron, layout) => {
  const row = electron.row ?? 0;
  const y = Math.min(layout.valenceBottom - 16, layout.valenceTop + 18 + row * 24);

  return {
    x: electron.baseX,
    y
  };
};

const exciteElectron = (electron, layout, isManual = false) => {
  const valencePos = getValencePosition(electron, layout);
  electron.isExcited = true;
  electron.isManuallyExcited = isManual;
  electron.excitedX = valencePos.x + (Math.random() - 0.5) * 30;
  electron.excitedY = getExcitedY(layout);
  electron.lifetime = isManual ? 300 : 80 + Math.random() * 80;
};

const recombineElectron = (electron) => {
  electron.isExcited = false;
  electron.isManuallyExcited = false;
  electron.lifetime = 0;
};

export default function BandGapSim() {
  const [selectedMat, setSelectedMat] = useState('silicon');
  const [temp, setTemp] = useState(300); // Kelvin
  const canvasRef = useRef(null);
  const electronsRef = useRef(createInitialElectrons());
  const photonsRef = useRef([]);

  const material = MATERIALS[selectedMat];
  const eg = calculateBandGap(selectedMat, temp);
  const bandLayout = useMemo(() => getBandLayout(eg), [eg]);
  const activeCount = calculateThermalPairCount(eg, temp);
  const renderStateRef = useRef({ bandLayout, eg, temp });

  useEffect(() => {
    renderStateRef.current = { bandLayout, eg, temp };
  }, [bandLayout, eg, temp]);

  const handleMaterialChange = (key) => {
    if (key === selectedMat) return;
    setSelectedMat(key);
    photonsRef.current = [];
    electronsRef.current = createInitialElectrons();
  };

  // Thermal excitation loop
  useEffect(() => {
    const particles = electronsRef.current;
    const thermalElectrons = particles.filter(electron => electron.isExcited && !electron.isManuallyExcited);

    thermalElectrons.slice(activeCount).forEach(recombineElectron);
    particles.forEach(electron => {
      if (!electron.isExcited) return;
      const yMin = Math.max(35, bandLayout.conductionTop + 12);
      const yMax = Math.max(yMin + 8, bandLayout.ecY - 14);
      electron.excitedY = Math.max(yMin, Math.min(yMax, electron.excitedY));
    });

    const interval = setInterval(() => {
      const currentParticles = electronsRef.current;
      currentParticles.forEach(electron => {
        if (!electron.isExcited) return;
        electron.lifetime -= 1;
        if (electron.lifetime <= 0) recombineElectron(electron);
      });

      const currentThermal = currentParticles.filter(
        electron => electron.isExcited && !electron.isManuallyExcited
      ).length;
      const unexcited = currentParticles.filter(electron => !electron.isExcited);

      if (currentThermal < activeCount && unexcited.length > 0) {
        const target = unexcited[Math.floor(Math.random() * unexcited.length)];
        exciteElectron(target, bandLayout);
      }
    }, 80);

    return () => clearInterval(interval);
  }, [activeCount, bandLayout]);

  // Click handler for Manual Photon Injection
  const handleCanvasClick = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);

    // Find nearest unexcited electron
    let nearest = null;
    let minDist = 30; // hit radius

    for (const electron of electronsRef.current) {
      if (!electron.isExcited) {
        const valencePos = getValencePosition(electron, bandLayout);
        const dx = valencePos.x - x;
        const dy = valencePos.y - y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < minDist) {
          minDist = dist;
          nearest = electron;
        }
      }
    }

    if (!nearest) return;

    const valencePos = getValencePosition(nearest, bandLayout);
    exciteElectron(nearest, bandLayout, true);
    photonsRef.current = [...photonsRef.current, { x: valencePos.x, y: valencePos.y, life: 20 }];
  };

  // Canvas animation logic
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationId;

    const render = () => {
      const { bandLayout: layout, eg: currentEg, temp: currentTemp } = renderStateRef.current;
      const bandX = 20;
      const bandWidth = canvas.width - 40;

      ctx.fillStyle = '#0a0b11';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw conduction band block
      ctx.fillStyle = 'rgba(245, 158, 11, 0.05)';
      ctx.fillRect(bandX, layout.conductionTop, bandWidth, layout.conductionBottom - layout.conductionTop);
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.4)';
      ctx.lineWidth = 1;
      ctx.strokeRect(bandX, layout.conductionTop, bandWidth, layout.conductionBottom - layout.conductionTop);

      // Draw valence band block
      ctx.fillStyle = 'rgba(6, 182, 212, 0.05)';
      ctx.fillRect(bandX, layout.valenceTop, bandWidth, layout.valenceBottom - layout.valenceTop);
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.4)';
      ctx.strokeRect(bandX, layout.valenceTop, bandWidth, layout.valenceBottom - layout.valenceTop);

      // Labels for bands
      ctx.fillStyle = '#f59e0b';
      ctx.font = 'bold 12px Inter, system-ui';
      ctx.fillText('전도대 (자유 전자 영역)', 30, 40);

      ctx.fillStyle = '#06b6d4';
      ctx.fillText('가전자대 (결합 전자 및 정공 영역)', 30, 315);

      // Energy Lines
      const ecY = layout.ecY;
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(20, ecY);
      ctx.lineTo(canvas.width - 20, ecY);
      ctx.stroke();
      ctx.fillStyle = '#f59e0b';
      ctx.font = '10px Inter, system-ui';
      ctx.fillText('Ec (전도대 하단 에너지)', canvas.width - 160, ecY - 6);

      const evY = layout.evY;
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.8)';
      ctx.beginPath();
      ctx.moveTo(20, evY);
      ctx.lineTo(canvas.width - 20, evY);
      ctx.stroke();
      ctx.fillStyle = '#06b6d4';
      ctx.fillText('Ev (가전자대 상단 에너지)', canvas.width - 160, evY + 14);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
      ctx.font = 'bold 11px Inter, system-ui';
      ctx.fillText(`Eg = ${currentEg.toFixed(3)} eV`, 30, layout.efY - 10);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.26)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(52, ecY + 4);
      ctx.lineTo(52, evY - 4);
      ctx.stroke();

      // Fermi level
      const efY = layout.efY;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(20, efY);
      ctx.lineTo(canvas.width - 20, efY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.fillText('Ef (페르미 준위 - 진성 반도체)', canvas.width - 180, efY - 5);

      // Render Valence electrons and excited Conduction electrons
      electronsRef.current.forEach(el => {
        const valencePos = getValencePosition(el, layout);

        if (!el.isExcited) {
          const jitterX = (Math.random() - 0.5) * (currentTemp / 150);
          const jitterY = (Math.random() - 0.5) * (currentTemp / 150);
          const drawX = valencePos.x + jitterX;
          const drawY = valencePos.y + jitterY;

          ctx.beginPath();
          ctx.arc(drawX, drawY, 8, 0, Math.PI * 2);
          ctx.fillStyle = '#06b6d4';
          ctx.fill();
        } else {
          // Hole
          ctx.beginPath();
          ctx.arc(valencePos.x, valencePos.y, 8, 0, Math.PI * 2);
          ctx.strokeStyle = '#ec4899';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.fillStyle = '#ec4899';
          ctx.font = 'bold 8px Inter';
          ctx.textAlign = 'center';
          ctx.fillText('h+', valencePos.x, valencePos.y + 3);
          ctx.textAlign = 'left';

          // Move electron
          el.excitedX += el.speedX * (currentTemp / 300 + 0.5);
          el.excitedY += el.speedY * (currentTemp / 300 + 0.5);

          if (el.excitedX < 40 || el.excitedX > canvas.width - 40) el.speedX *= -1;
          const yMin = Math.max(35, layout.conductionTop + 12);
          const yMax = Math.max(yMin + 8, ecY - 14);
          if (el.excitedY < yMin || el.excitedY > yMax) el.speedY *= -1;
          el.excitedY = Math.max(yMin, Math.min(yMax, el.excitedY));

          // Electron
          ctx.beginPath();
          ctx.arc(el.excitedX, el.excitedY, 7, 0, Math.PI * 2);
          ctx.fillStyle = '#f59e0b';
          ctx.shadowBlur = el.isManuallyExcited ? 15 : 8;
          ctx.shadowColor = el.isManuallyExcited ? '#fff' : '#f59e0b';
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.fillStyle = '#0a0b11';
          ctx.font = 'bold 8px Inter';
          ctx.textAlign = 'center';
          ctx.fillText('e-', el.excitedX, el.excitedY + 3);
          ctx.textAlign = 'left';
        }
      });

      // Draw Photons
      photonsRef.current = photonsRef.current.filter(p => p.life > 0).map(p => {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - 100 + p.life*5);
        ctx.lineTo(p.x, p.y);
        ctx.strokeStyle = `rgba(255, 255, 255, ${p.life / 20})`;
        ctx.lineWidth = 3;
        ctx.stroke();
        
        ctx.beginPath();
        ctx.arc(p.x, p.y, (20-p.life)*2, 0, Math.PI*2);
        ctx.strokeStyle = `rgba(245, 158, 11, ${p.life / 20})`;
        ctx.stroke();

        return { ...p, life: p.life - 1 };
      });

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animationId);
  }, []);

  return (
    <div className="bandgap-container glass-panel">
      <div className="sim-header">
        <h2 className="sim-title">에너지 밴드갭 시뮬레이터</h2>
        <p className="sim-subtitle">재료별 밴드갭 크기와 온도에 따른 변화를 확인합니다. <b>가전자대의 전자를 선택하면 수동 광여기 상태를 만들 수 있습니다.</b></p>
      </div>

      <div className="sim-layout">
        <div className="sim-canvas-area">
          <canvas 
            ref={canvasRef} 
            width={460} 
            height={360} 
            className="sim-canvas interactive-canvas" 
            onClick={handleCanvasClick}
            aria-label={`${material.name} ${temp} K 에너지 밴드 다이어그램`}
            data-material={selectedMat}
            data-temperature={temp}
            data-bandgap={eg.toFixed(3)}
            data-active-pairs={activeCount}
            style={{ cursor: 'pointer' }}
          />
          <div className="canvas-indicators">
            <span className="indicator"><span className="dot dot-bound-electron"></span> 결합 전자</span>
            <span className="indicator"><span className="dot dot-electron"></span> 자유 전자 (e-)</span>
            <span className="indicator"><span className="dot dot-hole"></span> 정공 (h+)</span>
          </div>
          <div className="interactive-hint" style={{position:'absolute', top:'10px', right:'10px', fontSize:'0.8rem', color:'#10b981'}}>
            가전자대 전자 선택
          </div>
        </div>

        <div className="sim-controls">
          <div className="control-group">
            <label className="control-label">반도체 재료 선택</label>
            <div className="material-grid">
              {Object.keys(MATERIALS).map(key => (
                <button
                  key={key}
                  className={`btn-material ${selectedMat === key ? 'active' : ''}`}
                  onClick={() => handleMaterialChange(key)}
                >
                  {MATERIALS[key].name}
                </button>
              ))}
            </div>
          </div>

          <div className="control-group">
            <div className="label-value-row">
              <label className="control-label">온도 (T)</label>
              <span className="control-value">{temp} K ({Math.round(temp - 273.15)}°C)</span>
            </div>
            <input
              type="range"
              aria-label="온도"
              min="0"
              max="600"
              step="1"
              value={temp}
              onInput={(e) => setTemp(Number(e.currentTarget.value))}
              onChange={(e) => setTemp(Number(e.currentTarget.value))}
            />
          </div>

          <div className="material-info glass-panel">
            <h3 className="mat-name">{material.name}</h3>
            <span className="mat-tag">{material.type}</span>
            <p className="mat-desc">{material.desc}</p>
            <div className="mat-metrics">
              <div className="metric">
                <span className="metric-label">현재 온도 밴드갭 Eg</span>
                <span className="metric-val color-amber" aria-live="polite">{eg.toFixed(3)} eV</span>
              </div>
            </div>
          </div>

          <div className="teaching-card glass-panel mt-4" style={{ '--teaching-accent': 'var(--color-cyan)' }}>
            <h3 className="mat-name text-sm">에너지 밴드 이론</h3>
            <p className="mat-desc text-xs mt-2">
              <b>1. 밴드갭(Bandgap)이란?</b><br/>
              전자가 존재할 수 없는 에너지 구역입니다. 밴드갭이 작을수록 전도대(Conduction Band)로 전자가 쉽게 올라가 전류가 잘 흐릅니다. (도체=0eV, 반도체=0.1~3eV, 부도체=4eV 이상)
            </p>
            <p className="mat-desc text-xs mt-2">
              <b>2. 열 에너지와 광 에너지</b><br/>
              전자가 가전자대(Valence Band)에서 전도대로 도약하려면 에너지가 필요합니다. 온도를 높이거나(열 여기), 빛을 쪼여주면(광 여기 - 방금 클릭하신 것) 전자-정공 쌍(EHP)이 생성됩니다.
            </p>
            <p className="mat-desc text-xs mt-2">
              <b>3. 온도에 따른 밴드갭 감소</b><br/>
              온도가 올라가면 원자 격자 간격이 팽창하여 전자가 느끼는 결합력이 약해집니다. 이로 인해 에너지 밴드갭 크기가 소폭 감소합니다(Varshni 현상).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
