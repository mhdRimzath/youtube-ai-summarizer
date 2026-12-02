export const SUPPORTED_LANGUAGES = [
  { code: "en", name: "English", nativeName: "English", badge: "EN" },
  { code: "ta", name: "Tamil", nativeName: "தமிழ்", badge: "TA" },
];

/**
 * Extract a YouTube video ID from common URL formats.
 * Returns null if the URL does not match a known YouTube pattern.
 */
export function extractYouTubeId(url) {
  if (!url || typeof url !== "string") return null;
  const trimmed = url.trim();
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/,
  ];

  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }
  return null;
}

export const SAMPLE_VIDEOS = [
  {
    id: "ai-agents-2026",
    videoId: "aircAruvnKk",
    url: "https://www.youtube.com/watch?v=aircAruvnKk",
    title: "Building Reliable AI Agents: Tool Calling, Memory & Evaluation Loops",
    channel: "NeuralCraft Engineering",
    channelHandle: "@neuralcraft",
    duration: "24:18",
    views: "412K views",
    publishedAt: "2 weeks ago",
    category: "AI Engineering",
    originalLanguage: "English",
    summary: {
      tldr: "Production AI agents succeed when constrained by deterministic workflows, structured tool schemas, short-term scratchpad memory, and automated evaluation harnesses rather than open-ended autonomous loops.",
      overview:
        "This technical deep dive breaks down the gap between flashy agent prototypes and dependable production systems. Instead of giving a language model unlimited autonomy, high-reliability architectures combine bounded state machines with strict JSON tool contracts. The speaker walks through retrieval-backed memory tiers, retry budgets for external APIs, and continuous trace-based evaluations to catch silent reasoning regressions before deployment.",
      readingTime: "2 min read",
      compressionRatio: "89% shorter",
      sections: [
        {
          heading: "Why Naive Agent Loops Fail in Production",
          content:
            "Unconstrained ReAct loops compound small reasoning errors across multi-step tasks. Without explicit step limits, schema validation, and fallback states, error rates grow exponentially after step four.",
        },
        {
          heading: "Structured Tooling & Guardrails",
          content:
            "Every tool should expose a narrow, typed interface with clear validation errors returned directly to the model. Separating read-only tools from state-mutating actions enables human-in-the-loop checkpoints.",
        },
        {
          heading: "Trace-Driven Evaluation Pipelines",
          content:
            "Log every prompt, tool call, latency metric, and intermediate observation. Curate failing production traces into a golden regression suite that runs on every prompt or model update.",
        },
      ],
    },
    localizedSummaries: {
      ta: {
        tldr: "நம்பகமான AI ஏஜென்ட்கள் திறந்தநிலை சுழற்சிகளை விட வரையறுக்கப்பட்ட பணிப்பாய்வுகள், கட்டமைக்கப்பட்ட கருவி திட்டங்கள் (tool schemas), குறுகிய கால நினைவகம் மற்றும் தானியங்கி மதிப்பீட்டு அமைப்புகளின் மூலம் சிறப்பாக செயல்படுகின்றன.",
        overview:
          "இந்த தொழில்நுட்ப விளக்கம், சோதனை நிலை ஏஜென்ட் முன்மாதிரிகளுக்கும் நம்பகமான தயாரிப்பு நிலை அமைப்புகளுக்கும் இடையிலான இடைவெளியை விளக்குகிறது. மொழி மாதிரிக்கு வரம்பற்ற சுதந்திரம் கொடுப்பதற்குப் பதிலாக, நிலை இயந்திரங்கள் (state machines) மற்றும் கடுமையான JSON கருவி ஒப்பந்தங்களை இணைப்பது அவசியம் என்பதை பேச்சாளர் விவரிக்கிறார்.",
        sections: [
          {
            heading: "திறந்த ஏஜென்ட் சுழற்சிகள் ஏன் தோல்வியடைகின்றன",
            content:
              "கட்டுப்பாடற்ற ReAct சுழற்சிகளில் சிறிய தர்க்கப் பிழைகள் பல படிகளில் பெருகுகின்றன. தெளிவான படி வரம்புகள் மற்றும் திட்ட சரிபார்ப்பு இல்லாமல் பிழை விகிதம் விரைவாக உயர்கிறது.",
          },
          {
            heading: "கட்டமைக்கப்பட்ட கருவிகள் மற்றும் பாதுகாப்பு",
            content:
              "ஒவ்வொரு கருவியும் தெளிவான பிழை செய்திகளை மாதிரிக்குத் திருப்பி அனுப்ப வேண்டும். வாசிப்பு மற்றும் தரவு மாற்றும் செயல்களைப் பிரிப்பது பாதுகாப்பான சரிபார்ப்பை உறுதி செய்கிறது.",
          },
          {
            heading: "தொடர் மதிப்பீட்டு (Evaluation) முறைகள்",
            content:
              "ஒவ்வொரு prompt, கருவி அழைப்பு மற்றும் செயல்திறன் தரவையும் பதிவு செய்யுங்கள். தோல்வியடைந்த நிகழ்வுகளை நிரந்தர சோதனை தொகுப்பாக மாற்றி மாற்றங்களைச் சரிபார்க்கவும்.",
          },
        ],
      },
    },
    keyPoints: [
      {
        id: "kp-1",
        timestamp: "02:15",
        title: "Prefer Bounded Workflows Over Open Loops",
        description:
          "Use explicit state transitions and max-iteration budgets instead of letting an agent loop indefinitely on ambiguous failures.",
        tag: "Architecture",
      },
      {
        id: "kp-2",
        timestamp: "07:40",
        title: "Design Narrow, Self-Documenting Tool Schemas",
        description:
          "Return actionable validation messages when parameters are invalid so the model can self-correct on the next turn.",
        tag: "Tooling",
      },
      {
        id: "kp-3",
        timestamp: "13:05",
        title: "Separate Working Memory from Long-Term Knowledge",
        description:
          "Keep the active context window focused on the current task state and retrieve historical facts lazily via vector or keyword search.",
        tag: "Memory",
      },
      {
        id: "kp-4",
        timestamp: "18:52",
        title: "Gate Mutating Actions Behind Verification",
        description:
          "Require confirmation or dry-run diffs before executing irreversible writes like billing updates or database deletions.",
        tag: "Safety",
      },
      {
        id: "kp-5",
        timestamp: "21:30",
        title: "Turn Production Failures Into Regression Evals",
        description:
          "Capture full execution traces to benchmark prompt edits and model upgrades against real edge cases.",
        tag: "Evaluation",
      },
    ],
    quiz: [
      {
        id: "q-1",
        question: "Why do unconstrained multi-step agent loops frequently degrade after several steps?",
        options: [
          "Small reasoning and tool errors compound across consecutive turns",
          "JSON serialization cannot represent nested arrays",
          "HTTP connections automatically time out after 3 requests",
          "React state hooks block asynchronous model streaming",
        ],
        correctIndex: 0,
        explanation:
          "Each step's small error probability compounds across turns, so bounded workflows and step limits are essential for reliability.",
      },
      {
        id: "q-2",
        question: "How should tools respond when the model passes invalid arguments?",
        options: [
          "Silently ignore the call and return an empty string",
          "Crash the entire backend worker immediately",
          "Return a clear, structured validation error so the model can self-correct",
          "Retry the exact same invalid arguments five times",
        ],
        correctIndex: 2,
        explanation:
          "Actionable validation feedback inside the tool response lets the model fix malformed parameters on its next turn.",
      },
      {
        id: "q-3",
        question: "What is the recommended practice for state-mutating or irreversible tool actions?",
        options: [
          "Run them in parallel without logging",
          "Gate them behind dry-run checks or human confirmation",
          "Disable schema validation for faster execution",
          "Store credentials directly in the prompt text",
        ],
        correctIndex: 1,
        explanation:
          "Separating read-only queries from mutating actions allows safe previews or human approval before irreversible side effects.",
      },
      {
        id: "q-4",
        question: "What makes a trace-driven evaluation suite valuable over time?",
        options: [
          "It removes the need for unit tests in frontend code",
          "It converts real failing production traces into repeatable regression benchmarks",
          "It increases model temperature automatically",
          "It replaces environment variables with hardcoded keys",
        ],
        correctIndex: 1,
        explanation:
          "Saving real failure traces into a golden dataset ensures prompt or model changes don't reintroduce past bugs.",
      },
    ],
    transcript: [
      {
        id: "t-1",
        timestamp: "00:12",
        seconds: 12,
        speaker: "Host",
        text: "Welcome back. Today we are looking at why most demo AI agents look magical in a two-minute video yet struggle when deployed to real users.",
      },
      {
        id: "t-2",
        timestamp: "02:15",
        seconds: 135,
        speaker: "Host",
        text: "The core issue is compounding error. If each step has a ninety percent success rate, a ten-step autonomous chain succeeds barely thirty-five percent of the time.",
      },
      {
        id: "t-3",
        timestamp: "07:40",
        seconds: 460,
        speaker: "Host",
        text: "To fix this, start with deterministic routing and narrow tool schemas. When an input fails Pydantic validation, pass a concise error back to the model instead of throwing a 500.",
      },
      {
        id: "t-4",
        timestamp: "13:05",
        seconds: 785,
        speaker: "Host",
        text: "Next, manage context aggressively. Keep only the active plan and recent observations in working memory, and fetch archived context on demand.",
      },
      {
        id: "t-5",
        timestamp: "18:52",
        seconds: 1132,
        speaker: "Host",
        text: "Always classify tools into read-only versus mutating operations. Any write that cannot be undone belongs behind a confirmation gate or preview step.",
      },
      {
        id: "t-6",
        timestamp: "21:30",
        seconds: 1290,
        speaker: "Host",
        text: "Finally, log full execution traces. Every bug a user discovers in production should become a permanent test case in your evaluation suite.",
      },
    ],
  },
  {
    id: "system-design-cache",
    videoId: "U3aXWizDbQ4",
    url: "https://www.youtube.com/watch?v=U3aXWizDbQ4",
    title: "Distributed Caching Patterns Every Full-Stack Engineer Should Know",
    channel: "ScalePath Academy",
    channelHandle: "@scalepath",
    duration: "18:42",
    views: "289K views",
    publishedAt: "1 month ago",
    category: "System Design",
    originalLanguage: "English",
    summary: {
      tldr: "Effective distributed caching pairs cache-aside reads with explicit TTL jitter, stampede protection via singleflight locking, and thoughtful invalidation strategies tailored to read/write ratios.",
      overview:
        "This session walks through practical caching architectures using Redis alongside relational databases. It compares cache-aside, write-through, and write-behind patterns, demonstrates how synchronized TTL expirations trigger thundering herds, and shows how lightweight request coalescing prevents database overload during traffic spikes.",
      readingTime: "2 min read",
      compressionRatio: "86% shorter",
      sections: [
        {
          heading: "Choosing the Right Caching Strategy",
          content:
            "Cache-aside remains the safest default for read-heavy APIs because the application stays resilient even if the cache restarts cold.",
        },
        {
          heading: "Preventing Cache Stampedes",
          content:
            "Add randomized jitter to TTL values and coalesce concurrent misses for the same key so only one worker queries the primary database.",
        },
      ],
    },
    localizedSummaries: {
      ta: {
        tldr: "சிறந்த பகிர்ந்தளிக்கப்பட்ட கேச்சிங் (distributed caching) முறையானது cache-aside வாசிப்பு, சீரற்ற TTL ஜிட்டர் மற்றும் singleflight பூட்டுதல் மூலம் தரவுத்தள சுமையைத் தடுக்கிறது.",
        overview:
          "Redis மற்றும் தொடர்புடைய தரவுத்தளங்களுடன் செயல்படும் நடைமுறை கேச்சிங் கட்டமைப்புகளை இந்த அமர்வு விளக்குகிறது. ஒரே நேரத்தில் பல கோரிக்கைகள் வரும்போது தரவுத்தளம் அதிக சுமையால் பாதிக்கப்படுவதை எவ்வாறு தடுப்பது என்பதைக் காட்டுகிறது.",
        sections: [
          {
            heading: "சரியான கேச்சிங் முறையைத் தேர்ந்தெடுத்தல்",
            content:
              "அதிக வாசிப்பு கொண்ட API-களுக்கு cache-aside முறை மிகவும் பாதுகாப்பானது; கேச் காலியாக இருந்தாலும் பயன்பாடு தடையின்றி இயங்கும்.",
          },
          {
            heading: "கேச் நெரிசலைத் (Stampede) தடுத்தல்",
            content:
              "TTL நேரத்தில் சீரற்ற மாறுபாட்டைச் சேர்த்து, ஒரே சாவிக்கான இணை கோரிக்கைகளை ஒருங்கிணைத்தால் ஒரு worker மட்டுமே தரவுத்தளத்தை அணுகும்.",
          },
        ],
      },
    },
    keyPoints: [
      {
        id: "sd-1",
        timestamp: "03:10",
        title: "Default to Cache-Aside for Resilience",
        description:
          "Lazy population keeps write paths simple and prevents stale pre-warming of keys nobody requests.",
        tag: "Pattern",
      },
      {
        id: "sd-2",
        timestamp: "09:24",
        title: "Use TTL Jitter to Avoid Thundering Herds",
        description:
          "Spreading expiration windows by ±15% stops thousands of keys from expiring simultaneously.",
        tag: "Reliability",
      },
      {
        id: "sd-3",
        timestamp: "14:48",
        title: "Coalesce Concurrent Cache Misses",
        description:
          "Use singleflight locks so one request recomputes a hot key while parallel callers await the shared result.",
        tag: "Performance",
      },
    ],
    quiz: [
      {
        id: "sdq-1",
        question: "Why should you add random jitter to cache TTLs?",
        options: [
          "To encrypt cached JSON values automatically",
          "To prevent many keys from expiring at the exact same moment and overloading the database",
          "To double the memory capacity of Redis",
          "To bypass CORS restrictions in browsers",
        ],
        correctIndex: 1,
        explanation:
          "TTL jitter staggers expiration timestamps so cache misses spread out smoothly instead of hitting the database all at once.",
      },
      {
        id: "sdq-2",
        question: "What problem does the singleflight pattern solve?",
        options: [
          "Multiple concurrent requests rebuilding the same expired hot key simultaneously",
          "CSS layout shifting on mobile screens",
          "SQL injection in query parameters",
          "Slow npm package installation",
        ],
        correctIndex: 0,
        explanation:
          "Singleflight deduplicates concurrent miss computations for the same key so the origin database is queried once.",
      },
    ],
    transcript: [
      {
        id: "sdt-1",
        timestamp: "00:45",
        seconds: 45,
        speaker: "Instructor",
        text: "Caching looks simple on paper—check Redis, fallback to Postgres—until a viral post hits an expired key at ten thousand requests per second.",
      },
      {
        id: "sdt-2",
        timestamp: "09:24",
        seconds: 564,
        speaker: "Instructor",
        text: "Never set identical round-number TTLs during a bulk seed. Add ten to twenty percent random jitter so expirations never synchronize.",
      },
      {
        id: "sdt-3",
        timestamp: "14:48",
        seconds: 888,
        speaker: "Instructor",
        text: "Pair TTL jitter with singleflight coalescing in your API tier so only a single database query runs per missing key.",
      },
    ],
  },
  {
    id: "fastapi-react-best-practices",
    videoId: "0sOvCWFmrtA",
    url: "https://www.youtube.com/watch?v=0sOvCWFmrtA",
    title: "Designing Clean FastAPI + React Architectures for Modern AI Apps",
    channel: "StackForge Studio",
    channelHandle: "@stackforge",
    duration: "15:09",
    views: "164K views",
    publishedAt: "5 days ago",
    category: "Full-Stack",
    originalLanguage: "English",
    summary: {
      tldr: "Separating React UI state from typed Axios API clients and keeping FastAPI routes thin over dedicated service modules produces maintainable, testable AI applications.",
      overview:
        "A practical walkthrough of structuring full-stack AI applications with React on the frontend and FastAPI on the backend. Covers clean folder boundaries, environment validation, defensive loading/error states, and modular service layers for third-party AI SDKs.",
      readingTime: "1 min read",
      compressionRatio: "84% shorter",
      sections: [
        {
          heading: "Thin Routes, Focused Services",
          content:
            "Keep FastAPI route handlers focused on request validation and HTTP status codes while delegating external API calls to isolated service modules.",
        },
        {
          heading: "Resilient Frontend API Clients",
          content:
            "Centralize timeouts, headers, and error normalization in one Axios instance rather than scattering fetch calls across components.",
        },
      ],
    },
    localizedSummaries: {
      ta: {
        tldr: "React UI நிலையை Axios API கிளையண்டிலிருந்து பிரித்து, FastAPI வழிகளைச் சிறியதாக வைத்து வணிக தர்க்கத்தை service தொகுதிகளில் அமைப்பது பராமரிக்க எளிதான AI செயலிகளை உருவாக்கும்.",
        overview:
          "React மற்றும் FastAPI கொண்டு நவீன AI பயன்பாடுகளை எவ்வாறு சுத்தமாக கட்டமைப்பது என்பதற்கான நடைமுறை வழிகாட்டி. கோப்புறை அமைப்பு, சூழல் மாறிகள் சரிபார்ப்பு மற்றும் AI SDK அழைப்புகளைப் பிரிப்பது குறித்து இதில் விளக்கப்பட்டுள்ளது.",
        sections: [
          {
            heading: "எளிய API வழிகள் மற்றும் Service பிரிவு",
            content:
              "FastAPI வழிகள் தரவு சரிபார்ப்பு மற்றும் HTTP நிலைக் குறியீடுகளை மட்டும் கையாள வேண்டும்; வெளிப்புற AI அழைப்புகளைத் தனி service கோப்புகளில் வைக்க வேண்டும்.",
          },
          {
            heading: "நம்பகமான Frontend Axios கிளையண்ட்",
            content:
              "Timeout, தலைப்புகள் மற்றும் பிழை கையாளுதலை ஒரே Axios நிகழ்வில் ஒருங்கிணைப்பதன் மூலம் React கூறுகளைத் தெளிவாக வைத்திருக்கலாம்.",
          },
        ],
      },
    },
    keyPoints: [
      {
        id: "fs-1",
        timestamp: "02:50",
        title: "Centralize HTTP Logic in an Axios Client",
        description:
          "Configure baseURL, timeouts, and interceptors once so UI components remain declarative.",
        tag: "Frontend",
      },
      {
        id: "fs-2",
        timestamp: "08:12",
        title: "Isolate AI SDK Calls Inside Service Modules",
        description:
          "Wrapping Gemini and transcript calls in pure service functions makes unit testing and model swapping effortless.",
        tag: "Backend",
      },
    ],
    quiz: [
      {
        id: "fsq-1",
        question: "Why should FastAPI route handlers stay thin?",
        options: [
          "To keep HTTP parsing separate from reusable business logic",
          "Because Python does not support importing external libraries in routes",
          "Because React requires FastAPI routes to be under 10 lines",
          "To avoid using JSON responses",
        ],
        correctIndex: 0,
        explanation:
          "Keeping business logic in dedicated service modules improves readability, reuse, and testability.",
      },
    ],
    transcript: [
      {
        id: "fst-1",
        timestamp: "01:10",
        seconds: 70,
        speaker: "Speaker",
        text: "Great full-stack apps start with clear boundaries: components render state, Axios handles transport, and FastAPI services own business logic.",
      },
      {
        id: "fst-2",
        timestamp: "08:12",
        seconds: 492,
        speaker: "Speaker",
        text: "When you isolate your LLM and transcript fetchers in dedicated service modules, swapping models or adding caching takes minutes.",
      },
    ],
  },
];

