const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";

export async function submitFeedback({
  name,
  email,
  category,
  rating,
  message,
  botcheck,
}) {
  const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY?.trim();
  if (!accessKey) {
    throw new Error(
      "Feedback service is not configured. Set VITE_WEB3FORMS_ACCESS_KEY in frontend/.env.local."
    );
  }

  let response;
  try {
    response = await fetch(WEB3FORMS_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        access_key: accessKey,
        name,
        email,
        category,
        rating,
        message,
        botcheck,
        subject: `ClipBrief feedback: ${category}`,
      }),
    });
  } catch {
    throw new Error(
      "Could not reach the feedback service. Check your connection and try again."
    );
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error(
      `The feedback service returned an unreadable response (HTTP ${response.status}).`
    );
  }

  if (!response.ok || result?.success !== true) {
    throw new Error(
      result?.message ||
        result?.body?.message ||
        result?.error ||
        `Feedback could not be sent (HTTP ${response.status}).`
    );
  }

  return result;
}
