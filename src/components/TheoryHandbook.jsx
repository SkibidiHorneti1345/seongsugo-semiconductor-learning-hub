import { useState } from 'react';
import './TheoryHandbook.css';

const CHAPTERS = [
  {
    id: 'band-gap',
    title: '1. 고체의 에너지 밴드 이론',
    sections: [
      {
        sub: '가전자대와 전도대 (Valence & Conduction Bands)',
        content: '독립된 원자 내 전자는 불연속적인 에너지 준위를 가집니다. 그러나 많은 원자가 모여 고체 결정을 형성하면 전자 상태 파동함수가 겹치면서 조밀한 연속 대역 형태인 "에너지 밴드"를 만듭니다. 절대영도(0K)에서 전자가 채워져 있는 가장 높은 에너지 대역을 가전자대(Valence Band)라고 하며, 가전자대 바로 위의 빈 밴드를 전도대(Conduction Band)라고 합니다. 두 밴드 사이의 빈 간격이 바로 밴드갭(Band Gap, Eg)입니다.'
      },
      {
        sub: '페르미-디락 분포 함수 (Fermi-Dirac Distribution)',
        content: '특정 에너지 E를 갖는 상태를 전자가 점유할 확률은 페르미-디락 함수에 의해 결정됩니다: f(E) = 1 / [1 + exp((E - Ef) / (k*T))]. 여기서 Ef는 페르미 준위(Fermi Level)로, 계의 화학적 위치를 나타냅니다. 절대영도(0K)일 때 페르미 준위 이하의 모든 에너지 레벨은 전자로 채워지며, 페르미 준위보다 높은 모든 준위는 빕니다.'
      },
      {
        sub: '진성 전하 운반자 농도 (Intrinsic Carrier Density)',
        content: '순수한(도핑되지 않은) 진성 반도체에서는 열에너지에 의해 가전자대의 전자가 밴드갭을 건너 전도대로 여기(excitation)되면서 자유 전자와 가전자대에 빈자리(정공)를 동시에 형성합니다. 진성 캐리어 농도는 다음과 같이 정의됩니다: ni = sqrt(Nc * Nv) * exp(-Eg / (2 * kB * T)). 실온(300K) 실리콘의 ni 값은 약 1.5 x 10^10 cm^-3입니다.'
      }
    ]
  },
  {
    id: 'doping',
    title: '2. 반도체 불순물 도핑',
    sections: [
      {
        sub: 'N형 도핑과 도너 (N-Type Doping & Donors)',
        content: '4족 원소인 실리콘에 5족 원소(예: 인, 비소)를 주입하면 공유결합을 구성하고도 1개의 가전자 전자가 남게 됩니다. 이 여분의 전자는 매우 작은 여기 에너지(~0.045 eV)만으로도 전도대로 탈출하여 자유 전자가 될 수 있습니다. 전자를 준 도너(Donor) 원자는 격자 내에 고정된 양이온(P+)이 되며, 다수 캐리어는 전자가 됩니다.'
      },
      {
        sub: 'P형 도핑과 억셉터 (P-Type Doping & Acceptors)',
        content: '실리콘 격자에 3족 원소(예: 붕소)를 주입하면 1개의 공유결합 전자가 부족하여 가전자대 부근에 전자가 비어있는 에너지 준위를 형성하게 됩니다. 주변 실리콘 공유 결합의 전자가 이 빈자리로 쉽게 들어오면서 가전자대에 양전하 성질을 띠는 이동성 정공(Hole)을 남깁니다. 전자를 받은 억셉터(Acceptor) 원자는 고정된 음이온(B-)이 되고, 다수 캐리어는 정공이 됩니다.'
      },
      {
        sub: '질량 작용의 법칙 (Law of Mass Action)',
        content: '열적 평형 상태에서 전자 농도(n)와 정공 농도(p)의 곱은 주입된 도펀트의 양과 무관하게 항상 특정 반도체 물질의 진성 농도 곱과 같습니다: n * p = ni^2. 예를 들어 도너를 많이 주입해 전자가 급증하면(n ≈ Nd), 정공 농도는 공식(p = ni^2 / Nd)에 의해 급격히 감소합니다.'
      }
    ]
  },
  {
    id: 'junctions',
    title: '3. P-N 접합 물리',
    sections: [
      {
        sub: '공핍 영역의 형성 (The Depletion Region)',
        content: 'P형과 N형 반도체를 결합하면 계면의 가파른 농도 구배로 인해 P형 쪽 정공은 N형으로, N형 쪽 전자는 P형으로 확산됩니다. 이들이 접합부 부근에서 재결합하여 사라지면서 결합 부위에는 고정된 도펀트 이온(P측에는 고정된 음이온, N측에는 고정된 양이온)만 남게 됩니다. 가동 전하가 고갈되어 움직일 수 있는 캐리어가 없는 이 영역을 공핍 영역(Depletion Region)이라고 합니다.'
      },
      {
        sub: '빌트인 전위 및 전기장 (Built-in Potential & E-field)',
        content: '공핍 영역 내부의 고정된 양이온과 음이온은 N형에서 P형을 향하는 강한 전기장을 형성합니다. 이 전기장은 캐리어 확산을 방지하는 반대 방향의 드리프트(Drift) 힘을 가하게 됩니다. 평형 상태에서 확산 전류와 드리프트 전류의 세기가 평형을 이룹니다. 자체 장벽 전압(빌트인 전위) 공식은 다음과 같습니다: Vbi = (kB * T / q) * ln(Na * Nd / ni^2).'
      },
      {
        sub: '순방향 및 역방향 바이어스 (Forward & Reverse Bias)',
        content: '순방향 바이어스(P측에 +, N측에 -)를 인가하면 외전압이 내부 전기장을 상쇄하여 공핍 영역 너비가 줄어들고 전위 장벽이 낮아져 전하의 확산 전류가 지수적으로 급증합니다. 반대로 역방향 바이어스를 인가하면 외전압이 내부 전기장 방향과 일치하여 공핍층이 넓어지고 전위 장벽이 커져 극소량의 누설 전류 외에는 전류가 흐르지 못합니다.'
      }
    ]
  },
  {
    id: 'transistors',
    title: '4. MOSFET 소자 물리',
    sections: [
      {
        sub: 'MOS 커패시터 동작 상태 (MOS Capacitor States)',
        content: 'MOSFET의 핵심은 금속-산화막-반도체(MOS) 적층 구조입니다. 게이트 전압(Vgs)을 제어함에 따라 산화막 아래 채널 영역의 전하 상태가 바뀝니다: 1) 축적(Accumulation, Vgs < 0): 다수 캐리어인 정공을 끌어당김. 2) 공핍(Depletion, 0 < Vgs < Vth): 정공을 밀어내고 고정 이온 전하만 남김. 3) 반전(Inversion, Vgs > Vth): 전자를 표면에 끌어당겨 가동 가능한 N형 전류 채널을 형성함.'
      },
      {
        sub: '선형 및 포화 영역 (Linear and Saturation Regions)',
        content: '게이트 전압이 문턱 전압(Vth)을 초과한 상태에서 드레인 전압 Vds를 가하면 채널에 전류가 흐릅니다. Vds가 증가할수록 채널 내 드레인 부근의 게이트 산화막 전위차가 낮아져 그 부근의 채널 두께가 얇아집니다. Vds가 Vgs - Vth에 도달하는 순간 드레인 끝단 채널 폭이 0이 되는 "핀치오프(Pinch-off)"가 일어나며, 이후 Vds를 더 높여도 전류는 일정하게 유지되는 포화 상태(Saturation)에 진입합니다.'
      }
    ]
  },
  {
    id: 'logic-gates',
    title: '5. CMOS 논리 회로 물리',
    sections: [
      {
        sub: 'MOSFET 스위칭 (MOSFET Switching)',
        content: '디지털 논리 회로에서 MOSFET은 단순한 온/오프 스위치로 사용됩니다. 게이트 전압이 문턱 전압(Vth)보다 크면 스위치가 닫혀(ON) 전류가 흐르고, 작으면 열려(OFF) 전류가 차단됩니다. NMOS는 높은 전압(1)에서 켜지고, PMOS는 낮은 전압(0)에서 켜지는 상호 보완적인 특징을 가집니다.'
      },
      {
        sub: 'CMOS 인버터 (CMOS Inverter - NOT Gate)',
        content: 'CMOS 회로는 PMOS와 NMOS를 결합하여 구성합니다. 인버터(NOT 게이트)의 경우, 입력이 LOW(0)이면 PMOS가 켜지고 NMOS가 꺼져서 출력 단자가 VDD(HIGH, 1)와 연결됩니다. 반대로 입력이 HIGH(1)이면 NMOS가 켜지고 PMOS가 꺼져서 출력이 GND(LOW, 0)와 연결되어 논리 상태가 반전됩니다.'
      },
      {
        sub: '유니버설 게이트 (Universal Gates - NAND / NOR)',
        content: 'NAND와 NOR 게이트는 PMOS와 NMOS를 직렬 및 병렬로 조합하여 만듭니다. NAND 게이트는 두 개의 PMOS를 병렬로, 두 개의 NMOS를 직렬로 연결하여 모든 입력이 HIGH(1)일 때만 직렬 NMOS가 켜져서 LOW(0)를 출력합니다. 이러한 게이트들은 조합하여 세상의 모든 디지털 논리 회로를 만들 수 있는 유니버설 게이트입니다.'
      }
    ]
  }
];

