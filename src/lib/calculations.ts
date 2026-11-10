/**
 * Deterministic Calculation Engine — Section 7
 * Language models may propose formulas and explain results,
 * but this calculation engine executes all arithmetic deterministically.
 */

import { Calculation } from '../types/intelligence';

export const FORMULA_REGISTRY_VERSION = 'v1.2.0';

function roundTo(val: number, decimals = 4): number {
  const factor = Math.pow(10, decimals);
  return Math.round((val + Number.EPSILON) * factor) / factor;
}

function computeReproducibleHash(formulaId: string, version: string, inputs: Record<string, number | string>): string {
  const sortedKeys = Object.keys(inputs).sort();
  const canonical = `${formulaId}:${version}:` + sortedKeys.map((k) => `${k}=${inputs[k]}`).join('|');
  let hash = 2166136261;
  for (let i = 0; i < canonical.length; i++) {
    hash ^= canonical.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `calc-fnv1a-${(hash >>> 0).toString(16).padStart(8, '0')}`;
}

export interface CAGRInputs {
  projectId: string;
  beginningValue: number | null | undefined;
  endingValue: number | null | undefined;
  years: number | null | undefined;
  currency: string;
  period: string;
  geographicScope: string;
}

export function calculateCAGR(params: CAGRInputs): Calculation {
  const missing: string[] = [];
  if (params.beginningValue === null || params.beginningValue === undefined || Number.isNaN(params.beginningValue)) {
    missing.push('beginningValue');
  }
  if (params.endingValue === null || params.endingValue === undefined || Number.isNaN(params.endingValue)) {
    missing.push('endingValue');
  }
  if (params.years === null || params.years === undefined || Number.isNaN(params.years)) {
    missing.push('years');
  }

  const inputsRecord: Record<string, number | string> = {
    beginningValue: params.beginningValue ?? 'MISSING',
    endingValue: params.endingValue ?? 'MISSING',
    years: params.years ?? 'MISSING',
    currency: params.currency,
  };

  if (missing.length > 0) {
    return {
      id: `calc-cagr-${Date.now()}`,
      projectId: params.projectId,
      formulaId: 'CAGR',
      formulaName: 'Compound Annual Growth Rate (CAGR)',
      formulaVersion: FORMULA_REGISTRY_VERSION,
      expression: 'CAGR = (Ending Value / Beginning Value)^(1 / Number of Years) - 1',
      inputs: inputsRecord,
      outputs: { cagrDecimal: null, cagrPct: null },
      unit: '%',
      currency: params.currency,
      period: params.period,
      geographicScope: params.geographicScope,
      assumptions: ['Constant compound growth rate across the defined multi-year period'],
      missingInputs: missing,
      status: 'MISSING_INPUTS',
      executedAt: new Date().toISOString(),
      reproducibleHash: computeReproducibleHash('CAGR', FORMULA_REGISTRY_VERSION, inputsRecord),
    };
  }

  const beg = Number(params.beginningValue);
  const end = Number(params.endingValue);
  const yrs = Number(params.years);

  if (beg <= 0 || end < 0 || yrs <= 0) {
    return {
      id: `calc-cagr-${Date.now()}`,
      projectId: params.projectId,
      formulaId: 'CAGR',
      formulaName: 'Compound Annual Growth Rate (CAGR)',
      formulaVersion: FORMULA_REGISTRY_VERSION,
      expression: 'CAGR = (Ending Value / Beginning Value)^(1 / Number of Years) - 1',
      inputs: inputsRecord,
      outputs: { cagrDecimal: null, cagrPct: null },
      unit: '%',
      currency: params.currency,
      period: params.period,
      geographicScope: params.geographicScope,
      assumptions: ['Beginning value and years must be strictly positive (> 0)'],
      missingInputs: [],
      status: 'INVALID_DENOMINATOR',
      executedAt: new Date().toISOString(),
      reproducibleHash: computeReproducibleHash('CAGR', FORMULA_REGISTRY_VERSION, inputsRecord),
    };
  }

  const cagrDecimal = Math.pow(end / beg, 1 / yrs) - 1;
  const cagrPct = roundTo(cagrDecimal * 100, 2);

  return {
    id: `calc-cagr-${Date.now()}`,
    projectId: params.projectId,
    formulaId: 'CAGR',
    formulaName: 'Compound Annual Growth Rate (CAGR)',
    formulaVersion: FORMULA_REGISTRY_VERSION,
    expression: 'CAGR = (Ending Value / Beginning Value)^(1 / Number of Years) - 1',
    inputs: inputsRecord,
    outputs: {
      cagrDecimal: roundTo(cagrDecimal, 6),
      cagrPct,
      totalMultiple: roundTo(end / beg, 3),
    },
    unit: '%',
    currency: params.currency,
    period: params.period,
    geographicScope: params.geographicScope,
    assumptions: [`Compounded annually over ${yrs} years in ${params.currency} without currency conversion`],
    missingInputs: [],
    status: 'VALID',
    executedAt: new Date().toISOString(),
    reproducibleHash: computeReproducibleHash('CAGR', FORMULA_REGISTRY_VERSION, inputsRecord),
  };
}

export interface ContributionMarginInputs {
  projectId: string;
  revenue: number | null | undefined;
  variableCosts: number | null | undefined;
  currency: string;
  period: string;
  geographicScope: string;
}

export function calculateContributionMargin(params: ContributionMarginInputs): Calculation {
  const missing: string[] = [];
  if (params.revenue === null || params.revenue === undefined || Number.isNaN(params.revenue)) {
    missing.push('revenue');
  }
  if (params.variableCosts === null || params.variableCosts === undefined || Number.isNaN(params.variableCosts)) {
    missing.push('variableCosts');
  }

  const inputsRecord: Record<string, number | string> = {
    revenue: params.revenue ?? 'MISSING',
    variableCosts: params.variableCosts ?? 'MISSING',
    currency: params.currency,
  };

  if (missing.length > 0) {
    return {
      id: `calc-cm-${Date.now()}`,
      projectId: params.projectId,
      formulaId: 'CONTRIBUTION_MARGIN',
      formulaName: 'Contribution Margin & Ratio',
      formulaVersion: FORMULA_REGISTRY_VERSION,
      expression: 'CM = Revenue - Variable Costs; CM Ratio = CM / Revenue',
      inputs: inputsRecord,
      outputs: { contributionMargin: null, contributionMarginRatioPct: null },
      unit: params.currency,
      currency: params.currency,
      period: params.period,
      geographicScope: params.geographicScope,
      assumptions: [],
      missingInputs: missing,
      status: 'MISSING_INPUTS',
      executedAt: new Date().toISOString(),
      reproducibleHash: computeReproducibleHash('CONTRIBUTION_MARGIN', FORMULA_REGISTRY_VERSION, inputsRecord),
    };
  }

  const rev = Number(params.revenue);
  const varCost = Number(params.variableCosts);

  if (rev <= 0) {
    return {
      id: `calc-cm-${Date.now()}`,
      projectId: params.projectId,
      formulaId: 'CONTRIBUTION_MARGIN',
      formulaName: 'Contribution Margin & Ratio',
      formulaVersion: FORMULA_REGISTRY_VERSION,
      expression: 'CM = Revenue - Variable Costs; CM Ratio = CM / Revenue',
      inputs: inputsRecord,
      outputs: { contributionMargin: roundTo(rev - varCost, 2), contributionMarginRatioPct: null },
      unit: params.currency,
      currency: params.currency,
      period: params.period,
      geographicScope: params.geographicScope,
      assumptions: ['Revenue must be > 0 to compute Contribution Margin Ratio'],
      missingInputs: [],
      status: 'INVALID_DENOMINATOR',
      executedAt: new Date().toISOString(),
      reproducibleHash: computeReproducibleHash('CONTRIBUTION_MARGIN', FORMULA_REGISTRY_VERSION, inputsRecord),
    };
  }

  const cm = roundTo(rev - varCost, 2);
  const cmRatioPct = roundTo((cm / rev) * 100, 2);

  return {
    id: `calc-cm-${Date.now()}`,
    projectId: params.projectId,
    formulaId: 'CONTRIBUTION_MARGIN',
    formulaName: 'Contribution Margin & Ratio',
    formulaVersion: FORMULA_REGISTRY_VERSION,
    expression: 'CM = Revenue - Variable Costs; CM Ratio = CM / Revenue',
    inputs: inputsRecord,
    outputs: {
      contributionMargin: cm,
      contributionMarginRatioDecimal: roundTo(cm / rev, 4),
      contributionMarginRatioPct: cmRatioPct,
    },
    unit: params.currency,
    currency: params.currency,
    period: params.period,
    geographicScope: params.geographicScope,
    assumptions: [`Variable costs include direct COGS, payment processing, and variable cloud/delivery costs in ${params.period}`],
    missingInputs: [],
    status: 'VALID',
    executedAt: new Date().toISOString(),
    reproducibleHash: computeReproducibleHash('CONTRIBUTION_MARGIN', FORMULA_REGISTRY_VERSION, inputsRecord),
  };
}

export interface BreakEvenInputs {
  projectId: string;
  fixedCosts: number | null | undefined;
  unitPrice: number | null | undefined;
  unitVariableCost: number | null | undefined;
  currency: string;
  period: string;
  geographicScope: string;
}

export function calculateBreakEvenUnits(params: BreakEvenInputs): Calculation {
  const missing: string[] = [];
  if (params.fixedCosts === null || params.fixedCosts === undefined || Number.isNaN(params.fixedCosts)) {
    missing.push('fixedCosts');
  }
  if (params.unitPrice === null || params.unitPrice === undefined || Number.isNaN(params.unitPrice)) {
    missing.push('unitPrice');
  }
  if (params.unitVariableCost === null || params.unitVariableCost === undefined || Number.isNaN(params.unitVariableCost)) {
    missing.push('unitVariableCost');
  }

  const inputsRecord: Record<string, number | string> = {
    fixedCosts: params.fixedCosts ?? 'MISSING',
    unitPrice: params.unitPrice ?? 'MISSING',
    unitVariableCost: params.unitVariableCost ?? 'MISSING',
    currency: params.currency,
  };

  if (missing.length > 0) {
    return {
      id: `calc-be-${Date.now()}`,
      projectId: params.projectId,
      formulaId: 'BREAK_EVEN_UNITS',
      formulaName: 'Break-Even Volume & Revenue',
      formulaVersion: FORMULA_REGISTRY_VERSION,
      expression: 'Break-Even Units = Fixed Costs / (Unit Price - Unit Variable Cost)',
      inputs: inputsRecord,
      outputs: { breakEvenUnits: null, breakEvenRevenue: null },
      unit: 'units',
      currency: params.currency,
      period: params.period,
      geographicScope: params.geographicScope,
      assumptions: [],
      missingInputs: missing,
      status: 'MISSING_INPUTS',
      executedAt: new Date().toISOString(),
      reproducibleHash: computeReproducibleHash('BREAK_EVEN_UNITS', FORMULA_REGISTRY_VERSION, inputsRecord),
    };
  }

  const fixed = Number(params.fixedCosts);
  const price = Number(params.unitPrice);
  const varUnit = Number(params.unitVariableCost);
  const cmPerUnit = roundTo(price - varUnit, 4);

  if (fixed < 0 || cmPerUnit <= 0) {
    return {
      id: `calc-be-${Date.now()}`,
      projectId: params.projectId,
      formulaId: 'BREAK_EVEN_UNITS',
      formulaName: 'Break-Even Volume & Revenue',
      formulaVersion: FORMULA_REGISTRY_VERSION,
      expression: 'Break-Even Units = Fixed Costs / (Unit Price - Unit Variable Cost)',
      inputs: inputsRecord,
      outputs: { contributionMarginPerUnit: cmPerUnit, breakEvenUnits: null, breakEvenRevenue: null },
      unit: 'units',
      currency: params.currency,
      period: params.period,
      geographicScope: params.geographicScope,
      assumptions: ['Requires positive Contribution Margin per unit (Unit Price > Unit Variable Cost)'],
      missingInputs: [],
      status: 'INVALID_DENOMINATOR',
      executedAt: new Date().toISOString(),
      reproducibleHash: computeReproducibleHash('BREAK_EVEN_UNITS', FORMULA_REGISTRY_VERSION, inputsRecord),
    };
  }

  const breakEvenUnitsExact = fixed / cmPerUnit;
  const breakEvenUnitsCeil = Math.ceil(breakEvenUnitsExact);
  const breakEvenRevenue = roundTo(breakEvenUnitsExact * price, 2);

  return {
    id: `calc-be-${Date.now()}`,
    projectId: params.projectId,
    formulaId: 'BREAK_EVEN_UNITS',
    formulaName: 'Break-Even Volume & Revenue',
    formulaVersion: FORMULA_REGISTRY_VERSION,
    expression: 'Break-Even Units = Fixed Costs / (Unit Price - Unit Variable Cost)',
    inputs: inputsRecord,
    outputs: {
      contributionMarginPerUnit: roundTo(cmPerUnit, 2),
      breakEvenUnitsExact: roundTo(breakEvenUnitsExact, 2),
      breakEvenUnitsWhole: breakEvenUnitsCeil,
      breakEvenRevenue,
    },
    unit: 'units',
    currency: params.currency,
    period: params.period,
    geographicScope: params.geographicScope,
    assumptions: [`Fixed costs and unit economics measured over identical period (${params.period}) in ${params.currency}`],
    missingInputs: [],
    status: 'VALID',
    executedAt: new Date().toISOString(),
    reproducibleHash: computeReproducibleHash('BREAK_EVEN_UNITS', FORMULA_REGISTRY_VERSION, inputsRecord),
  };
}

export interface UnitEconomicsInputs {
  projectId: string;
  arpaMonthly: number | null | undefined;
  grossMarginDecimal: number | null | undefined; // e.g. 0.78 for 78%
  monthlyChurnDecimal: number | null | undefined; // e.g. 0.015 for 1.5%
  cac: number | null | undefined;
  currency: string;
  period: string;
  geographicScope: string;
}

export function calculateUnitEconomics(params: UnitEconomicsInputs): Calculation {
  const missing: string[] = [];
  if (params.arpaMonthly === null || params.arpaMonthly === undefined) missing.push('arpaMonthly');
  if (params.grossMarginDecimal === null || params.grossMarginDecimal === undefined) missing.push('grossMarginDecimal');
  if (params.monthlyChurnDecimal === null || params.monthlyChurnDecimal === undefined) missing.push('monthlyChurnDecimal');
  if (params.cac === null || params.cac === undefined) missing.push('cac');

  const inputsRecord: Record<string, number | string> = {
    arpaMonthly: params.arpaMonthly ?? 'MISSING',
    grossMarginDecimal: params.grossMarginDecimal ?? 'MISSING',
    monthlyChurnDecimal: params.monthlyChurnDecimal ?? 'MISSING',
    cac: params.cac ?? 'MISSING',
    currency: params.currency,
  };

  if (missing.length > 0) {
    return {
      id: `calc-ue-${Date.now()}`,
      projectId: params.projectId,
      formulaId: 'UNIT_ECONOMICS',
      formulaName: 'Customer Unit Economics (LTV, CAC, Payback)',
      formulaVersion: FORMULA_REGISTRY_VERSION,
      expression: 'LTV = (ARPA * Gross Margin) / Monthly Churn; Payback = CAC / (ARPA * Gross Margin)',
      inputs: inputsRecord,
      outputs: { ltv: null, ltvToCacRatio: null, paybackMonths: null },
      unit: params.currency,
      currency: params.currency,
      period: params.period,
      geographicScope: params.geographicScope,
      assumptions: [],
      missingInputs: missing,
      status: 'MISSING_INPUTS',
      executedAt: new Date().toISOString(),
      reproducibleHash: computeReproducibleHash('UNIT_ECONOMICS', FORMULA_REGISTRY_VERSION, inputsRecord),
    };
  }

  const arpa = Number(params.arpaMonthly);
  const gm = Number(params.grossMarginDecimal);
  const churn = Number(params.monthlyChurnDecimal);
  const cac = Number(params.cac);

  if (arpa <= 0 || gm <= 0 || gm > 1 || churn <= 0 || churn >= 1 || cac <= 0) {
    return {
      id: `calc-ue-${Date.now()}`,
      projectId: params.projectId,
      formulaId: 'UNIT_ECONOMICS',
      formulaName: 'Customer Unit Economics (LTV, CAC, Payback)',
      formulaVersion: FORMULA_REGISTRY_VERSION,
      expression: 'LTV = (ARPA * Gross Margin) / Monthly Churn; Payback = CAC / (ARPA * Gross Margin)',
      inputs: inputsRecord,
      outputs: { ltv: null, ltvToCacRatio: null, paybackMonths: null },
      unit: params.currency,
      currency: params.currency,
      period: params.period,
      geographicScope: params.geographicScope,
      assumptions: ['Gross margin and monthly churn must be valid decimals in (0, 1); ARPA and CAC must be > 0'],
      missingInputs: [],
      status: 'INVALID_DENOMINATOR',
      executedAt: new Date().toISOString(),
      reproducibleHash: computeReproducibleHash('UNIT_ECONOMICS', FORMULA_REGISTRY_VERSION, inputsRecord),
    };
  }

  const monthlyGrossContribution = arpa * gm;
  const ltv = roundTo(monthlyGrossContribution / churn, 2);
  const ltvToCacRatio = roundTo(ltv / cac, 2);
  const paybackMonths = roundTo(cac / monthlyGrossContribution, 1);

  return {
    id: `calc-ue-${Date.now()}`,
    projectId: params.projectId,
    formulaId: 'UNIT_ECONOMICS',
    formulaName: 'Customer Unit Economics (LTV, CAC, Payback)',
    formulaVersion: FORMULA_REGISTRY_VERSION,
    expression: 'LTV = (ARPA * Gross Margin) / Monthly Churn; Payback = CAC / (ARPA * Gross Margin)',
    inputs: inputsRecord,
    outputs: {
      monthlyGrossContribution: roundTo(monthlyGrossContribution, 2),
      ltv,
      ltvToCacRatio,
      paybackMonths,
      impliedCustomerLifetimeMonths: roundTo(1 / churn, 1),
    },
    unit: params.currency,
    currency: params.currency,
    period: params.period,
    geographicScope: params.geographicScope,
    assumptions: [
      `Steady-state monthly logo churn of ${(churn * 100).toFixed(2)}%`,
      `Gross margin of ${(gm * 100).toFixed(1)}% applied before S&M and G&A`,
    ],
    missingInputs: [],
    status: 'VALID',
    executedAt: new Date().toISOString(),
    reproducibleHash: computeReproducibleHash('UNIT_ECONOMICS', FORMULA_REGISTRY_VERSION, inputsRecord),
  };
}

export interface MarketSizingInputs {
  projectId: string;
  totalCustomerPopulation: number | null | undefined;
  averageAnnualContractValue: number | null | undefined;
  serviceableSegmentSharePct: number | null | undefined; // 0-100
  obtainableCaptureSharePct: number | null | undefined; // 0-100 of SAM
  currency: string;
  period: string;
  geographicScope: string;
  customerSegmentDefinition: string;
}

export function calculateMarketSizing(params: MarketSizingInputs): Calculation {
  const missing: string[] = [];
  if (params.totalCustomerPopulation === null || params.totalCustomerPopulation === undefined) {
    missing.push('totalCustomerPopulation');
  }
  if (params.averageAnnualContractValue === null || params.averageAnnualContractValue === undefined) {
    missing.push('averageAnnualContractValue');
  }
  if (params.serviceableSegmentSharePct === null || params.serviceableSegmentSharePct === undefined) {
    missing.push('serviceableSegmentSharePct');
  }
  if (params.obtainableCaptureSharePct === null || params.obtainableCaptureSharePct === undefined) {
    missing.push('obtainableCaptureSharePct');
  }

  const inputsRecord: Record<string, number | string> = {
    totalCustomerPopulation: params.totalCustomerPopulation ?? 'MISSING',
    averageAnnualContractValue: params.averageAnnualContractValue ?? 'MISSING',
    serviceableSegmentSharePct: params.serviceableSegmentSharePct ?? 'MISSING',
    obtainableCaptureSharePct: params.obtainableCaptureSharePct ?? 'MISSING',
    customerSegmentDefinition: params.customerSegmentDefinition,
    currency: params.currency,
  };

  if (missing.length > 0) {
    return {
      id: `calc-mkt-${Date.now()}`,
      projectId: params.projectId,
      formulaId: 'TAM_SAM_SOM',
      formulaName: 'Bottom-Up Market Sizing (TAM / SAM / SOM)',
      formulaVersion: FORMULA_REGISTRY_VERSION,
      expression: 'TAM = N * ACV; SAM = TAM * Serviceable%; SOM = SAM * Obtainable%',
      inputs: inputsRecord,
      outputs: { TAM: null, SAM: null, SOM: null },
      unit: params.currency,
      currency: params.currency,
      period: params.period,
      geographicScope: params.geographicScope,
      assumptions: [],
      missingInputs: missing,
      status: 'MISSING_INPUTS',
      executedAt: new Date().toISOString(),
      reproducibleHash: computeReproducibleHash('TAM_SAM_SOM', FORMULA_REGISTRY_VERSION, inputsRecord),
    };
  }

  const pop = Number(params.totalCustomerPopulation);
  const acv = Number(params.averageAnnualContractValue);
  const samPct = Number(params.serviceableSegmentSharePct);
  const somPct = Number(params.obtainableCaptureSharePct);

  if (pop <= 0 || acv <= 0 || samPct <= 0 || samPct > 100 || somPct <= 0 || somPct > 100) {
    return {
      id: `calc-mkt-${Date.now()}`,
      projectId: params.projectId,
      formulaId: 'TAM_SAM_SOM',
      formulaName: 'Bottom-Up Market Sizing (TAM / SAM / SOM)',
      formulaVersion: FORMULA_REGISTRY_VERSION,
      expression: 'TAM = N * ACV; SAM = TAM * Serviceable%; SOM = SAM * Obtainable%',
      inputs: inputsRecord,
      outputs: { TAM: null, SAM: null, SOM: null },
      unit: params.currency,
      currency: params.currency,
      period: params.period,
      geographicScope: params.geographicScope,
      assumptions: ['Customer population and ACV must be > 0; percentage shares must be in (0, 100]'],
      missingInputs: [],
      status: 'INVALID_DENOMINATOR',
      executedAt: new Date().toISOString(),
      reproducibleHash: computeReproducibleHash('TAM_SAM_SOM', FORMULA_REGISTRY_VERSION, inputsRecord),
    };
  }

  const tam = roundTo(pop * acv, 2);
  const sam = roundTo(tam * (samPct / 100), 2);
  const som = roundTo(sam * (somPct / 100), 2);

  return {
    id: `calc-mkt-${Date.now()}`,
    projectId: params.projectId,
    formulaId: 'TAM_SAM_SOM',
    formulaName: 'Bottom-Up Market Sizing (TAM / SAM / SOM)',
    formulaVersion: FORMULA_REGISTRY_VERSION,
    expression: 'TAM = N * ACV; SAM = TAM * Serviceable%; SOM = SAM * Obtainable%',
    inputs: inputsRecord,
    outputs: {
      TAM: tam,
      SAM: sam,
      SOM: som,
      serviceableCustomers: Math.round(pop * (samPct / 100)),
      targetObtainableCustomers: Math.round(pop * (samPct / 100) * (somPct / 100)),
    },
    unit: params.currency,
    currency: params.currency,
    period: params.period,
    geographicScope: params.geographicScope,
    assumptions: [
      `Defined population: ${pop.toLocaleString()} organizations matching "${params.customerSegmentDefinition}" in ${params.geographicScope}`,
      `Annual spend per customer: ${params.currency} ${acv.toLocaleString()}`,
      `SAM constrained to ${samPct}% of total population matching current product architecture & regulatory compliance`,
      `SOM bounded to ${somPct}% realistic 36-month capture of SAM (prevents misrepresenting total market revenue as company SOM)`,
    ],
    missingInputs: [],
    status: 'VALID',
    executedAt: new Date().toISOString(),
    reproducibleHash: computeReproducibleHash('TAM_SAM_SOM', FORMULA_REGISTRY_VERSION, inputsRecord),
  };
}

export interface MarketShareInputs {
  projectId: string;
  companyRevenue: number | null | undefined;
  totalMarketRevenue: number | null | undefined;
  companyCurrency: string;
  marketCurrency: string;
  companyPeriod: string;
  marketPeriod: string;
  companyGeography: string;
  marketGeography: string;
}

export function calculateMarketShare(params: MarketShareInputs): Calculation {
  const inputsRecord: Record<string, number | string> = {
    companyRevenue: params.companyRevenue ?? 'MISSING',
    totalMarketRevenue: params.totalMarketRevenue ?? 'MISSING',
    companyCurrency: params.companyCurrency,
    marketCurrency: params.marketCurrency,
    companyPeriod: params.companyPeriod,
    marketPeriod: params.marketPeriod,
    companyGeography: params.companyGeography,
    marketGeography: params.marketGeography,
  };

  if (
    params.companyCurrency !== params.marketCurrency ||
    params.companyPeriod !== params.marketPeriod ||
    params.companyGeography !== params.marketGeography
  ) {
    return {
      id: `calc-ms-${Date.now()}`,
      projectId: params.projectId,
      formulaId: 'MARKET_SHARE',
      formulaName: 'Market Share Calculation',
      formulaVersion: FORMULA_REGISTRY_VERSION,
      expression: 'Market Share = Company Relevant Sales / Total Defined Market Sales',
      inputs: inputsRecord,
      outputs: { marketSharePct: null },
      unit: '%',
      currency: params.companyCurrency,
      period: params.companyPeriod,
      geographicScope: params.companyGeography,
      assumptions: [
        'Blocked: Incompatible currency, reporting period, or geography between company revenue and market denominator. Silent currency conversion is prohibited.',
      ],
      missingInputs: [],
      status: 'SCOPE_MISMATCH',
      executedAt: new Date().toISOString(),
      reproducibleHash: computeReproducibleHash('MARKET_SHARE', FORMULA_REGISTRY_VERSION, inputsRecord),
    };
  }

  if (
    params.companyRevenue === null ||
    params.companyRevenue === undefined ||
    params.totalMarketRevenue === null ||
    params.totalMarketRevenue === undefined
  ) {
    return {
      id: `calc-ms-${Date.now()}`,
      projectId: params.projectId,
      formulaId: 'MARKET_SHARE',
      formulaName: 'Market Share Calculation',
      formulaVersion: FORMULA_REGISTRY_VERSION,
      expression: 'Market Share = Company Relevant Sales / Total Defined Market Sales',
      inputs: inputsRecord,
      outputs: { marketSharePct: null },
      unit: '%',
      currency: params.companyCurrency,
      period: params.companyPeriod,
      geographicScope: params.companyGeography,
      assumptions: [],
      missingInputs: ['companyRevenue', 'totalMarketRevenue'].filter(
        (k) => params[k as keyof MarketShareInputs] === null || params[k as keyof MarketShareInputs] === undefined
      ),
      status: 'MISSING_INPUTS',
      executedAt: new Date().toISOString(),
      reproducibleHash: computeReproducibleHash('MARKET_SHARE', FORMULA_REGISTRY_VERSION, inputsRecord),
    };
  }

  const compRev = Number(params.companyRevenue);
  const mktRev = Number(params.totalMarketRevenue);

  if (compRev < 0 || mktRev <= 0 || compRev > mktRev) {
    return {
      id: `calc-ms-${Date.now()}`,
      projectId: params.projectId,
      formulaId: 'MARKET_SHARE',
      formulaName: 'Market Share Calculation',
      formulaVersion: FORMULA_REGISTRY_VERSION,
      expression: 'Market Share = Company Relevant Sales / Total Defined Market Sales',
      inputs: inputsRecord,
      outputs: { marketSharePct: null },
      unit: '%',
      currency: params.companyCurrency,
      period: params.companyPeriod,
      geographicScope: params.companyGeography,
      assumptions: ['Total market sales must be > 0 and >= company sales in the defined segment'],
      missingInputs: [],
      status: 'INVALID_DENOMINATOR',
      executedAt: new Date().toISOString(),
      reproducibleHash: computeReproducibleHash('MARKET_SHARE', FORMULA_REGISTRY_VERSION, inputsRecord),
    };
  }

  const sharePct = roundTo((compRev / mktRev) * 100, 2);

  return {
    id: `calc-ms-${Date.now()}`,
    projectId: params.projectId,
    formulaId: 'MARKET_SHARE',
    formulaName: 'Market Share Calculation',
    formulaVersion: FORMULA_REGISTRY_VERSION,
    expression: 'Market Share = Company Relevant Sales / Total Defined Market Sales',
    inputs: inputsRecord,
    outputs: {
      marketShareDecimal: roundTo(compRev / mktRev, 5),
      marketSharePct: sharePct,
    },
    unit: '%',
    currency: params.companyCurrency,
    period: params.companyPeriod,
    geographicScope: params.companyGeography,
    assumptions: [`Aligned currency (${params.companyCurrency}), period (${params.companyPeriod}), and geography (${params.companyGeography})`],
    missingInputs: [],
    status: 'VALID',
    executedAt: new Date().toISOString(),
    reproducibleHash: computeReproducibleHash('MARKET_SHARE', FORMULA_REGISTRY_VERSION, inputsRecord),
  };
}

export interface ScenarioSensitivityInputs {
  projectId: string;
  baseRevenue: number;
  baseGrowthRatePct: number;
  baseOperatingMarginPct: number;
  years: number;
  currency: string;
  period: string;
  geographicScope: string;
}

export function calculateScenarioSensitivity(params: ScenarioSensitivityInputs): Calculation {
  const inputsRecord: Record<string, number | string> = {
    baseRevenue: params.baseRevenue,
    baseGrowthRatePct: params.baseGrowthRatePct,
    baseOperatingMarginPct: params.baseOperatingMarginPct,
    years: params.years,
    currency: params.currency,
  };

  const gBase = params.baseGrowthRatePct / 100;
  const mBase = params.baseOperatingMarginPct / 100;

  const gDown = Math.max(-0.2, gBase - 0.08);
  const mDown = Math.max(-0.3, mBase - 0.06);

  const gUp = gBase + 0.08;
  const mUp = Math.min(0.65, mBase + 0.06);

  const revDown = roundTo(params.baseRevenue * Math.pow(1 + gDown, params.years), 2);
  const ebitDown = roundTo(revDown * mDown, 2);

  const revBase = roundTo(params.baseRevenue * Math.pow(1 + gBase, params.years), 2);
  const ebitBase = roundTo(revBase * mBase, 2);

  const revUp = roundTo(params.baseRevenue * Math.pow(1 + gUp, params.years), 2);
  const ebitUp = roundTo(revUp * mUp, 2);

  const growthSteps = [
    roundTo((gBase - 0.08) * 100, 1),
    roundTo((gBase - 0.04) * 100, 1),
    roundTo(gBase * 100, 1),
    roundTo((gBase + 0.04) * 100, 1),
    roundTo((gBase + 0.08) * 100, 1),
  ];
  const marginSteps = [
    roundTo((mBase - 0.06) * 100, 1),
    roundTo((mBase - 0.03) * 100, 1),
    roundTo(mBase * 100, 1),
    roundTo((mBase + 0.03) * 100, 1),
    roundTo((mBase + 0.06) * 100, 1),
  ];

  const grid: { x: number; y: number; outcome: number }[] = [];
  for (const gx of growthSteps) {
    for (const my of marginSteps) {
      const projRev = params.baseRevenue * Math.pow(1 + gx / 100, params.years);
      const projEbit = roundTo(projRev * (my / 100), 2);
      grid.push({ x: gx, y: my, outcome: projEbit });
    }
  }

  return {
    id: `calc-scen-${Date.now()}`,
    projectId: params.projectId,
    formulaId: 'SCENARIO_SENSITIVITY',
    formulaName: `${params.years}-Year Scenario & Sensitivity Matrix (Conditional What-If Analysis, Not Forecast)`,
    formulaVersion: FORMULA_REGISTRY_VERSION,
    expression: 'Projected EBIT = (Base Revenue * (1 + Growth)^Years) * Operating Margin',
    inputs: inputsRecord,
    outputs: {
      downsideRevenue: revDown,
      downsideEbit: ebitDown,
      baseRevenueProjected: revBase,
      baseEbit: ebitBase,
      upsideRevenue: revUp,
      upsideEbit: ebitUp,
    },
    unit: params.currency,
    currency: params.currency,
    period: params.period,
    geographicScope: params.geographicScope,
    assumptions: [
      'Scenarios represent structured sensitivity cases (Downside: -800bps growth / -600bps margin; Upside: +800bps growth / +600bps margin), not unconditional point forecasts.',
    ],
    missingInputs: [],
    status: 'VALID',
    sensitivityMatrix: {
      variableX: 'Annual Revenue Growth (%)',
      variableY: 'Operating Margin (%)',
      xValues: growthSteps,
      yValues: marginSteps,
      grid,
    },
    scenarios: {
      downside: {
        label: 'Downside Case (Macro Compression & Churn Spike)',
        assumptions: `${(gDown * 100).toFixed(1)}% CAGR, ${(mDown * 100).toFixed(1)}% Operating Margin`,
        primaryMetric: revDown,
        netOutcome: ebitDown,
      },
      base: {
        label: 'Base Case (Current Trajectory)',
        assumptions: `${(gBase * 100).toFixed(1)}% CAGR, ${(mBase * 100).toFixed(1)}% Operating Margin`,
        primaryMetric: revBase,
        netOutcome: ebitBase,
      },
      upside: {
        label: 'Upside Case (Enterprise Expansion & Margin Leverage)',
        assumptions: `${(gUp * 100).toFixed(1)}% CAGR, ${(mUp * 100).toFixed(1)}% Operating Margin`,
        primaryMetric: revUp,
        netOutcome: ebitUp,
      },
    },
    executedAt: new Date().toISOString(),
    reproducibleHash: computeReproducibleHash('SCENARIO_SENSITIVITY', FORMULA_REGISTRY_VERSION, inputsRecord),
  };
}

export interface InferenceCostInputs {
  projectId: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  cachedInputTokens?: number;
  retryCount?: number;
  toolInvocationCount?: number;
}

export const MODEL_PRICING_PER_1M_TOKENS: Record<
  string,
  { inputUsd: number; cachedInputUsd: number; outputUsd: number; toolCallFeeUsd: number }
> = {
  'deterministic-engine': { inputUsd: 0, cachedInputUsd: 0, outputUsd: 0, toolCallFeeUsd: 0 },
  'gemini-3.1-flash-lite': { inputUsd: 0.075, cachedInputUsd: 0.01875, outputUsd: 0.30, toolCallFeeUsd: 0.0005 },
  'gemini-3.8-flash': { inputUsd: 0.15, cachedInputUsd: 0.0375, outputUsd: 0.60, toolCallFeeUsd: 0.001 },
  'gemini-4-argon': { inputUsd: 1.25, cachedInputUsd: 0.3125, outputUsd: 5.00, toolCallFeeUsd: 0.002 },
};

export function calculateInferenceCost(params: InferenceCostInputs): Calculation {
  const pricing = MODEL_PRICING_PER_1M_TOKENS[params.model] || MODEL_PRICING_PER_1M_TOKENS['gemini-3.8-flash'];
  const cached = Math.max(0, params.cachedInputTokens || 0);
  const uncachedInput = Math.max(0, params.inputTokens - cached);
  const retries = Math.max(0, params.retryCount || 0);
  const tools = Math.max(0, params.toolInvocationCount || 0);

  const retryMultiplier = 1 + retries * 0.35; // Retries incur additional token spend
  const inputCost = ((uncachedInput / 1_000_000) * pricing.inputUsd + (cached / 1_000_000) * pricing.cachedInputUsd) * retryMultiplier;
  const outputCost = (params.outputTokens / 1_000_000) * pricing.outputUsd * retryMultiplier;
  const toolCost = tools * pricing.toolCallFeeUsd;
  const totalCost = roundTo(inputCost + outputCost + toolCost, 6);

  const inputsRecord: Record<string, number | string> = {
    model: params.model,
    inputTokens: params.inputTokens,
    outputTokens: params.outputTokens,
    cachedInputTokens: cached,
    retryCount: retries,
    toolInvocationCount: tools,
  };

  return {
    id: `calc-cost-${Date.now()}`,
    projectId: params.projectId,
    formulaId: 'AI_INFERENCE_COST',
    formulaName: 'AI Inference Cost Accounting Formula',
    formulaVersion: FORMULA_REGISTRY_VERSION,
    expression: 'Cost = UncachedInputCost + CachedInputCost + OutputTokenCost + RetryOverhead + ToolCharges',
    inputs: inputsRecord,
    outputs: {
      inputCostUsd: roundTo(inputCost, 6),
      outputCostUsd: roundTo(outputCost, 6),
      toolCostUsd: roundTo(toolCost, 6),
      totalEstimatedCostUsd: totalCost,
    },
    unit: 'USD',
    currency: 'USD',
    period: 'Per-Execution',
    geographicScope: 'Global Cloud Endpoint',
    assumptions: [`Pricing schedule applied for ${params.model} including cached token discounts and retry overhead`],
    missingInputs: [],
    status: 'VALID',
    executedAt: new Date().toISOString(),
    reproducibleHash: computeReproducibleHash('AI_INFERENCE_COST', FORMULA_REGISTRY_VERSION, inputsRecord),
  };
}
