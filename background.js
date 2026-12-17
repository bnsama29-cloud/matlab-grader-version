chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel?.setPanelBehavior?.({ openPanelOnActionClick: true });
});
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === "MATLAB_CAPTURE_VISIBLE") {
    const windowId = sender.tab?.windowId;
    if (windowId === undefined) { sendResponse({ error: "Could not identify the Grader tab." }); return; }
    chrome.tabs.captureVisibleTab(windowId, { format: "jpeg", quality: 55 })
      .then(dataUrl => sendResponse({ dataUrl }), error => sendResponse({ error: error.message }));
    return true;
  }
  if (message?.type === "MATLAB_GEMINI_REQUEST") {
    runGemini(message.payload).then(result => sendResponse({ result }), error => sendResponse({ error: error.message }));
    return true;
  }
});
async function runGemini(payload) {
  const settings = await chrome.storage.sync.get(["geminiApiKey", "geminiModel"]);
  const key = (settings.geminiApiKey || "").trim();
  if (!key) throw new Error("Add your Gemini API key in extension Settings first.");
  const model = settings.geminiModel || "gemini-2.5-flash";
  const parts = [{ text: payload.prompt || "" }];
  const imageList = payload.imageDataUrls || (payload.imageDataUrl ? [payload.imageDataUrl] : []);\n  for (const imageDataUrl of imageList.slice(0, 8)) {
    const match = imageDataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (!match) continue;
    parts.push({ inline_data: { mime_type: match[1], data: match[2] } });
  }
  const response = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent?key=" + encodeURIComponent(key),
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts }],
        generationConfig: { temperature: 0.1, maxOutputTokens: 8192 }
      })
    }
  );
  const data = await response.json();
  if (!response.ok) throw new Error(data?.error?.message || "Gemini request failed (" + response.status + ").");
  const text = (data.candidates?.[0]?.content?.parts || []).map(part => part.text || "").join("\n").trim();
  if (!text) throw new Error("Gemini returned an empty response.");
  return text;
}