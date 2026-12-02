import { useState } from "react";
import { CheckCircle2, XCircle, RotateCcw } from "lucide-react";

const OPTION_LETTERS = ["A", "B", "C", "D"];

export default function McqQuizSection({ quiz = [] }) {
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [revealedQuestions, setRevealedQuestions] = useState({});

  const answeredCount = Object.keys(revealedQuestions).length;
  const correctCount = quiz.reduce((total, question) => {
    const isRevealed = revealedQuestions[question.id];
    const picked = selectedAnswers[question.id];
    return isRevealed && picked === question.correctIndex ? total + 1 : total;
  }, 0);

  const handleSelectOption = (questionId, optionIndex) => {
    if (revealedQuestions[questionId]) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
    setRevealedQuestions((prev) => ({ ...prev, [questionId]: true }));
  };

  const handleReset = () => {
    setSelectedAnswers({});
    setRevealedQuestions({});
  };

  if (quiz.length === 0) {
    return null;
  }

  const allCompleted = answeredCount === quiz.length;
  const scorePercent = Math.round((correctCount / quiz.length) * 100);

  return (
    <section
      aria-labelledby="quiz-heading"
      className="rounded-[20px] border border-white/[0.11] bg-[#1c1c1c] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] lg:p-8"
    >
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.09] pb-5">
        <div>
          <h2 id="quiz-heading" className="text-2xl text-[#f2f2f2]">
            Knowledge quiz
          </h2>
          <p className="mt-1 text-[14px] text-[#8f8f8f]">
            Check comprehension across {quiz.length} questions generated from
            the video
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="font-mono-tabular rounded-[8px] border border-white/[0.1] bg-[#111111] px-3.5 py-2 text-[14px] text-[#d4d4d4]">
            Score{" "}
            <span className="font-medium text-[#a08672]">
              {correctCount}/{quiz.length}
            </span>
          </div>
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="btn-taste inline-flex h-11 items-center gap-2 rounded-[8px] border border-white/[0.14] bg-transparent px-4 text-[14px] font-medium text-[#f2f2f2] hover:border-white/[0.28] hover:bg-white/[0.04]"
            >
              <RotateCcw className="h-4 w-4 text-[#8f8f8f]" />
              <span>Retake quiz</span>
            </button>
          )}
        </div>
      </div>

      {/* Completion Banner */}
      {allCompleted && (
        <div className="mb-6 flex flex-col items-start justify-between gap-4 rounded-[12px] border border-[#a08672]/40 bg-[#111111] p-5 sm:flex-row sm:items-center">
          <div>
            <div className="font-mono-tabular text-[13px] font-medium text-[#a08672]">
              Result · {scorePercent}% accuracy
            </div>
            <p className="mt-1 text-base text-[#f2f2f2]">
              You answered {correctCount} out of {quiz.length} questions
              correctly.
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="btn-taste inline-flex h-11 shrink-0 items-center gap-2 rounded-[8px] bg-[#a08672] px-4 text-[14px] font-medium text-[#111111] hover:bg-[#b29986]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Retake quiz</span>
          </button>
        </div>
      )}

      {/* Questions */}
      <div className="divide-y divide-white/[0.08]">
        {quiz.map((question, qIndex) => {
          const pickedIndex = selectedAnswers[question.id];
          const isRevealed = Boolean(revealedQuestions[question.id]);

          return (
            <div key={question.id} className="py-6 first:pt-0 last:pb-0">
              <div className="flex items-start gap-3">
                <span className="font-mono-tabular mt-0.5 text-[14px] font-medium text-[#a08672]">
                  Q{qIndex + 1}
                </span>
                <h3 className="text-[18px] font-medium leading-snug text-[#f2f2f2]">
                  {question.question}
                </h3>
              </div>

              <div className="mt-4 grid gap-2.5 sm:pl-8">
                {question.options.map((option, optIndex) => {
                  const isSelected = pickedIndex === optIndex;
                  const isCorrect = question.correctIndex === optIndex;

                  let optionStyle =
                    "border-white/[0.1] bg-[#111111] text-[#d4d4d4] hover:border-white/[0.26] hover:text-[#f2f2f2]";

                  if (isRevealed) {
                    if (isCorrect) {
                      optionStyle =
                        "border-emerald-500/45 bg-emerald-950/35 text-emerald-100";
                    } else if (isSelected && !isCorrect) {
                      optionStyle =
                        "border-rose-500/45 bg-rose-950/35 text-rose-100";
                    } else {
                      optionStyle =
                        "border-white/[0.06] bg-[#141414] text-[#737373]";
                    }
                  }

                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={isRevealed}
                      onClick={() => handleSelectOption(question.id, optIndex)}
                      className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-[8px] border px-4 py-3 text-left text-base transition-colors duration-150 ${optionStyle}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono-tabular flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] border border-white/[0.12] bg-[#1c1c1c] text-[12px] font-medium text-[#f2f2f2]">
                          {OPTION_LETTERS[optIndex]}
                        </span>
                        <span>{option}</span>
                      </div>

                      {isRevealed && isCorrect && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                      )}
                      {isRevealed && isSelected && !isCorrect && (
                        <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
                      )}
                    </button>
                  );
                })}
              </div>

              {isRevealed && question.explanation && (
                <div className="mt-3.5 rounded-[8px] border-l-2 border-[#a08672] bg-[#111111] px-4 py-3 text-[15px] leading-relaxed text-[#d4d4d4] sm:ml-8">
                  <span className="font-medium text-[#f2f2f2]">
                    Explanation:{" "}
                  </span>
                  {question.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
