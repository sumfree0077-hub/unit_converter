export type UnitCategoryId =
  | 'length'
  | 'mass'
  | 'area'
  | 'volume'
  | 'temperature'
  | 'speed'
  | 'time'
  | 'data'
  | 'pressure'
  | 'energy'
  | 'power'
  | 'angle';

export interface UnitDefinition {
  id: string;
  symbol: string;
  nameKo: string;
  nameEn: string;
  note?: string;
  /** Factor relative to category base unit (for linear units). */
  factor?: number;
  /** Custom conversion to base unit (for affine units like temperature). */
  toBase?: (val: number) => number;
  /** Custom conversion from base unit. */
  fromBase?: (val: number) => number;
}

export interface PresetConversion {
  label: string;
  value: number;
  fromUnitId: string;
  toUnitId: string;
}

export interface CategoryDefinition {
  id: UnitCategoryId;
  nameKo: string;
  nameEn: string;
  description: string;
  defaultFromId: string;
  defaultToId: string;
  defaultValue: string;
  units: UnitDefinition[];
  presets: PresetConversion[];
}

export const UNIT_CATEGORIES: CategoryDefinition[] = [
  {
    id: 'length',
    nameKo: '길이',
    nameEn: 'Length',
    description: '미터법(SI) 및 야드파운드법, 해상 거리 단위',
    defaultFromId: 'm',
    defaultToId: 'ft',
    defaultValue: '10',
    units: [
      { id: 'mm', symbol: 'mm', nameKo: '밀리미터', nameEn: 'Millimeter', factor: 0.001 },
      { id: 'cm', symbol: 'cm', nameKo: '센티미터', nameEn: 'Centimeter', factor: 0.01 },
      { id: 'm', symbol: 'm', nameKo: '미터', nameEn: 'Meter', factor: 1 },
      { id: 'km', symbol: 'km', nameKo: '킬로미터', nameEn: 'Kilometer', factor: 1000 },
      { id: 'in', symbol: 'in', nameKo: '인치', nameEn: 'Inch', factor: 0.0254 },
      { id: 'ft', symbol: 'ft', nameKo: '피트', nameEn: 'Foot', factor: 0.3048 },
      { id: 'yd', symbol: 'yd', nameKo: '야드', nameEn: 'Yard', factor: 0.9144 },
      { id: 'mi', symbol: 'mi', nameKo: '마일', nameEn: 'Mile', factor: 1609.344 },
      { id: 'nmi', symbol: 'nmi', nameKo: '해리', nameEn: 'Nautical Mile', factor: 1852 },
    ],
    presets: [
      { label: '1 in → cm', value: 1, fromUnitId: 'in', toUnitId: 'cm' },
      { label: '100 m → yd', value: 100, fromUnitId: 'm', toUnitId: 'yd' },
      { label: '1 mi → km', value: 1, fromUnitId: 'mi', toUnitId: 'km' },
      { label: '30,000 ft → km', value: 30000, fromUnitId: 'ft', toUnitId: 'km' },
    ],
  },
  {
    id: 'area',
    nameKo: '넓이 · 면적',
    nameEn: 'Area',
    description: '제곱미터, 부동산 평수, 토지 면적 단위',
    defaultFromId: 'pyeong',
    defaultToId: 'm2',
    defaultValue: '32',
    units: [
      { id: 'mm2', symbol: 'mm²', nameKo: '제곱밀리미터', nameEn: 'Square Millimeter', factor: 1e-6 },
      { id: 'cm2', symbol: 'cm²', nameKo: '제곱센티미터', nameEn: 'Square Centimeter', factor: 1e-4 },
      { id: 'm2', symbol: 'm²', nameKo: '제곱미터', nameEn: 'Square Meter', factor: 1 },
      { id: 'pyeong', symbol: '평', nameKo: '평', nameEn: 'Pyeong', note: '400/121 m² 법정 기준', factor: 400 / 121 },
      { id: 'a', symbol: 'a', nameKo: '아르', nameEn: 'Are', factor: 100 },
      { id: 'ha', symbol: 'ha', nameKo: '헥타르', nameEn: 'Hectare', factor: 10000 },
      { id: 'km2', symbol: 'km²', nameKo: '제곱킬로미터', nameEn: 'Square Kilometer', factor: 1000000 },
      { id: 'ft2', symbol: 'ft²', nameKo: '제곱피트', nameEn: 'Square Foot', factor: 0.09290304 },
      { id: 'acre', symbol: 'ac', nameKo: '에이커', nameEn: 'Acre', factor: 4046.8564224 },
    ],
    presets: [
      { label: '1 평 → m²', value: 1, fromUnitId: 'pyeong', toUnitId: 'm2' },
      { label: '84 m² → 평', value: 84, fromUnitId: 'm2', toUnitId: 'pyeong' },
      { label: '59 m² → 평', value: 59, fromUnitId: 'm2', toUnitId: 'pyeong' },
      { label: '1 ha → 평', value: 1, fromUnitId: 'ha', toUnitId: 'pyeong' },
    ],
  },
  {
    id: 'mass',
    nameKo: '무게 · 질량',
    nameEn: 'Mass',
    description: '킬로그램, 파운드, 귀금속 돈 및 근 단위',
    defaultFromId: 'kg',
    defaultToId: 'lb',
    defaultValue: '70',
    units: [
      { id: 'mg', symbol: 'mg', nameKo: '밀리그램', nameEn: 'Milligram', factor: 1e-6 },
      { id: 'g', symbol: 'g', nameKo: '그램', nameEn: 'Gram', factor: 0.001 },
      { id: 'kg', symbol: 'kg', nameKo: '킬로그램', nameEn: 'Kilogram', factor: 1 },
      { id: 't', symbol: 't', nameKo: '톤', nameEn: 'Metric Ton', factor: 1000 },
      { id: 'oz', symbol: 'oz', nameKo: '온스', nameEn: 'Ounce', factor: 0.028349523125 },
      { id: 'lb', symbol: 'lb', nameKo: '파운드', nameEn: 'Pound', factor: 0.45359237 },
      { id: 'don', symbol: '돈', nameKo: '돈', nameEn: 'Don', note: '3.75 g 기준', factor: 0.00375 },
      { id: 'geun', symbol: '근', nameKo: '근', nameEn: 'Geun', note: '600 g 기준', factor: 0.6 },
    ],
    presets: [
      { label: '1 lb → kg', value: 1, fromUnitId: 'lb', toUnitId: 'kg' },
      { label: '1 돈 → g', value: 1, fromUnitId: 'don', toUnitId: 'g' },
      { label: '1 근 → g', value: 1, fromUnitId: 'geun', toUnitId: 'g' },
      { label: '1 oz → g', value: 1, fromUnitId: 'oz', toUnitId: 'g' },
    ],
  },
  {
    id: 'temperature',
    nameKo: '온도',
    nameEn: 'Temperature',
    description: '섭씨, 화씨, 절대온도 켈빈 및 랭킨 눈금',
    defaultFromId: 'C',
    defaultToId: 'F',
    defaultValue: '25',
    units: [
      {
        id: 'C',
        symbol: '°C',
        nameKo: '섭씨',
        nameEn: 'Celsius',
        toBase: (v) => v,
        fromBase: (v) => v,
      },
      {
        id: 'F',
        symbol: '°F',
        nameKo: '화씨',
        nameEn: 'Fahrenheit',
        toBase: (v) => ((v - 32) * 5) / 9,
        fromBase: (v) => (v * 9) / 5 + 32,
      },
      {
        id: 'K',
        symbol: 'K',
        nameKo: '켈빈',
        nameEn: 'Kelvin',
        note: '절대온도',
        toBase: (v) => v - 273.15,
        fromBase: (v) => v + 273.15,
      },
      {
        id: 'R',
        symbol: '°R',
        nameKo: '랭킨',
        nameEn: 'Rankine',
        toBase: (v) => ((v - 491.67) * 5) / 9,
        fromBase: (v) => ((v + 273.15) * 9) / 5,
      },
    ],
    presets: [
      { label: '0 °C → °F', value: 0, fromUnitId: 'C', toUnitId: 'F' },
      { label: '36.5 °C → °F', value: 36.5, fromUnitId: 'C', toUnitId: 'F' },
      { label: '100 °C → K', value: 100, fromUnitId: 'C', toUnitId: 'K' },
      { label: '350 °F → °C', value: 350, fromUnitId: 'F', toUnitId: 'C' },
    ],
  },
  {
    id: 'volume',
    nameKo: '부피 · 용량',
    nameEn: 'Volume',
    description: '리터, 세제곱미터, 갤런 및 조리·계량 단위',
    defaultFromId: 'L',
    defaultToId: 'gal',
    defaultValue: '10',
    units: [
      { id: 'mL', symbol: 'mL', nameKo: '밀리리터', nameEn: 'Milliliter', factor: 0.001 },
      { id: 'L', symbol: 'L', nameKo: '리터', nameEn: 'Liter', factor: 1 },
      { id: 'm3', symbol: 'm³', nameKo: '세제곱미터', nameEn: 'Cubic Meter', factor: 1000 },
      { id: 'fl_oz', symbol: 'fl oz', nameKo: '액량 온스 (US)', nameEn: 'US Fluid Ounce', factor: 0.0295735295625 },
      { id: 'cup', symbol: 'cup', nameKo: '컵 (US)', nameEn: 'US Cup', note: '236.59 mL', factor: 0.2365882365 },
      { id: 'pt', symbol: 'pt', nameKo: '파인트 (US)', nameEn: 'US Pint', factor: 0.473176473 },
      { id: 'qt', symbol: 'qt', nameKo: '쿼트 (US)', nameEn: 'US Quart', factor: 0.946352946 },
      { id: 'gal', symbol: 'gal', nameKo: '갤런 (US)', nameEn: 'US Gallon', factor: 3.785411784 },
      { id: 'hop', symbol: '홉', nameKo: '홉', nameEn: 'Hop', note: '약 180.39 mL', factor: 0.1803906837 },
    ],
    presets: [
      { label: '1 gal → L', value: 1, fromUnitId: 'gal', toUnitId: 'L' },
      { label: '16 fl oz → mL', value: 16, fromUnitId: 'fl_oz', toUnitId: 'mL' },
      { label: '1 m³ → L', value: 1, fromUnitId: 'm3', toUnitId: 'L' },
      { label: '1 홉 → mL', value: 1, fromUnitId: 'hop', toUnitId: 'mL' },
    ],
  },
  {
    id: 'data',
    nameKo: '디지털 데이터',
    nameEn: 'Data Storage',
    description: '10진법(SI: KB·GB)과 2진법(IEC: KiB·GiB) 저장 용량',
    defaultFromId: 'GB',
    defaultToId: 'GiB',
    defaultValue: '512',
    units: [
      { id: 'bit', symbol: 'bit', nameKo: '비트', nameEn: 'Bit', factor: 0.125 },
      { id: 'B', symbol: 'B', nameKo: '바이트', nameEn: 'Byte', factor: 1 },
      { id: 'KB', symbol: 'KB', nameKo: '킬로바이트', nameEn: 'Kilobyte (10³)', factor: 1000 },
      { id: 'MB', symbol: 'MB', nameKo: '메가바이트', nameEn: 'Megabyte (10⁶)', factor: 1e6 },
      { id: 'GB', symbol: 'GB', nameKo: '기가바이트', nameEn: 'Gigabyte (10⁹)', factor: 1e9 },
      { id: 'TB', symbol: 'TB', nameKo: '테라바이트', nameEn: 'Terabyte (10¹²)', factor: 1e12 },
      { id: 'PB', symbol: 'PB', nameKo: '페타바이트', nameEn: 'Petabyte (10¹⁵)', factor: 1e15 },
      { id: 'KiB', symbol: 'KiB', nameKo: '키비바이트', nameEn: 'Kibibyte (2¹⁰)', factor: 1024 },
      { id: 'MiB', symbol: 'MiB', nameKo: '메비바이트', nameEn: 'Mebibyte (2²⁰)', factor: 1048576 },
      { id: 'GiB', symbol: 'GiB', nameKo: '기비바이트', nameEn: 'Gibibyte (2³⁰)', factor: 1073741824 },
      { id: 'TiB', symbol: 'TiB', nameKo: '테비바이트', nameEn: 'Tebibyte (2⁴⁰)', factor: 1099511627776 },
    ],
    presets: [
      { label: '1 TB → GiB', value: 1, fromUnitId: 'TB', toUnitId: 'GiB' },
      { label: '100 GB → MB', value: 100, fromUnitId: 'GB', toUnitId: 'MB' },
      { label: '16 GiB → GB', value: 16, fromUnitId: 'GiB', toUnitId: 'GB' },
      { label: '1 GB → bit', value: 1, fromUnitId: 'GB', toUnitId: 'bit' },
    ],
  },
  {
    id: 'speed',
    nameKo: '속도',
    nameEn: 'Speed',
    description: '초속·시속, 마일 퍼 아워, 항해 노트 및 마하',
    defaultFromId: 'kmh',
    defaultToId: 'mph',
    defaultValue: '100',
    units: [
      { id: 'mps', symbol: 'm/s', nameKo: '미터 매 초', nameEn: 'Meters per second', factor: 1 },
      { id: 'kmh', symbol: 'km/h', nameKo: '킬로미터 매 시', nameEn: 'Kilometers per hour', factor: 1 / 3.6 },
      { id: 'mph', symbol: 'mph', nameKo: '마일 매 시', nameEn: 'Miles per hour', factor: 0.44704 },
      { id: 'knot', symbol: 'kt', nameKo: '노트', nameEn: 'Knot', factor: 1852 / 3600 },
      { id: 'fps', symbol: 'ft/s', nameKo: '피트 매 초', nameEn: 'Feet per second', factor: 0.3048 },
      { id: 'mach', symbol: 'Mach', nameKo: '마하', nameEn: 'Mach (해면 15°C)', note: '340.29 m/s 기준', factor: 340.29 },
    ],
    presets: [
      { label: '100 km/h → mph', value: 100, fromUnitId: 'kmh', toUnitId: 'mph' },
      { label: '10 m/s → km/h', value: 10, fromUnitId: 'mps', toUnitId: 'kmh' },
      { label: '1 Mach → km/h', value: 1, fromUnitId: 'mach', toUnitId: 'kmh' },
      { label: '20 kt → km/h', value: 20, fromUnitId: 'knot', toUnitId: 'kmh' },
    ],
  },
  {
    id: 'time',
    nameKo: '시간',
    nameEn: 'Time',
    description: '밀리초부터 초, 분, 시, 일, 주, 평균 월·년',
    defaultFromId: 'h',
    defaultToId: 'min',
    defaultValue: '2.5',
    units: [
      { id: 'ms', symbol: 'ms', nameKo: '밀리초', nameEn: 'Millisecond', factor: 0.001 },
      { id: 's', symbol: 's', nameKo: '초', nameEn: 'Second', factor: 1 },
      { id: 'min', symbol: 'min', nameKo: '분', nameEn: 'Minute', factor: 60 },
      { id: 'h', symbol: 'h', nameKo: '시간', nameEn: 'Hour', factor: 3600 },
      { id: 'd', symbol: 'd', nameKo: '일', nameEn: 'Day', factor: 86400 },
      { id: 'wk', symbol: 'wk', nameKo: '주', nameEn: 'Week', factor: 604800 },
      { id: 'mo', symbol: 'mo', nameKo: '월 (평균)', nameEn: 'Month (avg)', note: '30.44일 기준', factor: 2629746 },
      { id: 'yr', symbol: 'yr', nameKo: '년 (그레고리력)', nameEn: 'Year', note: '365.2425일 기준', factor: 31556952 },
    ],
    presets: [
      { label: '1 d → s', value: 1, fromUnitId: 'd', toUnitId: 's' },
      { label: '1 yr → h', value: 1, fromUnitId: 'yr', toUnitId: 'h' },
      { label: '3600 s → h', value: 3600, fromUnitId: 's', toUnitId: 'h' },
      { label: '4 wk → d', value: 4, fromUnitId: 'wk', toUnitId: 'd' },
    ],
  },
  {
    id: 'pressure',
    nameKo: '압력',
    nameEn: 'Pressure',
    description: '파스칼, 바, 기압, 타이어 공기압(psi) 및 수은주',
    defaultFromId: 'psi',
    defaultToId: 'kPa',
    defaultValue: '36',
    units: [
      { id: 'Pa', symbol: 'Pa', nameKo: '파스칼', nameEn: 'Pascal', factor: 1 },
      { id: 'kPa', symbol: 'kPa', nameKo: '킬로파스칼', nameEn: 'Kilopascal', factor: 1000 },
      { id: 'MPa', symbol: 'MPa', nameKo: '메가파스칼', nameEn: 'Megapascal', factor: 1e6 },
      { id: 'bar', symbol: 'bar', nameKo: '바', nameEn: 'Bar', factor: 100000 },
      { id: 'atm', symbol: 'atm', nameKo: '표준 기압', nameEn: 'Atmosphere', factor: 101325 },
      { id: 'psi', symbol: 'psi', nameKo: '프사이', nameEn: 'Pound per sq in', factor: 6894.757293168 },
      { id: 'mmHg', symbol: 'mmHg', nameKo: '밀리미터 수은주', nameEn: 'Millimeter of mercury', factor: 133.322387415 },
      { id: 'kgf_cm2', symbol: 'kgf/cm²', nameKo: '킬로그램힘/cm²', nameEn: 'Kilogram-force/cm²', factor: 98066.5 },
    ],
    presets: [
      { label: '36 psi → kPa', value: 36, fromUnitId: 'psi', toUnitId: 'kPa' },
      { label: '1 atm → kPa', value: 1, fromUnitId: 'atm', toUnitId: 'kPa' },
      { label: '1 bar → psi', value: 1, fromUnitId: 'bar', toUnitId: 'psi' },
      { label: '120 mmHg → kPa', value: 120, fromUnitId: 'mmHg', toUnitId: 'kPa' },
    ],
  },
  {
    id: 'energy',
    nameKo: '에너지 · 일',
    nameEn: 'Energy',
    description: '줄, 칼로리·킬로칼로리, 전력량(kWh) 및 전자볼트',
    defaultFromId: 'kcal',
    defaultToId: 'kJ',
    defaultValue: '500',
    units: [
      { id: 'J', symbol: 'J', nameKo: '줄', nameEn: 'Joule', factor: 1 },
      { id: 'kJ', symbol: 'kJ', nameKo: '킬로줄', nameEn: 'Kilojoule', factor: 1000 },
      { id: 'cal', symbol: 'cal', nameKo: '칼로리', nameEn: 'Calorie (thermochemical)', factor: 4.184 },
      { id: 'kcal', symbol: 'kcal', nameKo: '킬로칼로리', nameEn: 'Kilocalorie', factor: 4184 },
      { id: 'Wh', symbol: 'Wh', nameKo: '와트시', nameEn: 'Watt-hour', factor: 3600 },
      { id: 'kWh', symbol: 'kWh', nameKo: '킬로와트시', nameEn: 'Kilowatt-hour', factor: 3600000 },
      { id: 'BTU', symbol: 'BTU', nameKo: '영국 열량 단위', nameEn: 'British Thermal Unit', factor: 1055.05585262 },
      { id: 'eV', symbol: 'eV', nameKo: '전자볼트', nameEn: 'Electronvolt', factor: 1.602176634e-19 },
    ],
    presets: [
      { label: '1 kcal → kJ', value: 1, fromUnitId: 'kcal', toUnitId: 'kJ' },
      { label: '1 kWh → kJ', value: 1, fromUnitId: 'kWh', toUnitId: 'kJ' },
      { label: '1000 BTU → kWh', value: 1000, fromUnitId: 'BTU', toUnitId: 'kWh' },
      { label: '2000 kcal → Wh', value: 2000, fromUnitId: 'kcal', toUnitId: 'Wh' },
    ],
  },
  {
    id: 'power',
    nameKo: '전력 · 일률',
    nameEn: 'Power',
    description: '와트, 킬로와트, 영미 마력(hp) 및 미터마력(PS)',
    defaultFromId: 'kW',
    defaultToId: 'hp',
    defaultValue: '150',
    units: [
      { id: 'W', symbol: 'W', nameKo: '와트', nameEn: 'Watt', factor: 1 },
      { id: 'kW', symbol: 'kW', nameKo: '킬로와트', nameEn: 'Kilowatt', factor: 1000 },
      { id: 'MW', symbol: 'MW', nameKo: '메가와트', nameEn: 'Megawatt', factor: 1e6 },
      { id: 'hp', symbol: 'hp', nameKo: '마력 (영미)', nameEn: 'Mechanical Horsepower', factor: 745.699871582 },
      { id: 'PS', symbol: 'PS', nameKo: '마력 (미터법)', nameEn: 'Metric Horsepower', factor: 735.49875 },
      { id: 'BTU_h', symbol: 'BTU/h', nameKo: 'BTU 매 시', nameEn: 'BTU per hour', factor: 1055.05585262 / 3600 },
    ],
    presets: [
      { label: '100 kW → hp', value: 100, fromUnitId: 'kW', toUnitId: 'hp' },
      { label: '200 PS → kW', value: 200, fromUnitId: 'PS', toUnitId: 'kW' },
      { label: '1 hp → W', value: 1, fromUnitId: 'hp', toUnitId: 'W' },
      { label: '9000 BTU/h → kW', value: 9000, fromUnitId: 'BTU_h', toUnitId: 'kW' },
    ],
  },
  {
    id: 'angle',
    nameKo: '각도',
    nameEn: 'Angle',
    description: '육십분법 도·분·초, 호도법 라디안 및 그레이드',
    defaultFromId: 'deg',
    defaultToId: 'rad',
    defaultValue: '180',
    units: [
      { id: 'deg', symbol: '°', nameKo: '도', nameEn: 'Degree', factor: 1 },
      { id: 'rad', symbol: 'rad', nameKo: '라디안', nameEn: 'Radian', factor: 180 / Math.PI },
      { id: 'grad', symbol: 'grad', nameKo: '그레이드', nameEn: 'Gradian', factor: 0.9 },
      { id: 'arcmin', symbol: '′', nameKo: '분', nameEn: 'Arcminute', factor: 1 / 60 },
      { id: 'arcsec', symbol: '″', nameKo: '초', nameEn: 'Arcsecond', factor: 1 / 3600 },
      { id: 'rev', symbol: 'rev', nameKo: '회전', nameEn: 'Revolution', factor: 360 },
    ],
    presets: [
      { label: '180 ° → rad', value: 180, fromUnitId: 'deg', toUnitId: 'rad' },
      { label: '1 rad → °', value: 1, fromUnitId: 'rad', toUnitId: 'deg' },
      { label: '90 ° → grad', value: 90, fromUnitId: 'deg', toUnitId: 'grad' },
      { label: '1 ° → ′', value: 1, fromUnitId: 'deg', toUnitId: 'arcmin' },
    ],
  },
];

