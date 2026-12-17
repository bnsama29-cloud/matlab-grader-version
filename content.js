(() => {
  const hostId = "matlab-grader-study-companion";
  if (document.getElementById(hostId)) return;

  const host = document.createElement("div");
  host.id = hostId;
  const shadow = host.attachShadow({ mode: "open" });

  const style = document.createElement("style");
  style.textContent = `
    :host { all: initial; }
    * { box-sizing: border-box; }
    .toggle {
      position: fixed; right: 20px; bottom: 20px; z-index: 2147483647;
      border: 0; border-radius: 999px; padding: 12px 18px;
      background: #075985; color: #fff; font: 600 14px/1.2 system-ui, sans-serif;
      box-shadow: 0 4px 16px #0003; cursor: pointer;
    }
    .panel {
      position: fixed; right: 20px; bottom: 74px; z-index: 2147483647;
      display: flex; flex-direction: column; gap: 10px;
      width: min(390px, calc(100vw - 32px)); max-height: min(560px, calc(100vh - 100px));
      padding: 16px; overflow: auto; border: 1px solid #cbd5e1; border-radius: 12px;
      background: #fff; color: #0f172a; box-shadow: 0 8px 32px #0003;
      font: 14px/1.45 system-ui, sans-serif;
    }
    .panel[hidden] { display: none; }
    h2 { margin: 0; font-size: 17px; }
    p { margin: 0; color: #475569; }
    textarea {
      width: 100%; min-height: 135px; resize: vertical; padding: 10px;
      border: 1px solid #94a3b8; border-radius: 8px; color: #0f172a;
      background: #fff; font: 13px/1.45 ui-monospace, SFMono-Regular, Consolas, monospace;
    }
    textarea:focus, button:focus-visible { outline: 3px solid #38bdf8; outline-offset: 2px; }
    .actions { display: flex; gap: 8px; }
    .actions button {
      border: 0; border-radius: 7px; padding: 9px 12px; cursor: pointer;
      font: 600 13px system-ui, sans-serif;
    }
    .review { background: #075985; color: white; }
    .clear { background: #e2e8f0; color: #0f172a; }
    .notice { padding: 9px; border-radius: 7px; background: #f0f9ff; color: #075985; }
    ul { display: grid; gap: 9px; margin: 0; padding: 0; list-style: none; }
    li { padding: 9px; border: 1px solid #e2e8f0; border-radius: 7px; }
    li strong { display: block; margin-bottom: 3px; }
    li span { color: #475569; }
    .privacy { font-size: 12px; color: #64748b; }
  `;

  const toggle = document.createElement("button");
  toggle.className = "toggle";
  toggle.type = "button";
  toggle.textContent = "Study review";
  toggle.setAttribute("aria-expanded", "true");

  const panel = document.createElement("section");
  panel.className = "panel";
  panel.setAttribute("aria-label", "MATLAB study review");

  const heading = document.createElement("h2");
  heading.textContent = "Review your MATLAB attempt";

  const intro = document.createElement("p");
  intro.textContent = "Paste code you wrote to get a few checks and questions. This does not produce or insert solutions.";

  const editor = document.createElement("textarea");
  editor.setAttribute("aria-label", "Your MATLAB code");
  editor.placeholder = "Paste your current MATLAB attempt here...";
  editor.spellcheck = false;

  const actions = document.createElement("div");
  actions.className = "actions";
  const reviewButton = document.createElement("button");
  reviewButton.className = "review";
  reviewButton.type = "button";
  reviewButton.textContent = "Review my code";

  const clearButton = document.createElement("button");
  clearButton.className = "clear";
  clearButton.type = "button";
  clearButton.textContent = "Clear";
  actions.append(reviewButton, clearButton);

  const notice = document.createElement("p");
  notice.className = "notice";
  notice.setAttribute("role", "status");
  notice.setAttribute("aria-live", "polite");
  notice.textContent = "Feedback is a lightweight checklist, not a MATLAB parser or correctness guarantee.";

  const results = document.createElement("ul");
  results.setAttribute("aria-label", "Review prompts");

  const privacy = document.createElement("p");
  privacy.className = "privacy";
  privacy.textContent = "Your pasted code stays in this page. Nothing is sent or saved by this extension.";

  panel.append(heading, intro, editor, actions, notice, results, privacy);
  shadow.append(style, toggle, panel);
  document.documentElement.append(host);

  function renderReview() {
    results.replaceChildren();
    for (const prompt of reviewMatlabCode(editor.value)) {
      const item = document.createElement("li");
      const title = document.createElement("strong");
      title.textContent = prompt.title;
      const detail = document.createElement("span");
      detail.textContent = prompt.detail;
      item.append(title, detail);
      results.append(item);
    }
  }

  reviewButton.addEventListener("click", renderReview);
  editor.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") renderReview();
  });
  clearButton.addEventListener("click", () => {
    editor.value = "";
    results.replaceChildren();
    notice.textContent = "Code cleared.";
    editor.focus();
  });
  toggle.addEventListener("click", () => {
    panel.hidden = !panel.hidden;
    toggle.setAttribute("aria-expanded", String(!panel.hidden));
    if (!panel.hidden) editor.focus();
  });
})();