const QUIZ_QUESTIONS = [
  {
    question: '직접 천이형(Direct) 밴드갭을 가져 LED나 레이저 다이오드 같은 발광 소자 제작에 가장 적합한 반도체 재료는 무엇입니까?',
    options: ['실리콘 (Si)', '게르마늄 (Ge)', '갈륨비소 (GaAs)', '다이아몬드 (C)'],
    answer: 2,
    explanation: '갈륨비소(GaAs)는 직접 천이형 밴드갭을 가져, 전자가 전도대에서 가전자대로 떨어질 때 격자 진동(열) 대신 직접적인 광자(빛)를 방출하므로 발광소자에 매우 이상적입니다.'
  },
  {
    question: 'P형으로 도핑된 실리콘 반도체에서 다수 캐리어(전하를 운반하는 주요 주체)는 무엇입니까?',
    options: ['자유 전자 (Free Electrons)', '정공 (Holes)', '고정된 실리콘 양이온', '중성자'],
    answer: 1,
    explanation: '3족 억셉터 원소인 붕소를 도핑하면 결합 전자가 부족하여 빈 상태인 정공(Hole)이 다량 주입됩니다. 따라서 정공이 주요한 다수 운반자가 됩니다.'
  },
  {
    question: 'P-N 접합 다이오드에 역방향 바이어스(Reverse Bias)를 가할 때, 접합부 공핍 영역의 폭은 어떻게 변합니까?',
    options: ['더 좁아지거나 수축한다', '완전히 일정하게 유지된다', '더 넓어지거나 팽창한다', '완전히 소멸한다'],
    answer: 2,
    explanation: '역방향 바이어스는 P측의 정공과 N측의 전자를 외부 전극으로 당기기 때문에, 접합부 경계 영역에 운반자가 고갈된 고정 이온들이 더 넓게 노출되어 공핍 너비가 늘어납니다.'
  },
  {
    question: 'MOSFET 소자에서 드레인 전압 Vds가 Vgs - Vth 전압 값에 도달하면 발생하는 전기적 현상은 무엇입니까?',
    options: ['항복(Breakdown) 현상 발생', '핀치오프가 발생하여 드레인 전류가 포화 상태로 일정해짐', '게이트 절연 산화막 파괴', '전류 흐름이 완전히 차단됨'],
    answer: 1,
    explanation: 'Vds = Vgs - Vth에 도달하면 드레인 부근 채널 반전층 두께가 0이 되는 핀치오프(Pinch-off)가 발생하고, 이후 전류는 포화 영역(Saturation)으로 유지됩니다.'
  },
  {
    question: 'CMOS 인버터(NOT 게이트)에서 입력에 LOW(0V) 전압을 가했을 때 켜져서 출력을 VDD(HIGH)로 끌어올리는 트랜지스터는 무엇입니까?',
    options: ['NMOS 트랜지스터', 'BJT 트랜지스터', 'PMOS 트랜지스터', 'JFET 트랜지스터'],
    answer: 2,
    explanation: '입력이 LOW(0V)일 때 P형 트랜지스터인 PMOS의 게이트-소스 전압 차이가 발생하여 채널이 형성되고 켜집니다(ON). 이를 통해 VDD가 출력 단자로 연결되어 HIGH 상태를 만듭니다.'
  }
];

