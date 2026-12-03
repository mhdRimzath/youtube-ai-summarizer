export const SUPPORTED_LANGUAGES = [
  { code: "en", name: "English", nativeName: "English", badge: "EN" },
  { code: "ta", name: "Tamil", nativeName: "தமிழ்", badge: "TA" },
];

/**
 * Extract an 11-character YouTube video ID from standard, short, Shorts, or embed URLs.
 * @param {string} url
 * @returns {string | null}
 */
export function extractYouTubeId(url) {
  if (!url || typeof url !== "string") return null;
  const trimmed = url.trim();
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube-nocookie\.com\/embed\/|youtube\.com\/shorts\/|youtube\.com\/live\/)([a-zA-Z0-9_-]{11})/,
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

/**
 * Resolve display metadata for a supported language code.
 * @param {string} code
 */
export function getLanguageInfo(code) {
  return (
    SUPPORTED_LANGUAGES.find((lang) => lang.code === code) ||
    SUPPORTED_LANGUAGES[0]
  );
}
