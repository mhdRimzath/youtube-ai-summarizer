import { useState } from "react";
import Navbar from "./components/Navbar";
import LandingPage from "./pages/LandingPage";
import DashboardPage from "./pages/DashboardPage";
import SummaryResultsPage from "./pages/SummaryResultsPage";
import { SAMPLE_VIDEOS, getSampleResultForUrl } from "./data/sampleData";

export default function App() {
  const [activePage, setActivePage] = useState("landing");
  const [urlInput, setUrlInput] = useState(SAMPLE_VIDEOS[0].url);
  const [language, setLanguage] = useState("en");
  const [isLoading, setIsLoading] = useState(false);
  const [activeResult, setActiveResult] = useState(() =>
    getSampleResultForUrl(SAMPLE_VIDEOS[0].url, "en")
  );

  const navigateTo = (page) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const handleGenerateSummary = (url, langCode) => {
    setIsLoading(true);
    setTimeout(() => {
      const result = getSampleResultForUrl(url, langCode);
      setActiveResult(result);
      setIsLoading(false);
      navigateTo("results");
    }, 1700);
  };

  const handleSelectSample = (sampleVideo) => {
    setUrlInput(sampleVideo.url);
    const result = getSampleResultForUrl(sampleVideo.url, language);
    setActiveResult(result);
    navigateTo("results");
  };

  const handleLanguageChange = (newLang) => {
    setLanguage(newLang);
    if (activeResult) {
      setActiveResult(getSampleResultForUrl(activeResult.url, newLang));
    }
  };

  const handleTrySampleFromLanding = () => {
    const first = SAMPLE_VIDEOS[0];
    setUrlInput(first.url);
    setActiveResult(getSampleResultForUrl(first.url, language));
    navigateTo("results");
  };

  return (
    <div className="min-h-screen bg-[#111111] text-[#f2f2f2]">
      <Navbar activePage={activePage} onNavigate={navigateTo} />

      <main>
        {activePage === "landing" && (
          <LandingPage
            onNavigate={navigateTo}
            onTrySample={handleTrySampleFromLanding}
          />
        )}

        {activePage === "dashboard" && (
          <DashboardPage
            url={urlInput}
            onUrlChange={setUrlInput}
            language={language}
            onLanguageChange={handleLanguageChange}
            onGenerate={handleGenerateSummary}
            onSelectSample={handleSelectSample}
            isLoading={isLoading}
          />
        )}

        {activePage === "results" && (
          <SummaryResultsPage
            video={activeResult}
            language={language}
            onLanguageChange={handleLanguageChange}
            onBackToDashboard={() => navigateTo("dashboard")}
          />
        )}
      </main>
    </div>
  );
}