export default function TheoryHandbook() {
  const [activeTab, setActiveTab] = useState('handbook'); // handbook, quiz
  const [searchTerm, setSearchTerm] = useState('');
  
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const filteredChapters = CHAPTERS.map(ch => {
    const matchingSections = ch.sections.filter(
      sec => sec.sub.toLowerCase().includes(searchTerm.toLowerCase()) || 
             sec.content.toLowerCase().includes(searchTerm.toLowerCase())
    );
    return { ...ch, sections: matchingSections };
  }).filter(ch => ch.sections.length > 0);

  const handleOptionSelect = (qIdx, optIdx) => {
    if (quizSubmitted) return;
    setQuizAnswers(prev => ({ ...prev, [qIdx]: optIdx }));
  };

  const handleQuizSubmit = () => {
    let finalScore = 0;
    QUIZ_QUESTIONS.forEach((q, idx) => {
      if (quizAnswers[idx] === q.answer) {
        finalScore += 1;
      }
    });
    setScore(finalScore);
    setQuizSubmitted(true);
  };

  const handleQuizReset = () => {
    setQuizAnswers({});
    setQuizSubmitted(false);
    setScore(0);
  };

  return (
    <div className="handbook-container glass-panel">
      <div className="handbook-tabs" role="tablist" aria-label="이론 가이드 보기 선택">
        <button 
          role="tab"
          aria-selected={activeTab === 'handbook'}
          className={`tab-btn ${activeTab === 'handbook' ? 'active' : ''}`}
          onClick={() => setActiveTab('handbook')}
        >
          이론 가이드북
        </button>
        <button 
          role="tab"
          aria-selected={activeTab === 'quiz'}
          className={`tab-btn ${activeTab === 'quiz' ? 'active' : ''}`}
          onClick={() => setActiveTab('quiz')}
        >
          자가 실력 진단
        </button>
      </div>

      {activeTab === 'handbook' ? (
        <div className="handbook-content animate-fade">
          <div className="search-bar-container">
            <input 
              type="text" 
              aria-label="이론 가이드 검색"
              placeholder="검색어를 입력하여 가이드북 내 특정 물리 이론을 찾아보세요..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="chapters-list">
            {filteredChapters.map(ch => (
              <div key={ch.id} className="chapter-card">
                <h2 className="chapter-title">{ch.title}</h2>
                <div className="sections-grid">
                  {ch.sections.map((sec, idx) => (
                    <div key={idx} className="section-block">
                      <h3 className="section-subtitle">{sec.sub}</h3>
                      <p className="section-text">{sec.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {filteredChapters.length === 0 && (
              <p className="no-results">검색어 "{searchTerm}"에 일치하는 이론 가이드 항목이 없습니다.</p>
            )}
          </div>
        </div>
      ) : (
        <div className="quiz-content animate-fade">
          <h2 className="chapter-title text-center">반도체 물리 퀴즈 챌린지</h2>
          <p className="quiz-intro text-center">밴드갭 에너지 이론, 결정 격자 및 불순물 도핑 구조, PN 접합 소자 장벽 원리와 MOSFET 전류 거동을 진단해 보세요.</p>
          
          <div className="questions-list">
            {QUIZ_QUESTIONS.map((q, qIdx) => (
              <div key={qIdx} className="quiz-question-card glass-panel">
                <h3 className="question-title">{qIdx + 1}. {q.question}</h3>
                <div className="options-grid">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = quizAnswers[qIdx] === optIdx;
                    let optClass = '';
                    if (isSelected) optClass = 'selected';
                    
                    if (quizSubmitted) {
                      if (optIdx === q.answer) {
                        optClass = 'correct';
                      } else if (isSelected && quizAnswers[qIdx] !== q.answer) {
                        optClass = 'incorrect';
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        className={`option-btn ${optClass}`}
                        aria-pressed={isSelected}
                        onClick={() => handleOptionSelect(qIdx, optIdx)}
                        disabled={quizSubmitted}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {quizSubmitted && (
                  <div className="explanation-block">
                    <p className="explanation-text">
                      <b>해설:</b> {q.explanation}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="quiz-actions">
            {!quizSubmitted ? (
              <button 
                className="btn-submit"
                onClick={handleQuizSubmit}
                disabled={Object.keys(quizAnswers).length < QUIZ_QUESTIONS.length}
              >
                정답 제출
              </button>
            ) : (
              <div className="score-summary" aria-live="polite">
                <span className="score-label">최종 퀴즈 점수: <b>{score} / {QUIZ_QUESTIONS.length}</b></span>
                <button className="btn-reset" onClick={handleQuizReset}>퀴즈 다시 풀기</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
