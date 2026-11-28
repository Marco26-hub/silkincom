const fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict"),
  ts = require("typescript");
const root = path.resolve(__dirname, "../..");
const modules = new Map();
function load(spec) {
  if (modules.has(spec)) return modules.get(spec);
  const file = path.join(root, "src", spec.slice(2) + ".ts");
  const js = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  const mod = { exports: {} };
  new Function("require", "module", "exports", js)(
    (name) => (name.startsWith("@/") ? load(name) : require(name)),
    mod,
    mod.exports,
  );
  modules.set(spec, mod.exports);
  return mod.exports;
}
const { plan, retailCents } = require("./import-boat-rates.cjs");
const { EXPERIENCES } = load("@/data/experience-content");
const { tripPayloadSchema } = load("@/lib/experience-trips");
const { servicePricingBreakdown, requestedServiceRates } = load(
  "@/lib/experience-admin",
);
assert.equal(retailCents(50000).priceCents, 59000);
assert.equal(retailCents(49500).priceCents, 58500);
let count = 0;
for (const s of plan)
  for (const row of s.rows) {
    assert.equal(row.commercialMarkupCents, Math.round(row.cost_cents * 0.1));
    assert.equal(row.feeCents, Math.round(row.cost_cents * 0.08));
    assert.ok(row.roundingCents >= 0 && row.roundingCents < 500);
    assert.equal(
      row.priceCents,
      row.cost_cents +
        row.commercialMarkupCents +
        row.feeCents +
        row.roundingCents,
    );
    count++;
  }
const variants = EXPERIENCES.filter((item) => item.parentTour);
assert.equal(variants.length, 23);
for (const item of variants) {
  assert.ok(!("priceCents" in item) && !("cost_cents" in item));
  assert.ok(
    tripPayloadSchema.safeParse({
      version: 1,
      ids: ["activity:" + item.id],
      lake: "Lago di Como",
    }).success,
  );
  const matched = plan
    .flatMap((s) => s.rows)
    .filter((row) => row.title === item.rateTitle);
  assert.equal(matched.length, 1, item.id);
}
const selected = variants.find((x) => x.id === "ready-villas-finisterre");
const row = {
  id: "test-rate",
  experience_id: "custom",
  title: selected.rateTitle,
  active: true,
  cost_cents: 49500,
  price_cents: 58500,
  notes:
    "[SILKINCOM_PRICING]" +
    JSON.stringify({
      cost_cents: 49500,
      reference_cents: 55000,
      commercial_markup_cents: 4950,
      fee_cents: 3960,
      rounding_cents: 90,
      price_cents: 58500,
    }),
};
assert.equal(
  requestedServiceRates("activity:" + selected.id, 6, [row]).length,
  1,
);
assert.equal(
  requestedServiceRates("activity:" + selected.id, 7, [row]).length,
  0,
);
assert.equal(
  requestedServiceRates("activity:" + selected.id, 6, [
    { ...row, active: false },
  ]).length,
  0,
);
assert.equal(servicePricingBreakdown(row).fee_cents, 3960);
assert.equal(servicePricingBreakdown({ ...row, price_cents: 59000 }), null);
console.log(
  `${count} tariffs, 23 boat preferences, trip validation, private price breakdown and passenger safety checks passed.`,
);
