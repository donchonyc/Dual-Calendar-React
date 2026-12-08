export type NavTab = 'calendar' | 'weekly' | 'share' | 'settings';
export type HomeMode = 'daily' | 'dday';
export type TaskKind = 'timetable' | 'schedule';
export type TaskFilter = 'all' | TaskKind;
export type AddModalMode = 'direct' | 'roulette';

export interface CalendarItem {
  id: string;
  time: string;
  title: string;
  meta?: string;
  reminder?: string;
  kind: TaskKind;
  done: boolean;
  source?: 'direct' | 'roulette' | 'team';
}

export interface DDayChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface DDayEvent {
  id: string;
  dateIso: string;
  title: string;
  priorityLabel: '임박' | '중요' | '예정';
  checklist: DDayChecklistItem[];
}

export interface PlannerSettings {
  darkMode: boolean;
  soundEnabled: boolean;
  removeAfterAssign: boolean;
  fastSpin: boolean;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  color: string;
  visible: boolean;
  tasksByDate: Record<string, { id: string; title: string; timeLabel?: string }[]>;
}

export const TODAY_ISO = '2026-12-08';

export const SLICE_COLORS = [
  '#3E4FD3',
  '#0F5C4D',
  '#545A8F',
  '#7C3200',
  '#2033BB',
  '#284B63',
];

export const DEFAULT_ROULETTE_POOL: string[] = [
  '영단어 30개 암기',
  '코딩 테스트 2문제',
  '기획안 초안 작성',
  '운동 30분 하기',
  '강의 노트 복습',
];

export const DEFAULT_ITEMS_BY_DATE: Record<string, CalendarItem[]> = {
  '2026-12-01': [
    { id: 'd1-1', time: '09:00', title: '자료구조', meta: '공학관 304호', kind: 'timetable', done: false },
  ],
  '2026-12-02': [
    { id: 'd2-1', time: '10:30', title: '운영체제', meta: '공학관 201호', kind: 'timetable', done: false },
    { id: 'd2-2', time: '16:00', title: '팀 자료 조사', kind: 'schedule', done: true },
  ],
  '2026-12-03': [
    { id: 'd3-1', time: '09:00', title: '자료구조', meta: '공학관 304호', kind: 'timetable', done: false },
  ],
  '2026-12-04': [
    { id: 'd4-1', time: '15:00', title: '주간 회고 작성', kind: 'schedule', done: true },
  ],
  '2026-12-07': [
    { id: 'd7-1', time: '10:30', title: '운영체제', meta: '공학관 201호', kind: 'timetable', done: false },
  ],
  '2026-12-08': [
    { id: 't1', time: '09:00', title: '자료구조', meta: '공학관 304호', kind: 'timetable', done: false },
    { id: 's1', time: '10:00', title: '팀 회의 안건 정리', kind: 'schedule', done: true },
    { id: 't2', time: '13:00', title: '일본어 회화', meta: '인문관 210호', kind: 'timetable', done: false },
    { id: 's2', time: '14:00', title: '기획안 초안 작성', reminder: '10분 전 알림', kind: 'schedule', done: false },
    { id: 's3', time: '19:30', title: '스터디 모임', reminder: '30분 전 알림', kind: 'schedule', done: false },
  ],
  '2026-12-09': [
    { id: 't3', time: '10:30', title: '운영체제', meta: '공학관 201호', kind: 'timetable', done: false },
    { id: 's4', time: '16:00', title: '팀 일정 피드백 정리', reminder: '10분 전 알림', kind: 'schedule', done: false },
  ],
  '2026-12-10': [
    { id: 't4', time: '09:00', title: '자료구조', meta: '공학관 304호', kind: 'timetable', done: false },
    { id: 's5', time: '18:00', title: '운영체제 보고서 마감', reminder: 'D-2 임박', kind: 'schedule', done: false },
  ],
  '2026-12-11': [
    { id: 't5', time: '13:00', title: '일본어 회화', meta: '인문관 210호', kind: 'timetable', done: false },
  ],
  '2026-12-12': [
    { id: 'd12-1', time: '14:00', title: '주말 독서 모임', kind: 'schedule', done: false },
  ],
  '2026-12-14': [
    { id: 'd14-1', time: '10:30', title: '운영체제', meta: '공학관 201호', kind: 'timetable', done: false },
  ],
  '2026-12-15': [
    { id: 'd15-1', time: '09:00', title: '자료구조', meta: '공학관 304호', kind: 'timetable', done: false },
    { id: 'd15-2', time: '16:00', title: '팀 중간 점검', kind: 'schedule', done: false },
  ],
  '2026-12-16': [
    { id: 'd16-1', time: '10:30', title: '운영체제', meta: '공학관 201호', kind: 'timetable', done: false },
  ],
  '2026-12-18': [
    { id: 'd18-1', time: '13:00', title: '일본어 회화', meta: '인문관 210호', kind: 'timetable', done: false },
  ],
  '2026-12-22': [
    { id: 'd22-1', time: '09:00', title: '자료구조', meta: '공학관 304호', kind: 'timetable', done: false },
  ],
  '2026-12-23': [
    { id: 'd23-1', time: '15:00', title: '연말 정리 및 회고', kind: 'schedule', done: false },
  ],
  '2026-12-28': [
    { id: 'd28-1', time: '10:30', title: '운영체제', meta: '공학관 201호', kind: 'timetable', done: false },
  ],
  '2026-12-29': [
    { id: 'd29-1', time: '14:00', title: '월간 일정 결산', kind: 'schedule', done: false },
  ],
  '2026-12-30': [
    { id: 'd30-1', time: '13:00', title: '일본어 회화', meta: '인문관 210호', kind: 'timetable', done: false },
  ],
  '2026-12-31': [
    { id: 'd31-1', time: '18:00', title: '한 해 마무리 계획 세우기', kind: 'schedule', done: false },
  ],
};

