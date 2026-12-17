function reviewMatlabCode(source) {
  const code = source.trim();

  if (!code) {
    return [
      {
        title: "Start with your own attempt",
        detail: "Paste the MATLAB code you have written, then review it against the problem requirements."
      }
    ];
  }

  const prompts = [];
  const codeLines = code
    .split(/\r?\n/)
    .map((line) => line.replace(/%.*$/, "").trim())
    .filter(Boolean);

  if (/\b(?:TODO|FIXME|TBD|YOUR\s+CODE\s+HERE)\b/i.test(code)) {
    prompts.push({
      title: "An unfinished marker is present",
      detail: "Look for TODO, FIXME, TBD, or placeholder text and decide what logic belongs there."
    });
  }

  if (codeLines.some((line) => /(?:^|[^.])(?:\*|\/|\^)(?:[^=]|$)/.test(line))) {
    prompts.push({
      title: "Check array-operation intent",
      detail: "For each *, /, or ^, ask whether you intend matrix algebra or an element-by-element operation. MATLAB uses .* , ./ , and .^ for element-wise operations."
    });
  }

  prompts.push({
    title: "Trace inputs through to the required outputs",
    detail: "Compare variable names, output shapes, and return values with the problem statement. Grader tests often check these exactly."
  });
  prompts.push({
    title: "Try a boundary case",
    detail: "Reason through a small input and an edge case (such as an empty, scalar, or single-element input, when relevant). Check dimensions and indexing."
  });

  return prompts;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = reviewMatlabCode;
}