export function getCategoryById(id: UnitCategoryId): CategoryDefinition {
  return UNIT_CATEGORIES.find((c) => c.id === id) ?? UNIT_CATEGORIES[0];
}

export function getUnitById(category: CategoryDefinition, unitId: string): UnitDefinition {
  return category.units.find((u) => u.id === unitId) ?? category.units[0];
}

export function convertValue(
  rawValue: number,
  fromUnit: UnitDefinition,
  toUnit: UnitDefinition
): number {
  if (!Number.isFinite(rawValue)) return NaN;
  if (fromUnit.id === toUnit.id) return rawValue;

  if (fromUnit.toBase && toUnit.fromBase) {
    const base = fromUnit.toBase(rawValue);
    return toUnit.fromBase(base);
  }

  if (fromUnit.factor !== undefined && toUnit.factor !== undefined) {
    const base = rawValue * fromUnit.factor;
    return base / toUnit.factor;
  }

  return NaN;
}

export type PrecisionMode = 'auto' | '2' | '4' | '6' | '8';

export function formatConvertedNumber(
  value: number,
  precision: PrecisionMode = 'auto',
  useGrouping = true
): string {
  if (!Number.isFinite(value)) return '—';
  if (Object.is(value, -0) || Math.abs(value) === 0) return '0';

  const abs = Math.abs(value);

  if (precision === 'auto') {
    if (abs >= 1e12 || (abs > 0 && abs < 1e-7)) {
      return value.toExponential(6).replace(/\.?0+e/, 'e');
    }
    const clean = Number(value.toPrecision(10));
    const maxFractionDigits = abs >= 1000 ? 4 : abs >= 1 ? 6 : 8;
    return new Intl.NumberFormat('en-US', {
      useGrouping,
      maximumFractionDigits: maxFractionDigits,
    }).format(clean);
  }

  const digits = Number(precision);
  if (abs >= 1e13 || (abs > 0 && abs < Math.pow(10, -digits))) {
    return value.toExponential(digits);
  }

  return new Intl.NumberFormat('en-US', {
    useGrouping,
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  }).format(value);
}

