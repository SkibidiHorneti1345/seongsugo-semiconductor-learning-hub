import { useState } from 'react';
import { Cpu, Layers, GitCommit, Activity, BookOpen, ToggleRight, Network } from 'lucide-react';
import './App.css';

import BandGapSim from './components/BandGapSim';
import DopingSim from './components/DopingSim';
import PNJunctionSim from './components/PNJunctionSim';
import MosfetSim from './components/MosfetSim';
import TheoryHandbook from './components/TheoryHandbook';
import LogicGateSim from './components/LogicGateSim';
import TuringLogicSim from './components/TuringLogicSim';

const navItems = [
  { id: 'bandgap', label: '에너지 밴드갭', icon: Layers },
  { id: 'doping', label: '격자 도핑', icon: GitCommit },
  { id: 'pnjunction', label: 'P-N 접합', icon: Activity },
  { id: 'mosfet', label: 'MOSFET', icon: Cpu },
  { id: 'logic', label: '논리 회로', icon: ToggleRight },
  { id: 'turing', label: '튜링 시뮬레이터', icon: Network },
  { id: 'handbook', label: '이론 가이드', icon: BookOpen },
];

function App() {
  const [activeTab, setActiveTab] = useState('bandgap');

  const renderActiveComponent = () => {
    switch (activeTab) {
      case 'bandgap':
        return <BandGapSim />;
      case 'doping':
        return <DopingSim />;
      case 'pnjunction':
        return <PNJunctionSim />;
      case 'mosfet':
        return <MosfetSim />;
      case 'handbook':
        return <TheoryHandbook />;
      case 'logic':
        return <LogicGateSim />;
      case 'turing':
        return <TuringLogicSim />;
      default:
        return <BandGapSim />;
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="logo-section">
          <Cpu className="logo-icon" size={32} />
          <div className="app-title-group">
            <h1 className="app-title">반도체 학습 허브</h1>
            <p className="app-subtitle">인터랙티브 소자 및 논리 회로 시뮬레이터</p>
          </div>
        </div>

        <nav className="nav-menu" aria-label="시뮬레이터 탭">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              aria-pressed={activeTab === id}
              className={`nav-item ${activeTab === id ? 'active' : ''}`}
              onClick={() => setActiveTab(id)}
            >
              <Icon className="nav-icon" />
              {label}
            </button>
          ))}
        </nav>
      </header>

      <main className="dashboard-content">
        {renderActiveComponent()}
      </main>

      <footer className="app-footer">
        <div className="footer-content">
          <p className="footer-text">© {new Date().getFullYear()} 반도체 학습 허브. 고체 소자 및 물리 학습을 위해 제작되었습니다.</p>
          <div className="badge-group">
            <span className="badge badge-active">React 시뮬레이션</span>
            <span className="badge">WebGL v2</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
