import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Loader2,
  RefreshCw,
  RotateCcw,
  XCircle,
} from "lucide-react";
import ErrorBanner from "./ErrorBanner";

const OPTION_LETTERS = ["A", "B", "C", "D"];

/**
 * Resolve the zero-based correct option index from Gemini MCQ payloads.
 */
function resolveCorrectIndex(question) {
  const options = Array.isArray(question?.options) ? question.options : [];
  if (
    typeof question?.correct_index === "number" &&
    question.correct_index >= 0 &&
    question.correct_index < options.length
  ) {
    return question.correct_index;
  }

  if (typeof question?.correct_answer === "string") {
    const target = question.correct_answer.trim().toLowerCase();
    const matched = options.findIndex(
      (opt) => String(opt).trim().toLowerCase() === target
    );
    if (matched !== -1) {
      return matched;
    }
  }

  return 0;
}

export default function McqQuizSection({
  quiz = [],
  onRegenerateQuiz,
  isRegenerating = false,
  quizError = null,
  onDismissQuizError,
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  const totalQuestions = quiz.length;
  const safeIndex =
    totalQuestions > 0 ? Math.min(currentIndex, totalQuestions - 1) : 0;
  const currentQuestion = quiz[safeIndex];

  const correctCount = quiz.reduce((total, question) => {
    const picked = selectedAnswers[question.id];
    if (typeof picked !== "number") return total;
    return picked === resolveCorrectIndex(question) ? total + 1 : total;
  }, 0);

  const answeredCount = Object.keys(selectedAnswers).length;
  const incorrectCount = answeredCount - correctCount;
  const scorePercent =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  const handleSelectOption = (questionId, optionIndex) => {
    if (typeof selectedAnswers[questionId] === "number") return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleNextQuestion = () => {
    if (safeIndex < totalQuestions - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setShowResults(true);
    }
  };

  const handlePreviousQuestion = () => {
    if (safeIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleRestartQuiz = () => {
    setSelectedAnswers({});
    setCurrentIndex(0);
    setShowResults(false);
  };

  const getScoreFeedback = (percent) => {
    if (percent >= 80) {
      return "Strong comprehension. You retained the core concepts from this video.";
    }
    if (percent >= 60) {
      return "Good grasp. Review the missed explanations below to lock in the details.";
    }
    return "Worth another look. Review the summary and explanations below, then restart the quiz.";
  };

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
            {totalQuestions > 0
              ? `${totalQuestions} multiple-choice questions generated from the transcript`
              : "Interactive comprehension check"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {totalQuestions > 0 && !showResults && (
            <div className="font-mono-tabular rounded-[8px] border border-white/[0.1] bg-[#111111] px-3.5 py-2 text-[14px] text-[#d4d4d4]">
              Question{" "}
              <span className="font-medium text-[#a08672]">
                {safeIndex + 1}/{totalQuestions}
              </span>
            </div>
          )}

          {answeredCount > 0 && (
            <button
              type="button"
              onClick={handleRestartQuiz}
              className="btn-taste inline-flex h-11 items-center gap-2 rounded-[8px] border border-white/[0.14] bg-transparent px-4 text-[14px] font-medium text-[#f2f2f2] hover:border-white/[0.28] hover:bg-white/[0.04]"
            >
              <RotateCcw className="h-4 w-4 text-[#8f8f8f]" />
              <span>Restart Quiz</span>
            </button>
          )}

          {onRegenerateQuiz && (
            <button
              type="button"
              disabled={isRegenerating}
              onClick={() => {
                handleRestartQuiz();
                onRegenerateQuiz();
              }}
              className="btn-taste inline-flex h-11 items-center gap-2 rounded-[8px] border border-white/[0.14] bg-[#111111] px-4 text-[14px] font-medium text-[#f2f2f2] hover:border-[#a08672] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isRegenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#a08672]" />
                  <span>Generating quiz...</span>
                </>
              ) : (
                <>
                  <RefreshCw className="h-4 w-4 text-[#a08672]" />
                  <span>Regenerate quiz</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {quizError && (
        <div className="mb-6">
          <ErrorBanner
            error={quizError}
            onRetry={onRegenerateQuiz}
            onDismiss={onDismissQuizError}
          />
        </div>
      )}

      {/* Empty State */}
      {totalQuestions === 0 ? (
        <div className="rounded-[12px] border border-white/[0.08] bg-[#111111] py-10 text-center text-base text-[#8f8f8f]">
          No quiz questions are available yet. Use Regenerate quiz to create
          questions from the transcript.
        </div>
      ) : showResults ? (
        /* Final Quiz Result View */
        <div className="space-y-6">
          <div className="rounded-[16px] border border-[#a08672]/40 bg-[#111111] p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] border border-[#a08672]/35 bg-[#a08672]/15 text-[#a08672]">
                  <Award className="h-6 w-6" />
                </div>
                <div>
                  <div className="font-mono-tabular text-[13px] font-medium text-[#a08672]">
                    Final quiz result
                  </div>
                  <h3 className="mt-1 text-3xl text-[#f2f2f2]">
                    {correctCount} out of {totalQuestions} correct ({scorePercent}%)
                  </h3>
                  <p className="mt-2 max-w-[54ch] text-base leading-[1.55] text-[#d4d4d4]">
                    {getScoreFeedback(scorePercent)}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleRestartQuiz}
                  className="btn-taste inline-flex h-11 items-center gap-2 rounded-[8px] bg-[#a08672] px-5 text-[14px] font-medium text-[#111111] hover:bg-[#b29986]"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Restart Quiz</span>
                </button>
              </div>
            </div>

            {/* Score Breakdown Pills */}
            <div className="mt-6 grid gap-3 border-t border-white/[0.08] pt-5 sm:grid-cols-3">
              <div className="rounded-[8px] border border-emerald-500/25 bg-emerald-950/20 px-4 py-3">
                <div className="text-[12px] text-emerald-300">Correct</div>
                <div className="font-mono-tabular mt-0.5 text-xl font-medium text-emerald-100">
                  {correctCount}
                </div>
              </div>
              <div className="rounded-[8px] border border-rose-500/25 bg-rose-950/20 px-4 py-3">
                <div className="text-[12px] text-rose-300">Incorrect</div>
                <div className="font-mono-tabular mt-0.5 text-xl font-medium text-rose-100">
                  {incorrectCount}
                </div>
              </div>
              <div className="rounded-[8px] border border-white/[0.1] bg-[#1c1c1c] px-4 py-3">
                <div className="text-[12px] text-[#8f8f8f]">Accuracy</div>
                <div className="font-mono-tabular mt-0.5 text-xl font-medium text-[#f2f2f2]">
                  {scorePercent}%
                </div>
              </div>
            </div>
          </div>

          {/* Full Answer Review Breakdown */}
          <div>
            <h3 className="mb-4 text-[16px] font-medium text-[#d4d4d4]">
              Answer review
            </h3>
            <div className="divide-y divide-white/[0.08] rounded-[16px] border border-white/[0.09] bg-[#111111] px-5">
              {quiz.map((question, idx) => {
                const pickedIndex = selectedAnswers[question.id];
                const correctIndex = resolveCorrectIndex(question);
                const isCorrect = pickedIndex === correctIndex;
                const userAnswerText =
                  typeof pickedIndex === "number"
                    ? question.options[pickedIndex]
                    : "Not answered";
                const correctAnswerText = question.options[correctIndex];

                return (
                  <div key={question.id} className="py-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <span className="font-mono-tabular mt-0.5 text-[13px] font-medium text-[#a08672]">
                          Q{idx + 1}
                        </span>
                        <h4 className="text-[16px] font-medium text-[#f2f2f2]">
                          {question.question}
                        </h4>
                      </div>
                      <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded-[6px] px-2.5 py-1 text-[12px] font-medium ${
                          isCorrect
                            ? "bg-emerald-950/40 text-emerald-300 border border-emerald-500/30"
                            : "bg-rose-950/40 text-rose-300 border border-rose-500/30"
                        }`}
                      >
                        {isCorrect ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Correct</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3.5 w-3.5" />
                            <span>Incorrect</span>
                          </>
                        )}
                      </span>
                    </div>

                    <div className="mt-3 space-y-1.5 text-[14px] sm:pl-8">
                      <p className="text-[#d4d4d4]">
                        <span className="text-[#8f8f8f]">Your answer: </span>
                        <span
                          className={
                            isCorrect ? "text-emerald-300" : "text-rose-300"
                          }
                        >
                          {typeof pickedIndex === "number"
                            ? `${OPTION_LETTERS[pickedIndex]}. ${userAnswerText}`
                            : userAnswerText}
                        </span>
                      </p>
                      {!isCorrect && (
                        <p className="text-[#d4d4d4]">
                          <span className="text-[#8f8f8f]">
                            Correct answer:{" "}
                          </span>
                          <span className="text-emerald-300">
                            {OPTION_LETTERS[correctIndex]}. {correctAnswerText}
                          </span>
                        </p>
                      )}
                      {question.explanation && (
                        <p className="pt-1 text-[14px] leading-relaxed text-[#a8a8a8]">
                          {question.explanation}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* Interactive Step-by-Step Question View */
        (() => {
          const pickedIndex = selectedAnswers[currentQuestion.id];
          const isAnswered = typeof pickedIndex === "number";
          const correctIndex = resolveCorrectIndex(currentQuestion);
          const isUserCorrect = isAnswered && pickedIndex === correctIndex;
          const isLastQuestion = safeIndex === totalQuestions - 1;

          return (
            <div className="space-y-6">
              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[13px] text-[#8f8f8f]">
                  <span>
                    Progress: {answeredCount} of {totalQuestions} answered
                  </span>
                  <span className="font-mono-tabular text-[#d4d4d4]">
                    Score: {correctCount}/{answeredCount || 0}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#111111]">
                  <div
                    className="h-full rounded-full bg-[#a08672] transition-all duration-300"
                    style={{
                      width: `${((safeIndex + 1) / totalQuestions) * 100}%`,
                    }}
                  />
                </div>
              </div>

              {/* Active Question Card */}
              <div className="rounded-[16px] border border-white/[0.09] bg-[#111111] p-5 sm:p-6">
                <div className="flex items-start gap-3">
                  <span className="font-mono-tabular mt-0.5 text-[14px] font-medium text-[#a08672]">
                    Q{safeIndex + 1}
                  </span>
                  <h3 className="text-[19px] font-medium leading-snug text-[#f2f2f2]">
                    {currentQuestion.question}
                  </h3>
                </div>

                {/* Four Answer Options */}
                <div className="mt-5 grid gap-3 sm:pl-8">
                  {currentQuestion.options.map((option, optIndex) => {
                    const isSelected = pickedIndex === optIndex;
                    const isCorrectOption = correctIndex === optIndex;

                    let optionStyle =
                      "border-white/[0.1] bg-[#171717] text-[#e5e5e5] hover:border-[#a08672]/60 hover:bg-[#1e1e1e] hover:text-white";

                    if (isAnswered) {
                      if (isCorrectOption) {
                        optionStyle =
                          "border-emerald-500/50 bg-emerald-950/35 text-emerald-100";
                      } else if (isSelected && !isCorrectOption) {
                        optionStyle =
                          "border-rose-500/50 bg-rose-950/35 text-rose-100";
                      } else {
                        optionStyle =
                          "border-white/[0.06] bg-[#141414] text-[#737373]";
                      }
                    }

                    return (
                      <button
                        key={`${currentQuestion.id}-${optIndex}`}
                        type="button"
                        disabled={isAnswered}
                        onClick={() =>
                          handleSelectOption(currentQuestion.id, optIndex)
                        }
                        className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-[10px] border px-4 py-3 text-left text-base transition-colors duration-150 ${optionStyle}`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`font-mono-tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] border text-[12px] font-medium ${
                              isAnswered && isCorrectOption
                                ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                                : isAnswered && isSelected
                                  ? "border-rose-400/50 bg-rose-500/20 text-rose-200"
                                  : "border-white/[0.12] bg-[#111111] text-[#f2f2f2]"
                            }`}
                          >
                            {OPTION_LETTERS[optIndex]}
                          </span>
                          <span>{option}</span>
                        </div>

                        {isAnswered && isCorrectOption && (
                          <span className="inline-flex shrink-0 items-center gap-1.5 text-[12px] font-medium text-emerald-300">
                            <CheckCircle2 className="h-4 w-4" />
                            <span className="hidden sm:inline">Correct</span>
                          </span>
                        )}
                        {isAnswered && isSelected && !isCorrectOption && (
                          <span className="inline-flex shrink-0 items-center gap-1.5 text-[12px] font-medium text-rose-300">
                            <XCircle className="h-4 w-4" />
                            <span className="hidden sm:inline">
                              Your answer
                            </span>
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Explanation After Answering */}
                {isAnswered && (
                  <div
                    className={`mt-5 rounded-[10px] border-l-2 bg-[#171717] p-4 sm:ml-8 ${
                      isUserCorrect ? "border-emerald-400" : "border-[#a08672]"
                    }`}
                  >
                    <div
                      className={`font-mono-tabular text-[12px] font-medium ${
                        isUserCorrect ? "text-emerald-300" : "text-rose-300"
                      }`}
                    >
                      {isUserCorrect
                        ? "CORRECT ANSWER"
                        : `INCORRECT · CORRECT ANSWER IS ${OPTION_LETTERS[correctIndex]}`}
                    </div>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-[#d8d8d8]">
                      {currentQuestion.explanation}
                    </p>
                  </div>
                )}
              </div>

              {/* Navigation Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={safeIndex === 0}
                  onClick={handlePreviousQuestion}
                  className="btn-taste inline-flex h-11 items-center gap-2 rounded-[8px] border border-white/[0.14] bg-transparent px-4 text-[14px] font-medium text-[#f2f2f2] hover:border-white/[0.28] hover:bg-white/[0.04] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeft className="h-4 w-4 text-[#8f8f8f]" />
                  <span>Previous</span>
                </button>

                <div className="flex items-center gap-3">
                  {!isAnswered && (
                    <span className="text-[13px] text-[#8f8f8f]">
                      Select one option to continue
                    </span>
                  )}
                  <button
                    type="button"
                    disabled={!isAnswered}
                    onClick={handleNextQuestion}
                    className="btn-taste inline-flex h-11 items-center gap-2 rounded-[8px] bg-[#a08672] px-5 text-[14px] font-medium text-[#111111] hover:bg-[#b29986] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <span>
                      {isLastQuestion ? "View Final Result" : "Next Question"}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })()
      )}
    </section>
  );
}
