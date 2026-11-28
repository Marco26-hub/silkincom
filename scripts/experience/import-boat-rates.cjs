// Explicitly authorized supplier rate import. Dry run by default; --apply writes.
const fs = require("node:fs");
const assert = require("node:assert/strict");
require("@next/env").loadEnvConfig(process.cwd());
function retailCents(costCents, referenceCents = costCents) {
  const commercialMarkupCents = Math.round((costCents * 10) / 100);
  const feeCents = Math.round((costCents * 8) / 100);
  const subtotalCents = costCents + commercialMarkupCents + feeCents;
  const priceCents = Math.ceil(subtotalCents / 500) * 500;
  return {
    referenceCents,
    commercialMarkupCents,
    feeCents,
    priceCents,
    roundingCents: priceCents - subtotalCents,
  };
}
assert.equal(retailCents(49500, 55000).priceCents, 58500);
assert.equal(retailCents(50000).priceCents, 59000);
assert.equal(retailCents(67500).priceCents, 80000);
assert.equal(retailCents(49500).commercialMarkupCents, 4950);
assert.equal(retailCents(49500).feeCents, 3960);
const suppliers = [
  {
    name: "Bellano Water Taxi",
    email: "info@bellanowatertaxi.it",
    phone: "+39 349 232 6431",
    website: "https://bellanowatertaxi.it",
    base: "Bellano",
    notes:
      "Accordo e uso foto autorizzati dal titolare SILKinCOM il 26/11/2026. Fonte: brochure e listino 2027. Importi ricevuti già costo a noi, senza ulteriore sconto. Base/pontili vicini senza supplemento. Sud Lezzeno o Lierna EUR 100; nord Dervio EUR 60. Notte 19-08 +30%. Cancellazione entro 48h 50%, dopo uscita barca 100%; meteo secondo listino. Gasolio valido fino EUR 2,20/l. Andrea +39 349 232 6431; Alessio +39 349 846 5020.",
    boats: [
      [
        "Victory / Agata · 1–7 ospiti",
        [260, 500, 720, 920, 1100, 1260, 1400, 1520],
      ],
      [
        "Victory / Agata · 8–10 ospiti",
        [310, 560, 785, 990, 1180, 1350, 1490, 1610],
      ],
      [
        "Little Angel · fino a 6 ospiti",
        [310, 600, 870, 1120, 1350, 1560, 1750, 1920],
      ],
    ],
    extras: [
      ["Imbarco lontano · sud Lezzeno / Lierna", 100, "servizio"],
      ["Imbarco a nord di Dervio", 60, "servizio"],
      ["Aperitivo a bordo", 20, "persona"],
    ],
  },
  {
    name: "B&S Boat Service",
    email: "info@bs-comolakeboat.it",
    phone: "+39 333 605 4880",
    website: "https://bs-comolakeboat.it",
    base: "Argegno",
    notes:
      "Accordo e foto sito autorizzati dal titolare SILKinCOM il 26/11/2026. Fonte: Listino prezzi NETTI. Costo a noi fuori parentesi; parentesi rivendita consigliata. Inclusi capitano, carburante, assicurazione, acqua e una bottiglia di prosecco. Base Argegno; pontili vicini inclusi, zone lontane concordate EUR 100. Cancellazione gratuita fino 24h, poi 100%; meteo avverso senza penale. Per Magic Dinner confermare pasti/ristorante.",
    boats: [
      [
        "Finisterre · fino a 6 ospiti",
        [null, 495, 675, 855, 1050, 1250, 1400, 1600],
      ],
      [
        "Tornado · fino a 6 ospiti",
        [null, 585, 765, 950, 1150, 1320, 1500, 1700],
      ],
      [
        "First One · fino a 6 ospiti",
        [null, 625, 875, 1100, 1300, 1500, 1700, 1900],
      ],
    ],
    extras: [
      ["Sunset Drinks · Finisterre · 1–5 ospiti", 400, "barca"],
      ["Sunset Drinks · Tornado · 1–5 ospiti", 450, "barca"],
      ["Sunset Drinks · First One · 1–5 ospiti", 500, "barca"],
      ["Magic Dinner Tour · Finisterre", 850, "barca"],
      ["Magic Dinner Tour · Tornado", 900, "barca"],
      ["Magic Dinner Tour · First One", 1000, "barca"],
      ["Imbarco lontano · zona concordata", 100, "servizio"],
      ["Ospite aggiuntivo · tour standard oltre 6", 25, "persona"],
      [
        "Ospite aggiuntivo · Sunset Finisterre / Tornado oltre 5",
        25,
        "persona",
      ],
      ["Ospite aggiuntivo · Sunset First One oltre 5", 35, "persona"],
    ],
  },
];
const resaleRates = {
  "Finisterre · fino a 6 ospiti": [null, 550, 750, 950, 1150, 1350, 1550, 1750],
  "Tornado · fino a 6 ospiti": [null, 650, 850, 1050, 1250, 1450, 1650, 1850],
  "First One · fino a 6 ospiti": [null, 700, 950, 1200, 1425, 1650, 1875, 2100],
};
const resaleSpecials = {
  "Sunset Drinks · Finisterre · 1–5 ospiti": 450,
  "Sunset Drinks · Tornado · 1–5 ospiti": 500,
  "Sunset Drinks · First One · 1–5 ospiti": 600,
  "Magic Dinner Tour · Finisterre": 950,
  "Magic Dinner Tour · Tornado": 1000,
  "Magic Dinner Tour · First One": 1100,
};
const plan = suppliers.map((s) => ({
  ...s,
  rows: [
    ...s.boats.flatMap(([boat, prices]) =>
      prices.flatMap((euros, index) =>
        euros === null
          ? []
          : [
              {
                title: `${boat} · ${index + 1} ${index ? "ore" : "ora"}`,
                euros,
                resaleEuros: resaleRates[boat]?.[index] ?? euros,
                unit: "barca",
              },
            ],
      ),
    ),
    ...s.extras.map(([title, euros, unit]) => ({
      title,
      euros,
      resaleEuros: resaleSpecials[title] ?? euros,
      unit,
    })),
  ].map((row) => ({
    ...row,
    cost_cents: row.euros * 100,
    ...retailCents(row.euros * 100, row.resaleEuros * 100),
  })),
}));
for (const s of plan)
  for (const row of s.rows) {
    assert.ok(
      row.priceCents >= row.cost_cents &&
        row.roundingCents >= 0 &&
        row.roundingCents < 500,
    );
    assert.ok(row.priceCents <= row.cost_cents * 1.18 + 500);
  }
