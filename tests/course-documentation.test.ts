import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { expect, it } from "vitest";

const read = (file: string) => readFileSync(file, "utf8");
const rows = (doc: string, prefix: string) =>
  doc.split(/\r?\n/).filter((row) => row.startsWith(`| ${prefix}`))
    .map((row) => row.slice(1, -1).split("|").map((cell) => cell.trim()));

it("keeps functional requirements, acceptance criteria and local evidence traceable", () => {
  const requirements = new Set(rows(read("SPEC.md"), "FR-")
    .map(([id]) => id).filter((id) => /^FR-\d{2}$/.test(id)));
  const acceptance = read("ACCEPTANCE.md");
  const criteria = rows(acceptance, "AC-");
  const covered = new Set<string>();
  const criterionIds = new Set<string>();
  for (const [id, scope, given, when, then, evidence, manual] of criteria) {
    expect(criterionIds.has(id), id).toBe(false);
    criterionIds.add(id);
    expect(given && when && then, id).toBeTruthy();
    const frs = scope.match(/FR-\d{2}/g) ?? [];
    expect(frs.length, id).toBeGreaterThan(0);
    for (const fr of frs) {
      expect(requirements.has(fr), id).toBe(true);
      covered.add(fr);
    }
    const tests = evidence.match(/[\w-]+\.test\.ts/g) ?? [];
    expect(tests.length > 0 || manual !== "—", id).toBe(true);
    for (const file of tests) expect(existsSync(`tests/${file}`), id).toBe(true);
    if (manual !== "—") expect(acceptance, id).toContain(`**${manual}:**`);
  }
  expect(covered).toEqual(requirements);
});

it("orders new-build dependencies and maps each acceptance criterion to a step", () => {
  const plan = read("REBUILD_PLAN.md");
  const criteria = new Set(rows(read("ACCEPTANCE.md"), "AC-").map(([id]) => id));
  const covered = new Set<string>();
  const seen = new Set<string>();
  for (const [id, dependencies, output, gate] of rows(plan, "B")) {
    expect(seen.has(id), id).toBe(false);
    expect(output && gate, id).toBeTruthy();
    const deps = dependencies.match(/B\d{2}/g) ?? [];
    if (deps.length === 2 && dependencies.includes("–")) {
      for (let n = Number(deps[0].slice(1)); n <= Number(deps[1].slice(1)); n++) {
        expect(seen.has(`B${String(n).padStart(2, "0")}`), id).toBe(true);
      }
    } else {
      for (const dep of deps) expect(seen.has(dep), id).toBe(true);
    }
    seen.add(id);
    for (const match of gate.matchAll(/AC-(\d{2}(?:\/\d{2})*)/g)) {
      for (const n of match[1].split("/")) {
        const criterion = `AC-${n}`;
        expect(criteria.has(criterion), id).toBe(true);
        covered.add(criterion);
      }
    }
  }
  expect(seen.has("B01") && seen.has("B21")).toBe(true);
  expect(covered).toEqual(criteria);
});

it("keeps links between submission documents resolvable", () => {
  const files = ["README.md", "SPEC.md", "DESIGN.md", "BACKLOG.md", "ACCEPTANCE.md",
    "AGENTS.md", "IMPLEMENTATION_PLAN.md", "REBUILD_PLAN.md"];
  for (const file of files) {
    for (const match of read(file).matchAll(/\]\(([^\s)]+)\)/g)) {
      const target = match[1].split("#")[0];
      if (!target || /^[a-z]+:/i.test(target)) continue;
      expect(existsSync(resolve(dirname(file), target)), `${file} → ${target}`).toBe(true);
    }
  }
});
