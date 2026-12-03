import { useRef, useState } from "react";
import Navbar from "./components/Navbar";
import LandingPage from "./pages/LandingPage";
import DashboardPage from "./pages/DashboardPage";
import SummaryResultsPage from "./pages/SummaryResultsPage";
import FeedbackPage from "./pages/FeedbackPage";
import {
  extractApiError,
  generateQuiz,
  summarizeVideo,
} from "./api/client";

export default function App() {
  const [activePage, setActivePage] = useState("landing");
  const [urlInput, setUrlInput] = useState("");
  const [language, setLanguage] = useState("en");

  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [analysisError, setAnalysisError] = useState(null);
  const [lastAttempt, setLastAttempt] = useState(null);

  const [activeAnalysis, setActiveAnalysis] = useState(null);
  const [sessionHistory, setSessionHistory] = useState([]);

  const [isRegeneratingQuiz, setIsRegeneratingQuiz] = useState(false);
  const [quizError, setQuizError] = useState(null);
  const workspaceGeneration = useRef(0);

  const navigateTo = (page) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const resetWorkspace = ({ clearHistory }) => {
    workspaceGeneration.current += 1;
    setActiveAnalysis(null);
    if (clearHistory) setSessionHistory([]);
    setUrlInput("");
    setLastAttempt(null);
    setAnalysisError(null);
    setQuizError(null);
    setIsLoading(false);
    setStatusMessage("");
    setIsRegeneratingQuiz(false);
    navigateTo("dashboard");
  };

  const handleOpenWorkspace = () => {
    resetWorkspace({ clearHistory: true });
  };

  const handleNewVideo = () => {
    resetWorkspace({ clearHistory: false });
  };

  const handleNavigation = (page) => {
    if (page === "dashboard") {
      handleOpenWorkspace();
    } else {
      navigateTo(page);
    }
  };

  const handleAnalyzeVideo = async (url, langCode) => {
    const requestGeneration = workspaceGeneration.current;
    setLastAttempt({ url, language: langCode });
    setAnalysisError(null);
    setQuizError(null);
    setIsLoading(true);
    setStatusMessage("Searching");

    try {
      const result = await summarizeVideo({ url, language: langCode });
      if (requestGeneration !== workspaceGeneration.current) return;
      setActiveAnalysis(result);
      setSessionHistory((prev) => {
        const filtered = prev.filter(
          (item) =>
            !(
              item.video.video_id === result.video.video_id &&
              item.video.output_language === result.video.output_language
            )
        );
        return [result, ...filtered].slice(0, 6);
      });
      navigateTo("results");
    } catch (err) {
      if (requestGeneration !== workspaceGeneration.current) return;
      const normalized = extractApiError(err);
      setAnalysisError(normalized);
    } finally {
      if (requestGeneration === workspaceGeneration.current) {
        setIsLoading(false);
        setStatusMessage("");
      }
    }
  };

  const handleRetryAnalysis = () => {
    if (lastAttempt) {
      handleAnalyzeVideo(lastAttempt.url, lastAttempt.language);
    } else if (urlInput.trim()) {
      handleAnalyzeVideo(urlInput.trim(), language);
    }
  };

  const handleRegenerateQuiz = async () => {
    if (!activeAnalysis?.full_transcript_text) return;
    const requestGeneration = workspaceGeneration.current;
    setIsRegeneratingQuiz(true);
    setQuizError(null);

    try {
      const quizResult = await generateQuiz({
        transcript: activeAnalysis.full_transcript_text,
        language,
        num_questions: 5,
      });
      if (requestGeneration !== workspaceGeneration.current) return;
      setActiveAnalysis((prev) =>
        prev ? { ...prev, quiz: quizResult.questions } : prev
      );
    } catch (err) {
      if (requestGeneration === workspaceGeneration.current) {
        setQuizError(extractApiError(err));
      }
    } finally {
      if (requestGeneration === workspaceGeneration.current) {
        setIsRegeneratingQuiz(false);
      }
    }
  };

  const handleSelectHistoryItem = (item) => {
    setActiveAnalysis(item);
    setUrlInput(item.video.url);
    setLanguage(item.video.output_language);
    setAnalysisError(null);
    setQuizError(null);
    navigateTo("results");
  };

  return (
    <div className="min-h-screen bg-[#111111] text-[#f2f2f2]">
      <Navbar activePage={activePage} onNavigate={handleNavigation} />

      <main>
        {activePage === "landing" && (
          <LandingPage
            onNavigate={handleNavigation}
            hasActiveBrief={Boolean(activeAnalysis)}
          />
        )}

        {activePage === "dashboard" && (
          <DashboardPage
            url={urlInput}
            onUrlChange={setUrlInput}
            language={language}
            onLanguageChange={setLanguage}
            onAnalyze={handleAnalyzeVideo}
            onRetry={handleRetryAnalysis}
            onDismissError={() => setAnalysisError(null)}
            analysisError={analysisError}
            isLoading={isLoading}
            statusMessage={statusMessage}
            history={sessionHistory}
            onSelectHistoryItem={handleSelectHistoryItem}
          />
        )}

        {activePage === "results" && (
          <SummaryResultsPage
            analysis={activeAnalysis}
            language={language}
            onLanguageChange={setLanguage}
            onReanalyze={handleAnalyzeVideo}
            onBackToDashboard={handleOpenWorkspace}
            onNewVideo={handleNewVideo}
            onRegenerateQuiz={handleRegenerateQuiz}
            isLoading={isLoading}
            statusMessage={statusMessage}
            analysisError={analysisError}
            onRetry={handleRetryAnalysis}
            onDismissError={() => setAnalysisError(null)}
            isRegeneratingQuiz={isRegeneratingQuiz}
            quizError={quizError}
            onDismissQuizError={() => setQuizError(null)}
          />
        )}

        {activePage === "feedback" && (
          <FeedbackPage onNavigate={handleNavigation} />
        )}
      </main>
    </div>
  );
}
