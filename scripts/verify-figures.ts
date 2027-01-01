/** Folds every figure and checks the paper never tears, stretches or passes through itself. */
import { audit } from '../src/engine/fold';
import { figures } from '../src/figures';
import { Studio } from '../src/engine/studio';

let failed = 0;
for (const f of figures) {
  const s = new Studio();
  const problems: string[] = [];
  try { f.build(s); } catch (e) { problems.push(`step ${s.steps.length + 1}: ${(e as Error).message}`); }
  s.steps.forEach((st, i) => {
    const seen = [...new Set(audit(st.after))];
    if (seen.length) problems.push(`step ${i + 1}: ${seen.slice(0, 3).join('; ')}${seen.length > 3 ? ` (+${seen.length - 3})` : ''}`);
  });
  if (!s.steps.length) problems.push('no steps');
  failed += problems.length ? 1 : 0;
  console.log(`${problems.length ? '✗' : '✓'} ${f.name.padEnd(26)} ${String(s.steps.length).padStart(2)} steps${problems.map((p) => `\n    ${p}`).join('')}`);
}
console.log(failed ? `\n${failed} figure(s) need attention` : `\nAll ${figures.length} figures fold cleanly.`);
process.exit(failed ? 1 : 0);
