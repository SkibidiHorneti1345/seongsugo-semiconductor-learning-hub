export const MATERIALS = {
  silicon: {
    name: '실리콘 (Si)',
    eg0: 1.17,
    alpha: 4.73e-4,
    beta: 636,
    type: '원소 반도체 (간접 천이형)',
    desc: '현대 미세 전자 공학에서 가장 널리 쓰이는 소재입니다. 가격이 낮고 풍부하며, 안정적인 자연 산화막(SiO2)을 형성할 수 있습니다.'
  },
  germanium: {
    name: '게르마늄 (Ge)',
    eg0: 0.74,
    alpha: 4.77e-4,
    beta: 235,
    type: '원소 반도체 (간접 천이형)',
    desc: '초기 트랜지스터에 널리 사용되었던 물질입니다. 실리콘보다 전하 이동도(carrier mobility)가 높아 고주파 소자 및 광검출기에 유용하게 사용됩니다.'
  },
  gallium_arsenide: {
    name: '갈륨비소 (GaAs)',
    eg0: 1.519,
    alpha: 5.41e-4,
    beta: 204,
    type: '화합물 반도체 (직접 천이형)',
    desc: '직접 천이형 밴드갭 구조를 가져 빛을 흡수하거나 방출하는 효율이 높습니다. LED, 레이저 다이오드, 고속 RF 회로에 사용됩니다.'
  },
  diamond: {
    name: '다이아몬드 (C)',
    eg0: 5.48,
    eg300: 5.47,
    model: 'diamond-quadratic',
    type: '와이드 밴드갭 / 절연체',
    desc: '넓은 밴드갭을 가집니다. 높은 전압, 고온, 방사선 환경에서 동작할 수 있으며 열전도율이 높습니다.'
  }
};

export const calculateBandGap = (materialKey, temperature) => {
  const material = MATERIALS[materialKey];
  const safeTemperature = Math.max(0, Number(temperature) || 0);

  if (!material) {
    throw new Error(`Unknown semiconductor material: ${materialKey}`);
  }

  // Diamond's unusually high Debye temperature is better represented here by
  // a small quadratic shift anchored to its 0 K and 300 K reference values.
  if (material.model === 'diamond-quadratic') {
    const shiftAt300K = material.eg0 - material.eg300;
    return Math.max(0.1, material.eg0 - shiftAt300K * Math.pow(safeTemperature / 300, 2));
  }

  return Math.max(
    0.1,
    material.eg0 - (material.alpha * safeTemperature * safeTemperature) / (safeTemperature + material.beta)
  );
};

export const calculateThermalPairCount = (bandGap, temperature, maxPairs = 15) => {
  const safeTemperature = Math.max(0, Number(temperature) || 0);
  if (safeTemperature === 0) return 0;

  const boltzmannEv = 8.617333262e-5;
  const logCarrierProxy = 1.5 * Math.log(safeTemperature) - bandGap / (2 * boltzmannEv * safeTemperature);

  // Intrinsic carrier populations span many orders of magnitude. A logarithmic
  // mapping preserves the material ordering while keeping the canvas readable.
  return Math.min(maxPairs, Math.max(0, Math.round((logCarrierProxy + 12) / 2.2)));
};
