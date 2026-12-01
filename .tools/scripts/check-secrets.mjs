/*
 * Scans the tracked files for accidentally committed credentials.
 *
 *   npm run check:secrets
 *
 * The repository is public, so a key pasted into a tracked file would be
 * world-readable the moment it is pushed. Only tracked files are checked:
 * anything gitignored, .env above all, is never published. A match prints the
 * file, the line and the first characters only, so the scan itself never
 * copies a whole key into a CI log.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const patterns = [
  { name: 'OpenAI API key', regex: /\bsk-[A-Za-z0-9]{20,}\b/ },
  { name: 'Anthropic API key', regex: /\bsk-ant-[A-Za-z0-9-]{20,}\b/ },
  { name: 'Groq API key', regex: /\bgsk_[A-Za-z0-9]{20,}\b/ },
  { name: 'GitHub token', regex: /\bgh[pousr]_[A-Za-z0-9]{30,}\b/ },
  { name: 'AWS access key', regex: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'Google API key', regex: /\bAIza[0-9A-Za-z_-]{35}\b/ },
  { name: 'Cloudflare API token', regex: /\bCF_API_TOKEN\s*=\s*[A-Za-z0-9_-]{30,}/ },
  { name: 'Slack token', regex: /\bxox[abprs]-[A-Za-z0-9-]{20,}\b/ },
  { name: 'Private key block', regex: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
];

const skipExtensions = /\.(png|jpe?g|gif|webp|avif|ico|woff2?|ttf|eot|pdf|zip|gz|mp4|webm|lock)$/i;
const selfPath = '.tools/scripts/check-secrets.mjs';

const files = execFileSync('git', ['ls-files'], { encoding: 'utf8' })
  .split('\n')
  .filter(Boolean)
  .filter((file) => !skipExtensions.test(file) && file !== selfPath);

function scan(file) {
  let contents;
  try {
    contents = readFileSync(file, 'utf8');
  } catch {
    return [];
  }
  return patterns.flatMap((pattern) => {
    const match = pattern.regex.exec(contents);
    if (!match) return [];
    const line = contents.slice(0, match.index).split('\n').length;
    return [{ file, line, name: pattern.name, sample: match[0].slice(0, 8) }];
  });
}

const findings = files.flatMap(scan);

if (findings.length === 0) {
  console.log(`No credentials found in ${files.length} tracked files.`);
  process.exit(0);
}

console.error('Possible credentials found in tracked files:\n');
for (const finding of findings) {
  console.error(`  ${finding.file}:${finding.line}  ${finding.name} (${finding.sample}…)`);
}
console.error('\nMove the value into a GitHub Actions secret or .env (gitignored) and rotate it.');
process.exit(1);