export const DEFAULT_DDAYS: DDayEvent[] = [
  {
    id: 'dday-1',
    dateIso: '2026-12-10',
    title: '운영체제 보고서',
    priorityLabel: '임박',
    checklist: [
      { id: 'c1', text: '프로세스 스케줄링 비교 표 정리', done: true },
      { id: 'c2', text: '실험 결과 그래프 캡처 삽입', done: false },
      { id: 'c3', text: '참고 문헌 및 PDF 최종 제출', done: false },
    ],
  },
  {
    id: 'dday-2',
    dateIso: '2026-12-17',
    title: '팀 프로젝트 최종 발표',
    priorityLabel: '중요',
    checklist: [
      { id: 'c4', text: '발표 슬라이드 스토리보드 확정', done: true },
      { id: 'c5', text: '실시간 데모 시나리오 리허설', done: false },
      { id: 'c6', text: '예상 Q&A 답변 문서 공유', done: false },
    ],
  },
  {
    id: 'dday-3',
    dateIso: '2026-12-21',
    title: '기말 과제 통합 마감',
    priorityLabel: '예정',
    checklist: [
      { id: 'c7', text: '소스 코드 주석 및 README 정리', done: false },
    ],
  },
  {
    id: 'dday-4',
    dateIso: '2026-12-24',
    title: '겨울 방학 스터디 개강',
    priorityLabel: '예정',
    checklist: [
      { id: 'c8', text: '팀원별 목표 및 주간 일정 확정', done: false },
    ],
  },
];

export const DEFAULT_TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'member-minji',
    name: '김민지',
    role: '디자인',
    color: '#0F5C4D',
    visible: true,
    tasksByDate: {
      '2026-12-08': [
        { id: 'm1', title: 'UI 시안 피드백 반영', timeLabel: '11:00' },
        { id: 'm2', title: '팀 주간 싱크 미팅', timeLabel: '14:00' },
      ],
      '2026-12-09': [
        { id: 'm3', title: '아이콘 에셋 최종 검수', timeLabel: '15:30' },
      ],
      '2026-12-10': [
        { id: 'm4', title: '프로토타입 사용성 테스트', timeLabel: '13:00' },
      ],
    },
  },
  {
    id: 'member-jihoon',
    name: '박지훈',
    role: '개발',
    color: '#3E4FD3',
    visible: true,
    tasksByDate: {
      '2026-12-08': [
        { id: 'j1', title: 'API 연동 및 테스트', timeLabel: '10:30' },
        { id: 'j2', title: '팀 주간 싱크 미팅', timeLabel: '14:00' },
      ],
      '2026-12-10': [
        { id: 'j3', title: '배포 파이프라인 점검', timeLabel: '16:00' },
      ],
      '2026-12-11': [
        { id: 'j4', title: '스프린트 회고 정리', timeLabel: '17:00' },
      ],
    },
  },
  {
    id: 'member-seoyeon',
    name: '이서연',
    role: '기획',
    color: '#7C3200',
    visible: true,
    tasksByDate: {
      '2026-12-08': [
        { id: 's1', title: '팀 주간 싱크 미팅', timeLabel: '14:00' },
      ],
      '2026-12-09': [
        { id: 's2', title: '요구사항 문서 업데이트', timeLabel: '14:30' },
      ],
      '2026-12-11': [
        { id: 's3', title: '차주 일정 마일스톤 확정', timeLabel: '11:00' },
      ],
    },
  },
];

