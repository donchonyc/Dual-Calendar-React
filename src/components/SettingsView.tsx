import { useState } from 'react';
import type { PlannerSettings } from '../types/planner';

interface SettingsViewProps {
  settings: PlannerSettings;
  onUpdateSettings: (patch: Partial<PlannerSettings>) => void;
  onResetAll: () => void;
  onClearAssigned: () => void;
}

export function SettingsView({
  settings,
  onUpdateSettings,
  onResetAll,
  onClearAssigned,
}: SettingsViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 2500);
  };

  return (
    <div className="px-5 lg:px-0 pt-5 lg:pt-0 flex flex-col gap-4 max-w-2xl mx-auto w-full">
      <header className="flex flex-col gap-1">
        <p className="text-[13px] leading-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          화면 테마와 할 일 추가 옵션을 설정합니다
        </p>
        <h1 className="text-[24px] lg:text-[28px] leading-8 font-bold tracking-[-0.3px] text-light-on-surface dark:text-dark-on-surface">
          스마트 플래너 설정
        </h1>
      </header>

      <article className="rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-5 shadow-sm flex flex-col gap-4">
        <header>
          <h2 className="text-[18px] leading-6 font-bold text-light-on-surface dark:text-dark-on-surface">
            화면 및 룰렛 옵션
          </h2>
          <p className="text-[13px] leading-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            설정은 브라우저에 자동 저장됩니다.
          </p>
        </header>

        <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
          <div className="py-3 flex items-center justify-between gap-4">
            <div>
              <p className="text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                다크 모드
              </p>
              <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                어두운 배경 테마로 전환합니다.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.darkMode}
              onClick={() => onUpdateSettings({ darkMode: !settings.darkMode })}
              className={`min-h-[36px] min-w-[68px] px-3 py-1.5 rounded-md text-[13px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                settings.darkMode
                  ? 'bg-dark-primary text-dark-on-primary'
                  : 'bg-light-surface-container text-light-on-surface'
              }`}
            >
              {settings.darkMode ? '켜짐' : '꺼짐'}
            </button>
          </div>

          <div className="py-3 flex items-center justify-between gap-4">
            <div>
              <p className="text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                룰렛 효과음
              </p>
              <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                일정 추가 시 룰렛을 돌릴 때 가벼운 알림음을 재생합니다.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.soundEnabled}
              onClick={() =>
                onUpdateSettings({ soundEnabled: !settings.soundEnabled })
              }
              className={`min-h-[36px] min-w-[68px] px-3 py-1.5 rounded-md text-[13px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                settings.soundEnabled
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                  : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface'
              }`}
            >
              {settings.soundEnabled ? '켜짐' : '꺼짐'}
            </button>
          </div>

          <div className="py-3 flex items-center justify-between gap-4">
            <div>
              <p className="text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                빠른 회전
              </p>
              <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                룰렛 회전 시간을 2.8초에서 1.4초로 단축합니다.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.fastSpin}
              onClick={() => onUpdateSettings({ fastSpin: !settings.fastSpin })}
              className={`min-h-[36px] min-w-[68px] px-3 py-1.5 rounded-md text-[13px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                settings.fastSpin
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                  : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface'
              }`}
            >
              {settings.fastSpin ? '빠르게' : '보통'}
            </button>
          </div>

          <div className="py-3 flex items-center justify-between gap-4">
            <div>
              <p className="text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                배정 후 후보에서 제외
              </p>
              <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                룰렛으로 배정한 할 일을 후보 목록에서 자동으로 뺍니다 (최소 2개 유지).
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.removeAfterAssign}
              onClick={() =>
                onUpdateSettings({
                  removeAfterAssign: !settings.removeAfterAssign,
                })
              }
              className={`min-h-[36px] min-w-[68px] px-3 py-1.5 rounded-md text-[13px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                settings.removeAfterAssign
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                  : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface'
              }`}
            >
              {settings.removeAfterAssign ? '켜짐' : '꺼짐'}
            </button>
          </div>
        </div>
      </article>

      <article className="rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-5 shadow-sm flex flex-col gap-3">
        <h3 className="text-[16px] leading-6 font-bold text-light-on-surface dark:text-dark-on-surface">
          데이터 관리
        </h3>

        {feedback && (
          <p className="text-[13px] font-semibold text-on-schedule-container dark:text-dark-primary">
            {feedback}
          </p>
        )}

        <div className="flex flex-col sm:flex-row gap-2">
          {!confirmClear ? (
            <button
              type="button"
              onClick={() => {
                setConfirmClear(true);
                setConfirmReset(false);
              }}
              className="min-h-[44px] flex-1 px-4 py-2.5 rounded-md bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface text-[14px] font-semibold hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors cursor-pointer whitespace-nowrap"
            >
              등록된 일정 모두 비우기
            </button>
          ) : (
            <div className="flex-1 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClearAssigned();
                  setConfirmClear(false);
                  showToast('등록된 일정을 모두 비웠습니다.');
                }}
                className="min-h-[44px] flex-1 px-3 py-2 rounded-md bg-light-error text-light-on-error text-[13px] font-bold cursor-pointer whitespace-nowrap"
              >
                비우기 확인
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="min-h-[44px] px-3 py-2 rounded-md bg-light-surface-container dark:bg-dark-surface-container text-[13px] font-semibold cursor-pointer whitespace-nowrap"
              >
                취소
              </button>
            </div>
          )}

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => {
                setConfirmReset(true);
                setConfirmClear(false);
              }}
              className="min-h-[44px] flex-1 px-4 py-2.5 rounded-md bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container text-[14px] font-semibold hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
            >
              기본 예시로 초기화
            </button>
          ) : (
            <div className="flex-1 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setConfirmReset(false);
                  showToast('기본 예시 데이터로 초기화했습니다.');
                }}
                className="min-h-[44px] flex-1 px-3 py-2 rounded-md bg-light-error text-light-on-error text-[13px] font-bold cursor-pointer whitespace-nowrap"
              >
                초기화 확인
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[44px] px-3 py-2 rounded-md bg-light-surface-container dark:bg-dark-surface-container text-[13px] font-semibold cursor-pointer whitespace-nowrap"
              >
                취소
              </button>
            </div>
          )}
        </div>
      </article>
    </div>
  );
}