export function formatRawInputFromConversion(value: number): string {
  if (!Number.isFinite(value)) return '';
  if (Object.is(value, -0) || Math.abs(value) === 0) return '0';
  const abs = Math.abs(value);
  if (abs >= 1e12 || (abs > 0 && abs < 1e-8)) {
    return value.toExponential(6).replace(/\.?0+e/, 'e');
  }
  const clean = Number(value.toPrecision(10));
  return String(clean);
}

export function getFormulaText(
  category: CategoryDefinition,
  fromUnit: UnitDefinition,
  toUnit: UnitDefinition
): { primary: string; inverse: string } {
  if (fromUnit.id === toUnit.id) {
    return {
      primary: `1 ${fromUnit.symbol} = 1 ${toUnit.symbol}`,
      inverse: `동일 단위 변환`,
    };
  }

  if (category.id === 'temperature') {
    const key = `${fromUnit.id}->${toUnit.id}`;
    const map: Record<string, { primary: string; inverse: string }> = {
      'C->F': { primary: '°F = (°C × 9/5) + 32', inverse: '°C = (°F − 32) × 5/9' },
      'F->C': { primary: '°C = (°F − 32) × 5/9', inverse: '°F = (°C × 9/5) + 32' },
      'C->K': { primary: 'K = °C + 273.15', inverse: '°C = K − 273.15' },
      'K->C': { primary: '°C = K − 273.15', inverse: 'K = °C + 273.15' },
      'F->K': { primary: 'K = (°F − 32) × 5/9 + 273.15', inverse: '°F = (K − 273.15) × 9/5 + 32' },
      'K->F': { primary: '°F = (K − 273.15) × 9/5 + 32', inverse: 'K = (°F − 32) × 5/9 + 273.15' },
      'C->R': { primary: '°R = (°C + 273.15) × 9/5', inverse: '°C = (°R − 491.67) × 5/9' },
      'R->C': { primary: '°C = (°R − 491.67) × 5/9', inverse: '°R = (°C + 273.15) × 9/5' },
      'F->R': { primary: '°R = °F + 459.67', inverse: '°F = °R − 459.67' },
      'R->F': { primary: '°F = °R − 459.67', inverse: '°R = °F + 459.67' },
      'K->R': { primary: '°R = K × 9/5', inverse: 'K = °R × 5/9' },
      'R->K': { primary: 'K = °R × 5/9', inverse: '°R = K × 9/5' },
    };
    return map[key] ?? { primary: `${fromUnit.symbol} → ${toUnit.symbol}`, inverse: '' };
  }

  const forwardFactor = convertValue(1, fromUnit, toUnit);
  const reverseFactor = convertValue(1, toUnit, fromUnit);

  return {
    primary: `1 ${fromUnit.symbol} = ${formatConvertedNumber(forwardFactor, 'auto', true)} ${toUnit.symbol}`,
    inverse: `1 ${toUnit.symbol} = ${formatConvertedNumber(reverseFactor, 'auto', true)} ${fromUnit.symbol}`,
  };
}