export const DEFAULT_SETTINGS: PlannerSettings = {
  darkMode: false,
  soundEnabled: true,
  removeAfterAssign: false,
  fastSpin: false,
};

const WEEKDAY_NAMES = ['일', '월', '화', '수', '목', '금', '토'];
const WEEKDAY_FULL = [
  '일요일',
  '월요일',
  '화요일',
  '수요일',
  '목요일',
  '금요일',
  '토요일',
];

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatFullKoreanDate(iso: string): string {
  const date = parseIsoDate(iso);
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const w = WEEKDAY_FULL[date.getDay()];
  return `${m}월 ${d}일 ${w}`;
}

export function formatShortKoreanDate(iso: string): string {
  const date = parseIsoDate(iso);
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const w = WEEKDAY_NAMES[date.getDay()];
  return `${m}/${d} (${w})`;
}

export function getDayDifference(fromIso: string, toIso: string): number {
  const from = parseIsoDate(fromIso);
  const to = parseIsoDate(toIso);
  const diffMs = to.getTime() - from.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function formatDDayTag(diffDays: number): string {
  if (diffDays === 0) return 'D-Day';
  if (diffDays > 0) return `D-${diffDays}`;
  return `D+${Math.abs(diffDays)}`;
}

export function getMonthCalendarDays(year: number, monthIndex: number): {
  iso: string;
  dayNum: number;
  inCurrentMonth: boolean;
}[] {
  const firstDay = new Date(year, monthIndex, 1);
  const startOffset = firstDay.getDay();
  const gridStart = new Date(year, monthIndex, 1 - startOffset);

  const cells: { iso: string; dayNum: number; inCurrentMonth: boolean }[] = [];
  for (let i = 0; i < 35; i += 1) {
    const cellDate = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + i
    );
    cells.push({
      iso: toIsoDate(cellDate),
      dayNum: cellDate.getDate(),
      inCurrentMonth: cellDate.getMonth() === monthIndex,
    });
  }
  // If 35 cells don't reach the end of the month, add the 6th row
  const lastCellDate = parseIsoDate(cells[cells.length - 1].iso);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  if (
    lastCellDate.getMonth() === monthIndex &&
    lastCellDate.getDate() < daysInMonth
  ) {
    for (let i = 35; i < 42; i += 1) {
      const cellDate = new Date(
        gridStart.getFullYear(),
        gridStart.getMonth(),
        gridStart.getDate() + i
      );
      cells.push({
        iso: toIsoDate(cellDate),
        dayNum: cellDate.getDate(),
        inCurrentMonth: cellDate.getMonth() === monthIndex,
      });
    }
  }
  return cells;
}

export function getWeekDaysAround(iso: string): {
  iso: string;
  shortLabel: string;
  fullLabel: string;
  weekdayShort: string;
}[] {
  const anchor = parseIsoDate(iso);
  const dayOfWeek = anchor.getDay();
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(
    anchor.getFullYear(),
    anchor.getMonth(),
    anchor.getDate() + mondayOffset
  );

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(
      monday.getFullYear(),
      monday.getMonth(),
      monday.getDate() + i
    );
    const cellIso = toIsoDate(d);
    return {
      iso: cellIso,
      shortLabel: formatShortKoreanDate(cellIso),
      fullLabel: formatFullKoreanDate(cellIso),
      weekdayShort: WEEKDAY_NAMES[d.getDay()],
    };
  });
}

export function getWeekOfMonthLabel(iso: string): string {
  const d = parseIsoDate(iso);
  const month = d.getMonth() + 1;
  const firstDay = new Date(d.getFullYear(), d.getMonth(), 1).getDay();
  const weekNum = Math.ceil((d.getDate() + firstDay) / 7);
  return `${month}월 ${weekNum}주차`;
}
