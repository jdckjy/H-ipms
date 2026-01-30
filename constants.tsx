
import React from 'react';
import { CheckCircle2, AlertTriangle, Clock } from 'lucide-react';
import { Task, Facility, RiskEvent, LeasingUnit, UnitTaskKPI, MonthlyPerformance } from './types';

export const SYSTEM_INSTRUCTION = `
당신은 'S.A.V.E. AI IPMS'의 수석 성과 분석 전문가입니다.
공공기관(JDC)의 실무 환경을 완벽히 이해하고 있습니다.
`;

const createEmptyMonthlyData = (): MonthlyPerformance[] => 
  Array.from({ length: 12 }, (_, i) => ({ month: i + 1, plan: 0, actual: 0 }));

export const KPI_MASTER_DATA: UnitTaskKPI[] = [
  { id: 'KPI-AV-01', part: 'AssetEfficiency', category: '의료서비스센터', subCategory: '전략마케팅', taskName: '유치 대상 기관 발굴 및 DB 구축', kpiName: '유효 DB 확보 건수', formula: '확보된 신규 리스트 수', cycle: '월', manager: '변경남(이혜미)', target: 120, actual: 45, unit: '건', monthlyData: [
    { month: 1, plan: 10, actual: 12 }, { month: 2, plan: 10, actual: 15 }, { month: 3, plan: 10, actual: 18 },
    ...Array.from({ length: 9 }, (_, i) => ({ month: i + 4, plan: 10, actual: 0 }))
  ]},
  { id: 'KPI-AV-04', part: 'AssetEfficiency', category: '의료서비스센터', subCategory: '운영관리', taskName: '임대료/관리비 산정 및 청구', kpiName: '완전 수납지수', formula: '적기 수납 건수 / 전체 고지 건수', cycle: '월', manager: '임혜리(이혜미)', target: 100, actual: 98, unit: '%', monthlyData: createEmptyMonthlyData() },
  { id: 'KPI-SE-01', part: 'FutureGrowth', category: '단지관리', subCategory: '안전·관리', taskName: '단지 전체 정기 안전검사 이행', kpiName: '이행률', formula: '점검 계획 대비 이행 100%', cycle: '월', manager: '신 별(김태남)', target: 100, actual: 100, unit: '%', monthlyData: createEmptyMonthlyData() },
  { id: 'KPI-FR-02', part: 'FieldResponse', category: '현장밀착관리', subCategory: '현장대응', taskName: '현장 이슈 내부 공유 및 조치 환류', kpiName: '대응효과 확보율', formula: '실효적 결과 확인 건수 / 전체 건수', cycle: '월', manager: '김태남(신수관)', target: 100, actual: 82, unit: '%', monthlyData: createEmptyMonthlyData() },
];

export const MOCK_TASKS: Task[] = [
  { id: '2026-S01', title: '중대재해 제로화를 위한 스마트 안전 관제 시스템 구축', owner: '안전관리팀', progress: 88, status: 'on-track', category: 'Safety', policyAlignment: 98, evidenceStatus: 'verified', budgetExecution: 92 },
  { id: '2026-A02', title: '의료서비스센터 글로벌 우량 앵커 테넌트 유치 전략', owner: '의료사업팀', progress: 42, status: 'at-risk', category: 'Active', policyAlignment: 95, evidenceStatus: 'pending', budgetExecution: 35 },
  { id: '2026-V03', title: '헬스케어타운 자산 가치 재평가 및 수익 모델 고도화', owner: '자산운용팀', progress: 75, status: 'on-track', category: 'Value', policyAlignment: 88, evidenceStatus: 'verified', budgetExecution: 68 },
];

export const MOCK_LEASING_UNITS: LeasingUnit[] = [
  { id: '1F-KMI-A', floor: 1, unitName: '건강검진센터1', usage: '의료시설', sector: 'Medical', area: 744.07, tenantName: 'KMI 검진센터', isLeased: true, status: 'Occupied', leaseStart: '2024-01-01', leaseEnd: '2027-12-31', x: 30, y: 60, width: 25, height: 35 },
  { id: '1F-KMI-B', floor: 1, unitName: '편의시설', usage: '근린생활', sector: 'Retail', area: 274.05, tenantName: 'KMI 편의실', isLeased: true, status: 'Occupied', leaseStart: '2024-01-01', leaseEnd: '2026-12-31', x: 80, y: 50, width: 15, height: 40 },
  { id: '1F-JDC-M', floor: 1, unitName: '용역원실', usage: '업무시설', sector: 'Office', area: 39.00, tenantName: 'JDC 관리실', isLeased: false, status: 'Separate', x: 60, y: 55, width: 8, height: 10 },
  { id: '2F-KMI-MAIN', floor: 2, unitName: '건강검진센터2', usage: '의료시설', sector: 'Medical', area: 783.04, tenantName: 'KMI 메인', isLeased: true, status: 'Occupied', leaseStart: '2024-01-01', leaseEnd: '2028-12-31', x: 85, y: 55, width: 15, height: 60 },
];

export const STATUS_ICONS = {
  'on-track': <CheckCircle2 className="text-emerald-500" size={16} strokeWidth={3} />,
  'at-risk': <AlertTriangle className="text-amber-500" size={16} strokeWidth={3} />,
  'delayed': <Clock className="text-red-500" size={16} strokeWidth={3} />,
};

export const MOCK_FACILITIES: Facility[] = [
  { id: 'F1', name: '중앙 소방 펌프실', location: '지하 2층 B-4', lastInspectionDate: '2024-10-15', cycleMonths: 6, category: 'Fire', coordinates: { x: 20, y: 75 }, lat: 33.2855, lng: 126.5665 },
];

export const MOCK_RISK_EVENTS: RiskEvent[] = [
  { id: 'R1', location: '지하주차장 A구역', type: '천장 누수 확인', discoveryTime: '2025-03-05 09:00', status: 'Resolved', resolveTime: '2025-03-05 13:30', intensity: 5, coordinates: { x: 30, y: 30 }, lat: 33.2850, lng: 126.5660, activityType: 'Reactive' },
];