async function main() {
  if (!process.argv.includes("--apply")) {
    console.log(
      JSON.stringify(
        {
          mode: "dry-run",
          unit: "All persisted monetary amounts are integer cents",
          checks:
            "FINAL RULE: cost + 10% commercial + 8% management, both on cost, then EUR 5 ceiling. 495 EUR -> 585 EUR; 500 EUR -> 590 EUR; 675 EUR -> 800 EUR",
          suppliers: plan.map((s) => ({
            name: s.name,
            tariffs: s.rows.length,
            first: s.rows[0],
          })),
        },
        null,
        2,
      ),
    );
    return;
  }
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  assert.ok(key, "Missing service role");
  async function api(path, method = "GET", body) {
    const r = await fetch(
      process.env.NEXT_PUBLIC_SUPABASE_URL + "/rest/v1/" + path,
      {
        method,
        headers: {
          apikey: key,
          Authorization: "Bearer " + key,
          "Content-Type": "application/json",
          Prefer: "return=representation",
        },
        body: body ? JSON.stringify(body) : undefined,
      },
    );
    if (!r.ok)
      throw Error(
        `${method} ${path.split("?")[0]}: HTTP ${r.status} ${await r.text()}`,
      );
    return r.status === 204 ? [] : r.json();
  }
  const before = {
    suppliers: await api("experience_suppliers?select=*"),
    services: await api("experience_services?select=*"),
  };
  const dir = "output/experience/admin-import";
  fs.mkdirSync(dir, { recursive: true });
  const backup = dir + "/before-" + Date.now() + ".json";
  fs.writeFileSync(backup, JSON.stringify(before, null, 2));
  const saved = [];
  for (const s of plan) {
    const existing = before.suppliers.find(
      (x) =>
        x.name.toLowerCase() === s.name.toLowerCase() ||
        x.website.replace(/\/$/, "") === s.website,
    );
    const payload = {
      name: s.name,
      lake: "Como",
      email: s.email,
      phone: s.phone,
      website: s.website,
      status: "confirmed",
      notes: s.notes,
    };
    const supplier = (
      await api(
        "experience_suppliers" + (existing ? "?id=eq." + existing.id : ""),
        existing ? "PATCH" : "POST",
        payload,
      )
    )[0];
    for (const row of s.rows) {
      const current = before.services.find(
        (x) => x.supplier_id === supplier.id && x.title === row.title,
      );
      const payload = {
        experience_id: "custom",
        title: row.title,
        supplier_id: supplier.id,
        lake: "Como",
        unit: row.unit,
        cost_cents: row.cost_cents,
        price_cents: row.priceCents,
        active: true,
        notes: `Base ${s.base}. Applicare solo durata/fascia ospiti indicata. Rivendita suggerita dal documento (solo confronto): ${row.referenceCents} centesimi; ricarico commerciale 10% sul costo: ${row.commercialMarkupCents} centesimi; fee gestione 8% sul costo: ${row.feeCents} centesimi; arrotondamento separato: ${row.roundingCents} centesimi. Prezzo arrotondato ai 5 EUR superiori per voce. Supplementi solo per zone lontane concordate; pontili vicini esclusi. IVA da verificare prima del preventivo definitivo. Non applicare due volte lo stesso supplemento. Fonte: listini ricevuti, conferma titolare 26/11/2026.\n[SILKINCOM_PRICING]${JSON.stringify({ cost_cents: row.cost_cents, reference_cents: row.referenceCents, commercial_markup_cents: row.commercialMarkupCents, fee_cents: row.feeCents, rounding_cents: row.roundingCents, price_cents: row.priceCents })}`,
      };
      const result = (
        await api(
          "experience_services" + (current ? "?id=eq." + current.id : ""),
          current ? "PATCH" : "POST",
          payload,
        )
      )[0];
      saved.push({ id: result.id, ...payload });
    }
  }
  const actual = await api(
    "experience_services?select=id,cost_cents,price_cents",
  );
  for (const row of saved) {
    const check = actual.find((x) => x.id === row.id);
    assert.equal(check?.cost_cents, row.cost_cents);
    assert.equal(check?.price_cents, row.price_cents);
  }
  fs.writeFileSync(
    dir + "/result.json",
    JSON.stringify(
      {
        commercial_markup_percent: 10,
        management_fee_percent: 8,
        total_markup_percent: 18,
        rounding_step_cents: 500,
        backup,
        rows: saved,
      },
      null,
      2,
    ),
  );
  console.log(
    JSON.stringify({
      suppliers: 2,
      tariffs: saved.length,
      readback: "passed",
      unrelatedRecords: "preserved",
    }),
  );
}
if (require.main === module)
  main().catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
module.exports = { retailCents, plan };
