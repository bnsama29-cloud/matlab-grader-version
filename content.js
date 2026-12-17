(() => {
  const hostId = "matlab-grader-study-companion";
  if (document.getElementById(hostId)) return;
  const host = document.createElement("div");
  host.id = hostId;
  const root = host.attachShadow({ mode: "open" });
  const style = document.createElement("style");
  style.textContent = `
    :host{all:initial}*{box-sizing:border-box}
    .launcher{position:fixed;right:22px;bottom:16px;z-index:2147483647;border:0;border-radius:22px;padding:12px 22px;background:#075985;color:white;font:700 14px system-ui;box-shadow:0 3px 14px #0004;cursor:pointer}
    .dock{position:fixed;left:16px;right:16px;bottom:12px;z-index:2147483646;background:#fff;color:#0f172a;border:1px solid #cbd5e1;border-radius:13px;box-shadow:0 8px 36px #0004;padding:13px 16px;font:13px/1.4 system-ui;max-height:min(48vh,430px);overflow:auto}
    .dock[hidden]{display:none}.top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:8px}.top strong{font-size:16px}.muted{color:#64748b;font-size:11px}
    .grid{display:grid;grid-template-columns:minmax(220px,1fr) minmax(220px,1fr);gap:10px}
    textarea{width:100%;border:1px solid #cbd5e1;border-radius:7px;padding:8px;background:#fff;color:#0f172a;font:12px/1.4 ui-monospace,Consolas,monospace;resize:vertical;min-height:85px}
    .answer{min-height:115px;max-height:190px;white-space:pre;overflow:auto}
    button{border:0;border-radius:7px;padding:8px 12px;background:#075985;color:#fff;font:600 12px system-ui;cursor:pointer}
    button.secondary{background:#e2e8f0;color:#0f172a}button:disabled{opacity:.5;cursor:wait}
    .actions{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-top:7px}.status{min-height:16px;color:#0369a1;font-size:11px;margin:7px 0 0}
    @media(max-width:700px){.dock{left:6px;right:6px;bottom:6px;max-height:65vh}.grid{grid-template-columns:1fr}.answer{max-height:130px}}
  `;
  const launcher = document.createElement("button");
  launcher.className = "launcher";
  launcher.textContent = "MATLAB Study Companion";
  const dock = document.createElement("section");
  dock.className = "dock";
  dock.hidden = true;
  dock.setAttribute("aria-label", "MATLAB Study Companion");
  dock.innerHTML = `<div class="top"><div><strong>MATLAB Study Companion</strong><div class="muted">Click inside the Script editor to capture the question page and generate a MATLAB script.</div></div><button class="secondary" id="close">Minimize</button></div>
  <div class="grid"><div><div class="top"><b>Detected question / page text</b><button class="secondary" id="refresh">Extract text</button></div><textarea id="question" style="min-height:120px" placeholder="Question text extracted from the page."></textarea><div class="actions"><button id="generate">Generate from current page</button><button class="secondary" id="clear">Clear</button></div></div>
  <div><div class="top"><b>Generated MATLAB script</b><span class="muted">Review before using</span></div><textarea id="answer" class="answer" placeholder="Generated MATLAB code will appear here."></textarea><div class="actions"><button id="insert">Insert into Script editor</button><button class="secondary" id="copy">Copy script</button></div><p class="status" id="status" role="status" aria-live="polite">Ready. Click inside the Grader Script editor to start.</p></div></div>`;
  root.append(style, launcher, dock);
  document.documentElement.append(host);
  const $ = id => root.getElementById(id);
  const send = message => new Promise((resolve, reject) => chrome.runtime.sendMessage(message, response => {
    if (chrome.runtime.lastError) reject(new Error(chrome.runtime.lastError.message));
    else resolve(response || {});
  }));
  const setStatus = (message, error = false) => {
    $("status").textContent = message;
    $("status").style.color = error ? "#b91c1c" : "#0369a1";
  };
  const editorSelector = ".monaco-editor,.ace_editor,.CodeMirror,.cm-editor,textarea,[contenteditable='true'],[role='textbox']";
  let busy = false;
  let lastEditor = null;

  function findEditorFrom(target) {
    if (!(target instanceof Element) || host.contains(target)) return null;
    const editor = target.closest(editorSelector);
    if (!editor || host.contains(editor)) return null;
    const rect = editor.getBoundingClientRect();
    if (rect.width < 160 || rect.height < 25) return null;
    if (editor.matches("textarea") && (editor.disabled || editor.readOnly)) return null;
    return editor;
  }
  function getEditorValue(el) {
    try {
      const monaco = window.monaco?.editor?.getEditors?.().find(e => e.hasTextFocus?.() || e.getDomNode?.()?.contains(el) || el.contains?.(e.getDomNode?.()));
      if (monaco) return monaco.getValue();
    } catch (e) {}
    try { const aceEl = el.closest?.(".ace_editor") || (el.classList.contains("ace_editor") ? el : null); const ace = aceEl?.env?.editor || (aceEl && window.ace?.edit?.(aceEl)); if (ace) return ace.getValue(); } catch (e) {}
    try { const cm = el.CodeMirror || el.closest?.(".CodeMirror")?.CodeMirror; if (cm) return cm.getValue(); } catch (e) {}
    const inner = el.querySelector?.(".cm-content");
    if (inner) return inner.innerText || "";
    if (el.matches("textarea")) return el.value || "";
    if (el.isContentEditable) return el.innerText || el.textContent || "";
    return "";
  }
  function insertIntoEditor(value, preferred) {
    try {
      const editors = window.monaco?.editor?.getEditors?.() || [];
      const monaco = editors.find(e => e.hasTextFocus?.()) || editors.find(e => preferred?.contains(e.getDomNode?.()));
      if (monaco) { monaco.setValue(value); monaco.focus(); return "Monaco"; }
    } catch (e) {}
    try {
      const aceEl = preferred?.closest?.(".ace_editor") || preferred?.querySelector?.(".ace_editor") || document.querySelector(".ace_editor");
      const ace = aceEl?.env?.editor || (aceEl && window.ace?.edit?.(aceEl));
      if (ace) { ace.setValue(value, -1); ace.focus(); return "Ace"; }
    } catch (e) {}
    try {
      const cmEl = preferred?.closest?.(".CodeMirror") || preferred?.querySelector?.(".CodeMirror") || document.querySelector(".CodeMirror");
      if (cmEl?.CodeMirror) { cmEl.CodeMirror.setValue(value); cmEl.CodeMirror.focus(); return "CodeMirror"; }
    } catch (e) {}
    const target = preferred?.matches?.("textarea,[contenteditable='true']") ? preferred :
      preferred?.querySelector?.("textarea,[contenteditable='true']") ||
      document.querySelector("textarea:not([data-matlab-companion]),[contenteditable='true']");
    if (target && !host.contains(target) && !target.disabled && !target.readOnly) {
      target.focus();
      if (target.isContentEditable) {
        target.textContent = value;
        target.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: value }));
      } else {
        const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")?.set;
        if (setter) setter.call(target, value); else target.value = value;
        target.dispatchEvent(new Event("input", { bubbles: true }));
        target.dispatchEvent(new Event("change", { bubbles: true }));
      }
      return "text editor";
    }
    return null;
  }
  function extractQuestionText() {
    const excluded = "script,style,noscript,textarea,input,select,button,pre,code,[contenteditable='true'],.monaco-editor,.CodeMirror,.ace_editor,nav,header,footer";
    const clone = document.body.cloneNode(true);
    clone.querySelectorAll(excluded).forEach(node => node.remove());
    let text = (clone.innerText || clone.textContent || "").trim();
    const math = [...document.querySelectorAll("math,.MathJax,mjx-container,[class*='math']")]
      .map(el => el.getAttribute("alttext") || el.getAttribute("aria-label") || el.textContent.trim()).filter(Boolean);
    if (math.length) text += "\n\nMath expressions detected:\n" + [...new Set(math)].slice(0, 50).join("\n");
    return text.slice(0, 22000);
  }
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  async function captureWholePage() {
    const originalY = window.scrollY;
    const viewport = Math.max(400, window.innerHeight);
    const maxY = Math.max(0, document.documentElement.scrollHeight - viewport);
    const count = Math.max(1, Math.min(8, Math.ceil((maxY + viewport) / (viewport * 0.82))));
    const positions = count === 1 ? [0] : Array.from({ length: count }, (_, i) => Math.round(maxY * i / (count - 1)));
    const images = [];
    try {
      for (const y of positions) {
        window.scrollTo(0, y);
        await wait(180);
        const result = await send({ type: "MATLAB_CAPTURE_VISIBLE" });
        if (result.error) throw new Error(result.error);
        if (result.dataUrl) images.push(result.dataUrl);
      }
    } finally {
      window.scrollTo(0, originalY);
      await wait(100);
      if (lastEditor?.isConnected) lastEditor.focus?.();
    }
    return images;
  }
  async function generateForEditor(editor) {
    if (busy) return;
    busy = true;
    lastEditor = editor;
    dock.hidden = true; // Keep the companion overlay out of the screenshots.
    launcher.hidden = true;
    $("question").value = extractQuestionText();
    $("answer").value = "";
    setStatus("Capturing page sections. Keep this Grader tab open...");
    try {
      const images = await captureWholePage();
      dock.hidden = false;
      setStatus("Captured " + images.length + " page section(s). Asking Gemini to solve the visible questions...");
      const prompt = [
        "You are an expert MATLAB tutor. Read every question and instruction from the attached screenshots of a MATLAB Grader assignment page. Solve all visible questions in order.",
        "Return exactly one complete MATLAB script suitable for pasting into the Grader Script editor, and nothing else. Preserve exact required variable names and output names stated in each question. Use clear section comments (%% Question 1, etc.). Put brief explanations in MATLAB comments. Include symbolic toolbox syntax only where explicitly required. Do not include Markdown fences or prose outside the script.",
        "If any question is unreadable or cut off, state which question needs a clearer screenshot instead of inventing missing values.",
        "\nPAGE TEXT EXTRACTED FROM THE GRADER DOM:\n" + $("question").value
      ].join("\n");
      const response = await send({ type: "MATLAB_GEMINI_REQUEST", payload: { prompt, imageDataUrls: images } });
      if (response.error) throw new Error(response.error);
      const result = (response.result || "").trim();
      const match = result.match(/```(?:matlab|octave)?\s*([\s\S]*?)```/i);
      const script = match ? match[1].trim() : result;
      $("answer").value = script;
      const existing = getEditorValue(editor).trim();
      if (!script) throw new Error("Gemini returned an empty script.");
      if (existing && !confirm("The Script editor already contains code. Replace it with the generated script?")) {
        setStatus("Generated script is ready in the panel; existing editor contents were not changed.");
      } else {
        const editorType = insertIntoEditor(script, editor);
        if (editorType) setStatus("Generated script inserted into the " + editorType + " editor. Review it before running or submitting.");
        else setStatus("Could not detect the Grader editor API. The generated script is ready here; use Copy script to paste it.");
      }
    } catch (error) {
      dock.hidden = false;
      setStatus(error.message || "Could not generate a script.", true);
    } finally {
      busy = false;
    }
  }
  launcher.addEventListener("click", () => {
    dock.hidden = !dock.hidden;
    launcher.hidden = !dock.hidden;
    if (!dock.hidden) $("question").value = extractQuestionText();
  });
  $("close").onclick = () => { dock.hidden = true; launcher.hidden = false; };
  $("refresh").onclick = () => { $("question").value = extractQuestionText(); setStatus("Question text refreshed."); };
  $("clear").onclick = () => { $("question").value = ""; $("answer").value = ""; setStatus("Panel cleared."); };
  $("copy").onclick = async () => {
    try { await navigator.clipboard.writeText($("answer").value); setStatus("Script copied."); }
    catch (e) { setStatus("Clipboard access failed.", true); }
  };
  $("generate").onclick = () => generateForEditor(lastEditor || document.activeElement);
  $("insert").onclick = () => {
    const script = $("answer").value.trim();
    if (!script) return setStatus("Generate a script first.", true);
    const existing = getEditorValue(lastEditor).trim();
    if (existing && !confirm("Replace the current MATLAB script?")) return;
    const type = insertIntoEditor(script, lastEditor);
    setStatus(type ? "Inserted into " + type + " editor." : "Editor not detected; use Copy script.", !type);
  };
  document.addEventListener("focusin", event => {
    const editor = findEditorFrom(event.target);
    if (editor && !busy) {
      lastEditor = editor;
      // focusin fires on entry to the editor, rather than on every cursor click.
      setTimeout(() => generateForEditor(editor), 250);
    }
  }, true);
})();