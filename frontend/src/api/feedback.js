const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";

export async function submitFeedback({ name, email, message }) {
  const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY?.trim();
  if (!accessKey) {
    throw new Error(
      "Feedback isn't configured. Set VITE_WEB3FORMS_ACCESS_KEY in frontend/.env.local."
    );
  }

  const response = await fetch(WEB3FORMS_ENDPOINT, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      access_key: accessKey,
      name,
      email,
      message,
      subject: "ClipBrief feedback",
    }),
  });

  const result = await response.json();
  if (!response.ok || result?.success !== true) {
    throw new Error(
      result?.message || `Feedback could not be sent (HTTP ${response.status}).`
    );
  }
}
