/**
 * MisconceptionQuizModal.tsx
 * Interactive 7-question OX Quiz modal loaded from excretionData.json.
 * Covers core Grade 2 misconceptions: 배설 vs 배변, 포도당 여과 후 100% 재흡수,
 * 단백질 미여과, 콩팥동맥 vs 콩팥정맥 요소 농도, 요소 67배 농축, 콩팥 3층 구조.
 */

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ExternalLink,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';
import type { QuizQuestion, TabId } from '../../types/excretion';

export interface MisconceptionQuizModalProps {
  /** Optional controlled open state; falls back to context `quizModalOpen` */
  isOpen?: boolean;
  /** Optional close handler; falls back to `setQuizModalOpen(false)` */
  onClose?: () => void;
}

const TAB_LABELS: Record<TabId, string> = {
  nutrients: '1. 노폐물의 생성과 배출',
  anatomy: '2. 배설계의 구조와 콩팥 단면',
  nephron: '3. 네프론과 오줌 생성 원리',
  concentration: '4. 성분 농도 비교 & 가상 진단',
};

export const MisconceptionQuizModal: React.FC<MisconceptionQuizModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { quizModalOpen, setQuizModalOpen, dataset, setActiveTab } = useSimulation();

  const open = isOpen !== undefined ? isOpen : quizModalOpen;
  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      setQuizModalOpen(false);
    }
  };

  const quizzes: QuizQuestion[] = dataset.oxQuizzes;

  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, 'O' | 'X'>>({});
  const [showSummary, setShowSummary] = useState<boolean>(false);

  const currentQuestion = quizzes[currentIndex];

  const stats = useMemo(() => {
    let answeredCount = 0;
    let correctCount = 0;
    for (const q of quizzes) {
      const userAns = answers[q.id];
      if (userAns) {
        answeredCount += 1;
        if (userAns === q.answer) {
          correctCount += 1;
        }
      }
    }
    return { answeredCount, correctCount, total: quizzes.length };
  }, [quizzes, answers]);

  if (!open) return null;

  const selectedAnswer = currentQuestion ? answers[currentQuestion.id] : undefined;
  const isCurrentCorrect =
    currentQuestion && selectedAnswer ? selectedAnswer === currentQuestion.answer : false;

  const handleSelectAnswer = (choice: 'O' | 'X') => {
    if (!currentQuestion) return;
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: choice,
    }));
  };

  const handleResetQuiz = () => {
    setAnswers({});
    setCurrentIndex(0);
    setShowSummary(false);
  };

  const handleJumpToRelatedTab = (tab: TabId) => {
    setActiveTab(tab);
    handleClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ox-quiz-modal-title"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9500,
        background: 'rgba(15, 23, 42, 0.72)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
    >
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: '20px',
          border: '2px solid #CBD5E1',
          width: '100%',
          maxWidth: '820px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 24px 64px rgba(15, 23, 42, 0.35)',
          color: '#0F172A',
        }}
      >
        {/* Modal Header */}
        <header
          style={{
            background: '#0F172A',
            color: '#F8FAFC',
            padding: '16px 22px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div>
            <h2
              id="ox-quiz-modal-title"
              style={{ margin: 0, fontSize: '20px', fontWeight: 800 }}
            >
              오개념 교정 OX 퀴즈 ({quizzes.length}문항)
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#94A3B8' }}>
              중학교 2학년 과학 [9과11-04] 호흡과 배설 핵심 개념 점검
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span
              style={{
                background: '#1E293B',
                border: '1px solid #334155',
                borderRadius: '999px',
                padding: '6px 14px',
                fontSize: '14px',
                fontWeight: 700,
                color: '#38BDF8',
              }}
            >
              정답 {stats.correctCount} / {stats.total}
            </span>
            <button
              type="button"
              onClick={handleClose}
              aria-label="OX 퀴즈 창 닫기"
              style={{
                minWidth: '44px',
                minHeight: '44px',
                borderRadius: '10px',
                border: '1px solid #475569',
                background: '#1E293B',
                color: '#F8FAFC',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <X size={22} />
            </button>
          </div>
        </header>

        {/* Question Step Pills */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '8px',
            padding: '12px 22px',
            background: '#F8FAFC',
            borderBottom: '1px solid #E2E8F0',
            alignItems: 'center',
          }}
        >
          {quizzes.map((q, idx) => {
            const ans = answers[q.id];
            const isCurrent = !showSummary && idx === currentIndex;
            const correct = ans === q.answer;
            let bg = '#FFFFFF';
            let border = '#CBD5E1';
            let color = '#334155';
            if (ans) {
              bg = correct ? '#DCFCE7' : '#FEE2E2';
              border = correct ? '#16A34A' : '#DC2626';
              color = correct ? '#166534' : '#991B1B';
            }
            if (isCurrent) {
              border = '#2563EB';
              if (!ans) {
                bg = '#DBEAFE';
                color = '#1E40AF';
              }
            }
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  setShowSummary(false);
                  setCurrentIndex(idx);
                }}
                style={{
                  minWidth: '44px',
                  minHeight: '44px',
                  borderRadius: '10px',
                  border: `2px solid ${border}`,
                  background: bg,
                  color,
                  fontSize: '15px',
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                Q{q.number}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setShowSummary(true)}
            style={{
              marginLeft: 'auto',
              minHeight: '44px',
              padding: '6px 14px',
              borderRadius: '10px',
              border: `2px solid ${showSummary ? '#7C3AED' : '#CBD5E1'}`,
              background: showSummary ? '#EDE9FE' : '#FFFFFF',
              color: showSummary ? '#5B21B6' : '#334155',
              fontSize: '14px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <Award size={16} />
            결과 요약
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '22px', overflowY: 'auto', flex: 1 }}>
          {!showSummary && currentQuestion ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                <span
                  style={{
                    background: '#EFF6FF',
                    color: '#1D4ED8',
                    border: '1px solid #BFDBFE',
                    borderRadius: '999px',
                    padding: '4px 12px',
                    fontSize: '13px',
                    fontWeight: 800,
                  }}
                >
                  문항 {currentQuestion.number} / {quizzes.length} · 타깃 오개념:{' '}
                  {currentQuestion.targetMisconceptionKo}
                </span>

                <button
                  type="button"
                  onClick={() => handleJumpToRelatedTab(currentQuestion.relatedTab)}
                  style={{
                    minHeight: '38px',
                    padding: '4px 12px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    background: '#F8FAFC',
                    color: '#334155',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <ExternalLink size={14} />
                  {TAB_LABELS[currentQuestion.relatedTab]} 보기
                </button>
              </div>

              {/* Statement Card */}
              <div
                style={{
                  background: '#F8FAFC',
                  border: '2px solid #E2E8F0',
                  borderRadius: '16px',
                  padding: '22px',
                  fontSize: '21px',
                  fontWeight: 700,
                  lineHeight: 1.55,
                  color: '#0F172A',
                }}
              >
                “{currentQuestion.statementKo}”
              </div>

              {/* Big Touch O / X Buttons */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {(['O', 'X'] as const).map((choice) => {
                  const isSelected = selectedAnswer === choice;
                  const isAnswer = currentQuestion.answer === choice;
                  let borderColor = choice === 'O' ? '#3B82F6' : '#EF4444';
                  let bg = '#FFFFFF';
                  let textColor = choice === 'O' ? '#1D4ED8' : '#DC2626';

                  if (selectedAnswer) {
                    if (isAnswer) {
                      bg = '#DCFCE7';
                      borderColor = '#16A34A';
                      textColor = '#15803D';
                    } else if (isSelected) {
                      bg = '#FEE2E2';
                      borderColor = '#DC2626';
                      textColor = '#B91C1C';
                    } else {
                      bg = '#F8FAFC';
                      borderColor = '#CBD5E1';
                      textColor = '#94A3B8';
                    }
                  }

                  return (
                    <button
                      key={choice}
                      type="button"
                      onClick={() => handleSelectAnswer(choice)}
                      aria-pressed={isSelected}
                      style={{
                        minHeight: '88px',
                        borderRadius: '16px',
                        border: `3px solid ${borderColor}`,
                        background: bg,
                        color: textColor,
                        fontSize: '36px',
                        fontWeight: 900,
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '2px',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <span>{choice}</span>
                      <span style={{ fontSize: '14px', fontWeight: 700 }}>
                        {choice === 'O' ? '맞다 (O)' : '틀리다 (X)'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Immediate Biological Explanation */}
              {selectedAnswer && (
                <div
                  style={{
                    background: isCurrentCorrect ? '#F0FDF4' : '#FEF2F2',
                    border: `2px solid ${isCurrentCorrect ? '#22C55E' : '#EF4444'}`,
                    borderRadius: '14px',
                    padding: '16px 18px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {isCurrentCorrect ? (
                      <CheckCircle2 size={24} color="#16A34A" />
                    ) : (
                      <XCircle size={24} color="#DC2626" />
                    )}
                    <span
                      style={{
                        fontSize: '18px',
                        fontWeight: 800,
                        color: isCurrentCorrect ? '#166534' : '#991B1B',
                      }}
                    >
                      {isCurrentCorrect
                        ? `정답입니다! (정답: ${currentQuestion.answer})`
                        : `오개념 주의! 정답은 '${currentQuestion.answer}' 입니다.`}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: '16px', lineHeight: 1.6, color: '#0F172A' }}>
                    {currentQuestion.explanationKo}
                  </p>
                </div>
              )}
            </div>
          ) : (
            /* Score Summary View */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div
                style={{
                  background: '#F0F9FF',
                  border: '2px solid #38BDF8',
                  borderRadius: '16px',
                  padding: '20px',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '15px', fontWeight: 700, color: '#0369A1' }}>
                  오개념 교정 OX 퀴즈 최종 결과
                </div>
                <div style={{ fontSize: '40px', fontWeight: 900, color: '#0F172A', margin: '6px 0' }}>
                  {stats.correctCount} / {stats.total} 정답
                </div>
                <div style={{ fontSize: '15px', color: '#334155' }}>
                  응답 완료: {stats.answeredCount}문항 ·{' '}
                  {stats.correctCount === stats.total
                    ? '완벽합니다! 호흡과 배설 핵심 개념을 정확히 이해했습니다.'
                    : '틀렸거나 미응답한 문항을 클릭하여 생물학적 해설을 함께 확인해 보세요.'}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {quizzes.map((q, idx) => {
                  const ans = answers[q.id];
                  const correct = ans === q.answer;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        setShowSummary(false);
                        setCurrentIndex(idx);
                      }}
                      style={{
                        textAlign: 'left',
                        background: '#FFFFFF',
                        border: `1.5px solid ${
                          !ans ? '#CBD5E1' : correct ? '#86EFAC' : '#FCA5A5'
                        }`,
                        borderRadius: '12px',
                        padding: '12px 14px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                      }}
                    >
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <span style={{ fontSize: '15px', fontWeight: 700, color: '#0F172A' }}>
                          Q{q.number}. {q.statementKo}
                        </span>
                        <span style={{ fontSize: '13px', color: '#475569' }}>
                          정답: <strong>{q.answer}</strong> · {q.targetMisconceptionKo}
                        </span>
                      </div>
                      <span
                        style={{
                          flexShrink: 0,
                          padding: '4px 10px',
                          borderRadius: '999px',
                          fontSize: '13px',
                          fontWeight: 800,
                          background: !ans ? '#F1F5F9' : correct ? '#DCFCE7' : '#FEE2E2',
                          color: !ans ? '#64748B' : correct ? '#166534' : '#991B1B',
                        }}
                      >
                        {!ans ? '미응답' : correct ? '정답' : `오답 (${ans})`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <footer
          style={{
            padding: '14px 22px',
            background: '#F8FAFC',
            borderTop: '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            flexWrap: 'wrap',
          }}
        >
          <button
            type="button"
            onClick={handleResetQuiz}
            style={{
              minHeight: '44px',
              padding: '8px 14px',
              borderRadius: '10px',
              border: '1.5px solid #CBD5E1',
              background: '#FFFFFF',
              color: '#334155',
              fontSize: '14px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <RotateCcw size={16} />
            처음부터 다시 풀기
          </button>

          {!showSummary ? (
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                style={{
                  minHeight: '44px',
                  padding: '8px 16px',
                  borderRadius: '10px',
                  border: '1.5px solid #CBD5E1',
                  background: currentIndex === 0 ? '#F1F5F9' : '#FFFFFF',
                  color: currentIndex === 0 ? '#94A3B8' : '#0F172A',
                  fontSize: '15px',
                  fontWeight: 700,
                  cursor: currentIndex === 0 ? 'not-allowed' : 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <ArrowLeft size={16} />
                이전 문항
              </button>

              {currentIndex < quizzes.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => Math.min(quizzes.length - 1, i + 1))}
                  style={{
                    minHeight: '44px',
                    padding: '8px 18px',
                    borderRadius: '10px',
                    border: 'none',
                    background: '#2563EB',
                    color: '#FFFFFF',
                    fontSize: '15px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  다음 문항
                  <ArrowRight size={16} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowSummary(true)}
                  style={{
                    minHeight: '44px',
                    padding: '8px 18px',
                    borderRadius: '10px',
                    border: 'none',
                    background: '#7C3AED',
                    color: '#FFFFFF',
                    fontSize: '15px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <Award size={16} />
                  최종 결과 보기
                </button>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={handleClose}
              style={{
                minHeight: '44px',
                padding: '8px 20px',
                borderRadius: '10px',
                border: 'none',
                background: '#0F172A',
                color: '#FFFFFF',
                fontSize: '15px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              수업 화면으로 돌아가기
            </button>
          )}
        </footer>
      </div>
    </div>
  );
};

export default MisconceptionQuizModal;
