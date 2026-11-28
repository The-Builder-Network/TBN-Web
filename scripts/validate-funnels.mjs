// Validates the post-job question trees in src/data/post-job against the taxonomy.
// Usage: node scripts/validate-funnels.mjs [serviceSlug ...]
//   With slugs, only those trees are checked (and the one-tree-per-service coverage check is skipped).
// Exits 1 on any error.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TREES = path.join(ROOT, "src/data/post-job");
const { services, trades } = JSON.parse(fs.readFileSync(path.join(ROOT, "src/data/taxonomy/taxonomy.json"), "utf8"));

const NODE_TYPES = new Set([
  "SelectQuestion", "CheckboxQuestion", "IntegerQuestion",
  "TextareaQuestion", "TitleQuestion", "AttachmentQuestion", "PostalCodeQuestion",
]);
const OPTION_TYPES = new Set(["StandardChoiceOption", "TextChoiceOption"]);
const TAIL = ["TextareaQuestion", "TitleQuestion", "AttachmentQuestion", "PostalCodeQuestion"];
const GENERIC = [
  { label: "Who is the work for?", required: true, options: ["Home", "Rental property I own or manage", "Business or commercial premises", "Development or construction site"] },
  { label: "When do you need this done?", required: true, options: ["Emergency – as soon as possible", "Within 2 weeks", "Within 1–3 months", "Flexible – I'm planning ahead"] },
  { label: "What's your budget? (optional)", required: false, options: ["Under £500", "£500 – £2,000", "£2,000 – £10,000", "£10,000 – £50,000", "Over £50,000", "Not sure yet"] },
];
const BUDGET_LABEL = GENERIC[2].label;
const PRICE = /[£$€]|\b\d+(\.\d+)?\s?(k|p|pence|pounds?)\b/i;
const MAX_PATHS = 200000;

const errors = [];
const stats = { trees: 0, nodes: 0, trades: 0, paths: 0 };
const err = (file, msg) => errors.push(`${file}: ${msg}`);

const children = (n) => [...new Set([...(n.options ?? []).map((o) => o.next), n.next].filter(Boolean))];

