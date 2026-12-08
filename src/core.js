const SECRET_KEY_RE = /(KEY|TOKEN|SECRET|PASSWORD|PASS|PRIVATE|CREDENTIAL)/i;
const SECRET_VALUE_RE = /^(?:xai-|sk-|ghp_|gho_|AKIA|AIza)[A-Za-z0-9_\-]{10,}$/;

export function parseEnv(content) {
  const entries = new Map();
  const duplicates = [];
  const lines = content.split(/\r?\n/);

  for (let i = 0; i < lines.length; i += 1) {
    const raw = lines[i].trim();
    if (!raw || raw.startsWith("#")) continue;

    const eqIdx = raw.indexOf("=");
    if (eqIdx === -1) continue;

    const key = raw.slice(0, eqIdx).trim().replace(/^export\s+/, "");
    let value = raw.slice(eqIdx + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (entries.has(key)) {
      duplicates.push({ key, line: i + 1 });
    }
    entries.set(key, { value, line: i + 1 });
  }

  return { entries, duplicates };
}

export function validateEnv(envContent, exampleContent) {
  const env = parseEnv(envContent);
  const example = parseEnv(exampleContent);
  const issues = [];

  for (const dup of env.duplicates) {
    issues.push({
      severity: "medium",
      code: "duplicate_key",
      key: dup.key,
      line: dup.line,
      message: `Duplicate key '${dup.key}' on line ${dup.line}`,
    });
  }

  for (const [key] of example.entries) {
    if (!env.entries.has(key)) {
      issues.push({
        severity: "high",
        code: "missing_key",
        key,
        message: `Required key '${key}' from template is missing`,
      });
    } else if (env.entries.get(key).value === "") {
      issues.push({
        severity: "medium",
        code: "empty_value",
        key,
        line: env.entries.get(key).line,
        message: `Key '${key}' is present but empty`,
      });
    }
  }

  for (const [key, meta] of env.entries) {
    if (!example.entries.has(key)) {
      issues.push({
        severity: "low",
        code: "extra_key",
        key,
        line: meta.line,
        message: `Key '${key}' is not documented in template`,
      });
    }
    if (/_URL$/i.test(key) && meta.value && !/^https?:\/\/\S+$/i.test(meta.value)) {
      issues.push({
        severity: "medium",
        code: "invalid_url",
        key,
        line: meta.line,
        message: `Key '${key}' does not look like an http(s) URL`,
      });
    }
    if (/_PORT$/i.test(key) && meta.value) {
      const n = Number(meta.value);
      if (!Number.isInteger(n) || n < 1 || n > 65535) {
        issues.push({
          severity: "medium",
          code: "invalid_port",
          key,
          line: meta.line,
          message: `Key '${key}' must be an integer between 1 and 65535`,
        });
      }
    }
  }

  // Also check if template itself accidentally contains real secrets
  for (const [key, meta] of example.entries) {
    if (meta.value && SECRET_VALUE_RE.test(meta.value)) {
      issues.push({
        severity: "high",
        code: "secret_in_template",
        key,
        line: meta.line,
        message: `Template appears to contain a real secret for '${key}'`,
      });
    }
  }

  return issues;
}

export function generateExample(envContent) {
  const lines = envContent.split(/\r?\n/);
  const out = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      out.push(line);
      continue;
    }
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) {
      out.push(line);
      continue;
    }
    const key = line.slice(0, eqIdx).trim();
    const val = line.slice(eqIdx + 1).trim();
    if (SECRET_KEY_RE.test(key) || SECRET_VALUE_RE.test(val.replace(/^["']|["']$/g, ""))) {
      out.push(`${key}=YOUR_${key.replace(/^export\s+/, "").toUpperCase()}`);
    } else if (/_URL$/i.test(key)) {
      out.push(`${key}=https://example.com`);
    } else {
      out.push(`${key}=${val}`);
    }
  }
  return out.join("\n");
}
