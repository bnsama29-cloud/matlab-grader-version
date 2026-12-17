(() => {
  const hostId="matlab-grader-study-companion";
  if(document.getElementById(hostId))return;
  const host=document.createElement("div");host.id=hostId;const root=host.attachShadow({mode:"open"});
  const style=document.createElement("style");
  style.textContent=`
  :host{all:initial}*{box-sizing:border-box}
  .launcher{position:fixed;right:22px;bottom:16px;z-index:2147483647;border:0;border-radius:22px;padding:12px 22px;background:#075985;color:white;font:700 14px system-ui;box-shadow:0 3px 14px #0004;cursor:pointer}
  .dock{position:fixed;left:16px;right:16px;bottom:12px;z-index:2147483646;background:#fff;color:#0f172a;border:1px solid #cbd5e1;border-radius:13px;box-shadow:0 8px 36px #0004;padding:13px 16px;font:13px/1.4 system-ui;max-height:min(48vh,430px);overflow:auto}
  .dock[hidden]{display:none}.top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:8px}.top strong{font-size:16px}.muted{color:#64748b;font-size:11px}
  .grid{display:grid;grid-template-columns:minmax(220px,1fr) minmax(220px,1fr);gap:10px}
  textarea,select{width:100%;border:1px solid #cbd5e1;border-radius:7px;padding:8px;background:#fff;color:#0f172a;font:12px/1.4 system-ui}
  textarea{resize:vertical;min-height:78px;font-family:ui-monospace,Consolas,monospace}
  .answer{min-height:105px;max-height:190px;white-space:pre;overflow:auto}
  button{border:0;border-radius:7px;padding:8px 12px;background:#075985;color:#fff;font:600 12px system-ui;cursor:pointer}
  button.secondary{background:#e2e8f0;color:#0f172a}button:disabled{opacity:.5;cursor:wait}
  .actions{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-top:7px}.status{min-height:16px;color:#0369a1;font-size:11px;margin:7px 0 0}
  @media(max-width:700px){.dock{left:6px;right:6px;bottom:6px;max-height:65vh}.grid{grid-template-columns:1fr}.answer{max-height:130px}}
  `;
  const launcher=document.createElement("button");launcher.className="launcher";launcher.textContent="MATLAB Study Companion";
  const dock=document.createElement("section");dock.className="dock";dock.hidden=true;dock.setAttribute("aria-label","MATLAB Study Companion");
  dock.innerHTML=`<div class="top"><div><strong>MATLAB Study Companion</strong><div class="muted">Wide bottom panel · generate guidance and insert code into the Grader editor</div></div><button class="secondary" id="close">Minimize</button></div>
  <div class="grid"><div><div class="top"><b>Question</b><button class="secondary" id="refresh">Extract question</button></div><textarea id="question" style="min-height:115px" placeholder="Question text will be extracted here. You can edit it."></textarea><label class="muted" for="task">Guidance type</label><select id="task"><option value="code">Solve with MATLAB code and explanation</option><option value="explain">Explain the question step by step</option><option value="approach">Algorithm and MATLAB approach</option><option value="debug">Debug my MATLAB attempt</option><option value="tests">Test cases and edge cases</option></select><textarea id="attempt" placeholder="Optional: paste your current MATLAB attempt..." style="min-height:58px"></textarea><div class="actions"><button id="generate">Generate answer / guidance</button><button class="secondary" id="clear">Clear</button></div></div>
  <div><div class="top"><b>Answer / MATLAB code</b><span class="muted">Review before inserting</span></div><textarea id="answer" class="answer" placeholder="Generated answer appears here."></textarea><div class="actions"><button id="insert">Insert into MATLAB editor</button><button class="secondary" id="copy">Copy answer</button></div><p class="status" id="status" role="status" aria-live="polite">Ready. Add your Gemini key in extension Settings if you have not already.</p></div></div>`;
  root.append(style,launcher,dock);document.documentElement.append(host);
  const $=id=>root.getElementById(id);
  const send=m=>new Promise((resolve,reject)=>chrome.runtime.sendMessage(m,r=>{if(chrome.runtime.lastError)reject(Error(chrome.runtime.lastError.message));else resolve(r||{})}));
  const setStatus=(t,err=false)=>{$("status").textContent=t;$("status").style.color=err?"#b91c1c":"#0369a1"};
  function extractQuestion(){
    const selectors=["[data-testid*='question']","[class*='question-content']","[class*='question-text']","[class*='problem-statement']","[class*='problem-content']","article","main"];
    const excluded="script,style,noscript,textarea,input,select,button,pre,code,[contenteditable='true'],.monaco-editor,.CodeMirror,.ace_editor";
    let found=[];
    for(const sel of selectors){for(const el of document.querySelectorAll(sel)){if(el.closest(excluded))continue;const c=el.cloneNode(true);c.querySelectorAll(excluded).forEach(n=>n.remove());const t=(c.innerText||c.textContent||"").trim();if(t.length>55)found.push(t)}if(found.length)break}
    let q=found.sort((a,b)=>b.length-a.length)[0]||"";
    if(!q){const c=document.body.cloneNode(true);c.querySelectorAll(excluded+",nav,header,footer").forEach(n=>n.remove());q=(c.innerText||"").trim()}
    const math=[...document.querySelectorAll("math,.MathJax,mjx-container,[class*='math']")].map(e=>e.getAttribute("alttext")||e.getAttribute("aria-label")||e.textContent.trim()).filter(Boolean);
    if(math.length)q+="\n\nMath notation:\n"+[...new Set(math)].slice(0,25).join("\n");
    return q.slice(0,14000);
  }
  function setEditorValue(value){
    // Monaco editor (used by many browser-based code editors).
    try{const editors=window.monaco?.editor?.getEditors?.()||[];const active=editors.find(e=>e.hasTextFocus?.())||editors.find(e=>e.getDomNode?.()?.getBoundingClientRect().height>0);if(active){active.setValue(value);active.focus();return "Monaco editor";}}catch(e){}
    // Ace editor.
    try{const aceEl=[...document.querySelectorAll(".ace_editor")].find(e=>e.getBoundingClientRect().height>0);const ace=aceEl?.env?.editor||window.ace?.edit?.(aceEl);if(ace){ace.setValue(value,-1);ace.focus();return "Ace editor";}}catch(e){}
    // CodeMirror 5.
    try{const cmEl=[...document.querySelectorAll(".CodeMirror")].find(e=>e.getBoundingClientRect().height>0);if(cmEl?.CodeMirror){cmEl.CodeMirror.setValue(value);cmEl.CodeMirror.focus();return "CodeMirror editor";}}catch(e){}
    // Native textarea or contenteditable code editor fallback.
    const candidates=[...document.querySelectorAll("textarea,[contenteditable='true']")].filter(e=>!host.contains(e)&&e.getBoundingClientRect().height>35&&e.getBoundingClientRect().width>180&&!e.disabled&&!e.readOnly);
    const target=candidates.sort((a,b)=>b.getBoundingClientRect().width*b.getBoundingClientRect().height-a.getBoundingClientRect().width*a.getBoundingClientRect().height)[0];
    if(target){target.focus();if(target.isContentEditable){target.textContent=value;target.dispatchEvent(new InputEvent("input",{bubbles:true,inputType:"insertText",data:value}));}else{const setter=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value")?.set;if(setter)setter.call(target,value);else target.value=value;target.dispatchEvent(new Event("input",{bubbles:true}));target.dispatchEvent(new Event("change",{bubbles:true}));}return "text editor";}
    return null;
  }
  launcher.addEventListener("click",()=>{dock.hidden=!dock.hidden;launcher.hidden=!dock.hidden;if(!dock.hidden&&!$("question").value.trim()){$("question").value=extractQuestion();setStatus($("question").value?"Question extracted.":"Could not detect question automatically; paste it into the box.")}});
  $("close").onclick=()=>{dock.hidden=true;launcher.hidden=false};
  $("refresh").onclick=()=>{$("question").value=extractQuestion();setStatus($("question").value?"Question extracted.":"No question text detected; paste it manually.")};
  $("clear").onclick=()=>{$("attempt").value="";$("answer").value="";setStatus("Attempt and generated answer cleared.")};
  $("copy").onclick=async()=>{try{await navigator.clipboard.writeText($("answer").value);setStatus("Answer copied.")}catch(e){setStatus("Clipboard access failed.",true)}};
  $("insert").onclick=()=>{const code=$("answer").value.trim();if(!code){setStatus("Generate an answer first.",true);return}if(!confirm("Insert this generated text into the MATLAB Grader editor? It will replace the editor's current contents."))return;const editor=setEditorValue(code);if(editor)setStatus("Inserted into "+editor+". Review it before saving or submitting.");else setStatus("Could not identify the MATLAB editor. Use Copy answer and paste manually.",true)};
  $("generate").onclick=async()=>{const question=$("question").value.trim(),attempt=$("attempt").value.trim();if(!question){setStatus("Extract or paste the question first.",true);return}const tasks={code:"Solve the question and provide MATLAB code, then explain it line by line. Include assumptions and any required variable names or output names from the prompt.",explain:"Explain the question, inputs, outputs, constraints and steps without skipping mathematical reasoning.",approach:"Give an algorithm and a MATLAB implementation approach, including relevant functions and dimensions.",debug:"Review the learner's attempt, identify bugs and provide corrected MATLAB code with explanation.",tests:"Suggest MATLAB test cases including normal and boundary cases and expected results."};$("generate").disabled=true;$("generate").textContent="Generating...";setStatus("Sending question to Gemini...");
    try{const prompt="You are an expert MATLAB tutor. "+tasks[$("task").value]+" If code is required, place the complete MATLAB code in a single fenced matlab code block at the beginning, with no prose inside that block. Follow exact variable/output names in the prompt. Then explain the solution. Do not claim hidden-test certainty.\nQUESTION:\n"+question+(attempt?"\nLEARNER ATTEMPT:\n"+attempt:"");const r=await send({type:"MATLAB_GEMINI_REQUEST",payload:{prompt}});if(r.error)throw Error(r.error);$("answer").value=r.result||"";setStatus("Answer generated. Review it, then use Insert into MATLAB editor if appropriate.")}catch(e){setStatus(e.message||"Generation failed.",true)}finally{$("generate").disabled=false;$("generate").textContent="Generate answer / guidance"}
  };
  chrome.runtime.onMessage.addListener((m,s,reply)=>{if(m?.type==="MATLAB_EXTRACT_QUESTION"){reply({question:extractQuestion(),title:document.title,url:location.href});return true}});
})();