function checkTree(slug) {
  const file = `${slug}.json`;
  let tree;
  try {
    tree = JSON.parse(fs.readFileSync(path.join(TREES, file), "utf8"));
  } catch (e) {
    return err(file, `missing or invalid JSON (${e.message})`);
  }
  const qt = tree.questionTree;
  if (!qt?.id || !qt.name || !qt.schema || !qt.jobFunnel) return err(file, "questionTree needs id, name, schema and jobFunnel");
  stats.trees++;

  // Every node once by id; the nested format repeats shared nodes, so a repeated id must be the identical node.
  const byId = new Map();
  const walk = (n) => {
    const key = JSON.stringify(n);
    if (byId.has(n.id)) {
      if (byId.get(n.id).key !== key) err(file, `id "${n.id}" is used by two different nodes`);
      return;
    }
    byId.set(n.id, { node: n, key });
    if (!NODE_TYPES.has(n.type)) err(file, `node ${n.id}: unsupported type ${n.type}`);
    if (!n.formLabel?.trim()) err(file, `node ${n.id}: empty formLabel`);
    const isChoice = n.type === "SelectQuestion" || n.type === "CheckboxQuestion";
    if (isChoice && (n.options?.length ?? 0) < 2) err(file, `node ${n.id}: needs at least 2 options`);
    if (!isChoice && n.options) err(file, `node ${n.id}: ${n.type} cannot have options`);
    const optIds = new Set();
    for (const o of n.options ?? []) {
      if (!o.id || optIds.has(o.id)) err(file, `node ${n.id}: missing or duplicate option id "${o.id}"`);
      optIds.add(o.id);
      if (!OPTION_TYPES.has(o.type)) err(file, `option ${o.id}: unsupported type ${o.type}`);
      if (!o.formLabel?.trim()) err(file, `option ${o.id}: empty label`);
      if (o.next && n.type !== "SelectQuestion") err(file, `option ${o.id}: only select options can branch`);
    }
    if (isChoice && !n.next && !(n.options ?? []).every((o) => o.next)) err(file, `node ${n.id}: some options lead nowhere`);
    if (n.formLabel !== BUDGET_LABEL) {
      const texts = [n.formLabel, n.helpText, n.placeholder, ...(n.options ?? []).flatMap((o) => [o.formLabel, o.helpText])];
      for (const t of texts) if (t && PRICE.test(t)) err(file, `node ${n.id}: price outside the budget question: "${t}"`);
    }
    for (const c of children(n)) walk(c);
  };
  walk(qt.schema);
  stats.nodes += byId.size;

  // Trade entries: exactly this service's trades, each pointing at a node in the tree.
  const own = trades.filter((t) => t.serviceSlug === slug).map((t) => t.slug);
  const entry = tree.tradeEntry ?? {};
  for (const t of own) {
    if (!entry[t]) err(file, `trade ${t} has no tradeEntry`);
    else if (!byId.has(entry[t])) err(file, `tradeEntry ${t} -> "${entry[t]}" is not a node in the tree`);
    else stats.trades++;
  }
  for (const t of Object.keys(entry)) if (!own.includes(t)) err(file, `tradeEntry has unknown trade ${t}`);

  // Every node reachable from the root or a trade entry.
  const reached = new Set();
  const reach = (n) => { if (reached.has(n.id)) return; reached.add(n.id); children(n).forEach(reach); };
  reach(qt.schema);
  for (const id of Object.values(entry)) if (byId.has(id)) reach(byId.get(id).node);
  for (const id of byId.keys()) if (!reached.has(id)) err(file, `node ${id} is unreachable`);

  // Every path from every entry (and the root): ids unique along the path, ending in the generic block then the tail.
  const starts = new Set([qt.schema.id, ...Object.values(entry).filter((id) => byId.has(id))]);
  const bad = new Set();
  let paths = 0;
  const checkPath = (p) => {
    paths++;
    const n = p.length;
    const want = [...GENERIC.map(() => "SelectQuestion"), ...TAIL];
    const tail = p.slice(-want.length);
    let problem = tail.length < want.length || tail.some((x, i) => x.type !== want[i]) ? "does not end with the generic block and tail" : null;
    if (!problem) {
      GENERIC.forEach((g, i) => {
        const node = tail[i];
        if (node.formLabel !== g.label || (node.required !== false) !== g.required
          || JSON.stringify(node.options.map((o) => o.formLabel)) !== JSON.stringify(g.options)) problem ??= `generic question "${g.label}" is wrong`;
      });
    }
    for (const t of [...TAIL, "SelectQuestion"]) {
      const count = p.filter((x) => x.type === t && (t !== "SelectQuestion" || GENERIC.some((g) => g.label === x.formLabel))).length;
      if (!problem && count !== (t === "SelectQuestion" ? 3 : 1)) problem = `${t === "SelectQuestion" ? "generic questions" : t} appear ${count} times`;
    }
    if (!problem && n - want.length < 1) problem = "has no service-specific question";
    if (problem && !bad.has(problem)) {
      bad.add(problem);
      err(file, `path ${p.map((x) => x.id).join(" > ")} ${problem}`);
    }
  };
  for (const s of starts) {
    const stack = [[byId.get(s).node, [], new Set()]];
    while (stack.length && paths < MAX_PATHS) {
      const [node, p, ids] = stack.pop();
      if (ids.has(node.id)) { err(file, `id ${node.id} repeats along a path (cycle)`); continue; }
      const p2 = [...p, node];
      const ids2 = new Set(ids).add(node.id);
      // A select without option-level next falls through to node.next; a skipped optional select also does.
      const nexts = new Set();
      if (node.type === "SelectQuestion") for (const o of node.options) nexts.add(o.next ?? node.next);
      if (node.type !== "SelectQuestion" || node.required === false) nexts.add(node.next);
      const real = [...nexts].filter(Boolean);
      if (real.length < nexts.size || !real.length) checkPath(p2);
      for (const c of real) stack.push([c, p2, ids2]);
    }
  }
  if (paths >= MAX_PATHS) err(file, `more than ${MAX_PATHS} paths; simplify the tree`);
  stats.paths += paths;
}

const only = process.argv.slice(2);
const slugs = only.length ? only : services.map((s) => s.slug);
for (const s of only) if (!services.some((x) => x.slug === s)) err(`${s}.json`, "not a service in taxonomy.json");
if (!only.length) {
  const files = fs.readdirSync(TREES).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5));
  for (const f of files) if (!services.some((s) => s.slug === f)) err(`${f}.json`, "no such service in taxonomy.json");
}
for (const s of slugs) checkTree(s);

console.log(`Checked ${stats.trees} trees, ${stats.nodes} nodes, ${stats.trades} trade entries, ${stats.paths} paths.`);
if (errors.length) {
  console.error(`${errors.length} error(s):\n` + errors.map((e) => `  - ${e}`).join("\n"));
  process.exit(1);
}
console.log("All funnels valid.");
