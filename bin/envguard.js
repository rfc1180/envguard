#!/usr/bin/env node
import fs from "node:fs";
import process from "node:process";
import { generateExample, validateEnv } from "../src/core.js";

function usage() {
  console.log(`envguard v0.1.0 — zero-dependency .env validator & template generator

Usage:
  envguard check [--env .env] [--example .env.example] [--json] [--strict]
  envguard gen   [--env .env] [--out .env.example]
`);
}

function getFlag(args, name, fallback) {
  const idx = args.indexOf(name);
  if (idx !== -1 && idx + 1 < args.length) return args[idx + 1];
  return fallback;
}

const args = process.argv.slice(2);
const cmd = args[0];

if (!cmd || cmd === "-h" || cmd === "--help") {
  usage();
  process.exit(0);
}

if (cmd === "gen") {
  const envPath = getFlag(args, "--env", ".env");
  const outPath = getFlag(args, "--out", "");
  const content = fs.readFileSync(envPath, "utf8");
  const template = generateExample(content);
  if (outPath) {
    fs.writeFileSync(outPath, template, "utf8");
    console.log(`Wrote sanitized template to ${outPath}`);
  } else {
    process.stdout.write(template + (template.endsWith("\n") ? "" : "\n"));
  }
  process.exit(0);
}

if (cmd === "check") {
  const envPath = getFlag(args, "--env", ".env");
  const examplePath = getFlag(args, "--example", ".env.example");
  const asJson = args.includes("--json");
  const strict = args.includes("--strict");

  const envContent = fs.readFileSync(envPath, "utf8");
  const exampleContent = fs.readFileSync(examplePath, "utf8");
  const issues = validateEnv(envContent, exampleContent);

  if (asJson) {
    console.log(JSON.stringify({ ok: issues.length === 0, issues }, null, 2));
  } else if (issues.length === 0) {
    console.log("envguard: OK — all environment variables match template.");
  } else {
    for (const issue of issues) {
      console.log(`[${issue.severity.toUpperCase()}] ${issue.code}: ${issue.message}`);
    }
  }

  const failing = issues.some((i) =>
    strict ? true : i.severity === "high" || i.severity === "medium"
  );
  process.exit(failing ? 1 : 0);
}

console.error(`Unknown command: ${cmd}`);
usage();
process.exit(2);
