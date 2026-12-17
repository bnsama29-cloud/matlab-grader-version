const test = require("node:test");
const assert = require("node:assert/strict");
const reviewMatlabCode = require("../review.js");

test("asks for the learner's own attempt when input is blank", () => {
  const prompts = reviewMatlabCode(" \n ");
  assert.equal(prompts.length, 1);
  assert.match(prompts[0].detail, /code you have written/i);
});

test("flags unfinished markers and gives general reasoning checks", () => {
  const prompts = reviewMatlabCode("result = TODO;");
  assert.ok(prompts.some((prompt) => /unfinished marker/i.test(prompt.title)));
  assert.ok(prompts.some((prompt) => /boundary case/i.test(prompt.title)));
});

test("explains MATLAB element-wise operators when arithmetic is present", () => {
  const prompts = reviewMatlabCode("result = A * B;");
  const arithmeticPrompt = prompts.find((prompt) => /array-operation/i.test(prompt.title));
  assert.ok(arithmeticPrompt);
  assert.match(arithmeticPrompt.detail, /\. \*|\.\/|\.\^/);
});

test("does not mistake operators inside MATLAB comments for code", () => {
  const prompts = reviewMatlabCode("% Multiply A * B\nresult = 1;");
  assert.ok(!prompts.some((prompt) => /array-operation/i.test(prompt.title)));
});