/**
 * Build a sample analysis result for any user-entered YouTube URL.
 * Matches known sample presets or synthesizes a realistic preview for custom URLs.
 */
export function getSampleResultForUrl(url, languageCode = "en") {
  const videoId = extractYouTubeId(url);
  const matchedPreset =
    SAMPLE_VIDEOS.find(
      (item) =>
        item.url === url?.trim() || (videoId && item.videoId === videoId)
    ) || SAMPLE_VIDEOS[0];

  const isCustomUrl =
    Boolean(videoId) && !SAMPLE_VIDEOS.some((v) => v.videoId === videoId);

  const baseVideo = isCustomUrl
    ? {
        ...matchedPreset,
        id: `custom-${videoId}`,
        videoId,
        url: url.trim(),
        title: `Video Brief (${videoId}): ${matchedPreset.title}`,
        channel: "YouTube Channel",
        channelHandle: "@creator",
        publishedAt: "Recent upload",
      }
    : matchedPreset;

  const localized = baseVideo.localizedSummaries?.[languageCode];
  const selectedLang =
    SUPPORTED_LANGUAGES.find((l) => l.code === languageCode) ||
    SUPPORTED_LANGUAGES[0];

  return {
    ...baseVideo,
    selectedLanguage: selectedLang,
    summary: {
      ...baseVideo.summary,
      tldr: localized?.tldr || baseVideo.summary.tldr,
      overview: localized?.overview || baseVideo.summary.overview,
      sections: localized?.sections || baseVideo.summary.sections,
    },
  };
}
