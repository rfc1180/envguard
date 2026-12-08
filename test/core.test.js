import test from "node:test";
import assert from "node:assert/strict";
import { generateExample, validateEnv } from "../src/core.js";

test("validateEnv catches missing, invalid url/port, and secret in template", () => {
  const example = [
    "APP_PORT=3000",
    "API_URL=https://api.example.com",
    "XAI_API_KEY=xai-1234567890abcdef",
    "REQUIRED_FLAG=true",
  ].join("\n");

  const env = [
    "APP_PORT=99999",
    "API_URL=not-a-url",
    "XAI_API_KEY=xai-realkeyvalue12345",
    "EXTRA_VAR=1",
  ].join("\n");

  const issues = validateEnv(env, example);
  const codes = new Set(issues.map((i) => i.code));
  assert.ok(codes.has("missing_key"));
  assert.ok(codes.has("invalid_port"));
  assert.ok(codes.has("invalid_url"));
  assert.ok(codes.has("extra_key"));
  assert.ok(codes.has("secret_in_template"));
});

test("generateExample masks secrets and preserves comments", () => {
  const env = [
    "# API settings",
    "XAI_API_KEY=xai-supersecretvalue123",
    "API_URL=https://internal.local:8080",
    "APP_PORT=3000",
  ].join("\n");

  const out = generateExample(env);
  assert.match(out, /^# API settings/m);
  assert.match(out, /XAI_API_KEY=YOUR_XAI_API_KEY/);
  assert.match(out, /API_URL=https:\/\/example\.com/);
  assert.match(out, /APP_PORT=3000/);
});
