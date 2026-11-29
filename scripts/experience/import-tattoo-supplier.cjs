// Owner-selected supplier. No invented rates, contact details or confirmed agreement.
const assert = require("node:assert/strict");
require("@next/env").loadEnvConfig(process.cwd());
const title = "Tattoo Experience sul Lago Maggiore";
const supplierData = {
  name: "COR MEUM",
  lake: "Maggiore",
  contact_name: "",
  email: "",
  phone: "",
  website: "",
  status: "prospect",
  notes:
    "Studio indicato dal titolare SILKinCOM. Sede, referente, recapiti, condizioni e accordo da verificare. Nessuna quotazione ricevuta; nessun invio effettuato.",
};
async function main() {
  if (!process.argv.includes("--apply")) {
    console.log(
      JSON.stringify({
        mode: "dry-run",
        supplier: supplierData,
        service: title,
        cost_cents: null,
        price_cents: null,
      }),
    );
    return;
  }
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  assert.ok(key, "Service role required");
  async function api(path, body) {
    const response = await fetch(
      process.env.NEXT_PUBLIC_SUPABASE_URL + "/rest/v1/" + path,
      {
        method: body ? "POST" : "GET",
        headers: {
          apikey: key,
          Authorization: "Bearer " + key,
          "Content-Type": "application/json",
          Prefer: "return=representation",
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(15000),
      },
    );
    if (!response.ok) throw Error(`Tattoo import: HTTP ${response.status}`);
    return response.json();
  }
  const suppliers = await api("experience_suppliers?select=id,name");
  const matches = suppliers.filter(
    (row) => row.name.trim().toLocaleLowerCase() === "cor meum",
  );
  assert.ok(matches.length <= 1, "Ambiguous supplier; import refused");
  const supplier =
    matches[0] || (await api("experience_suppliers", supplierData))[0];
  if (matches.length)
    console.info(
      "Existing COR MEUM supplier preserved; no contact or agreement overwritten.",
    );
  const services = await api(
    "experience_services?select=id,title,supplier_id,cost_cents,price_cents",
  );
  const rates = services.filter(
    (row) => row.supplier_id === supplier.id && row.title === title,
  );
  assert.ok(rates.length <= 1, "Ambiguous service; import refused");
  // custom keeps the saved row readable by the older deployed admin.
  const service =
    rates[0] ||
    (
      await api("experience_services", {
        experience_id: "custom",
        title,
        supplier_id: supplier.id,
        lake: "Maggiore",
        unit: "servizio",
        cost_cents: null,
        price_cents: null,
        active: true,
        notes:
          "Consulenza e tatuaggio per maggiorenni, su conferma dello studio. Disegno, durata, costo, prezzo cliente e condizioni da concordare prima della prenotazione. Trasferimenti separati. Nessun importo a zero implicito.",
      })
    )[0];
  if (rates.length)
    console.info(
      "Existing tattoo service preserved; no negotiated price overwritten.",
    );
  const check = await api(
    "experience_services?id=eq." +
      service.id +
      "&select=id,title,supplier_id,cost_cents,price_cents",
  );
  assert.equal(check.length, 1);
  assert.equal(check[0].supplier_id, supplier.id);
  assert.equal(check[0].title, title);
  console.log(
    JSON.stringify({
      verified: true,
      supplier: "COR MEUM",
      service: title,
      priceStatus:
        check[0].price_cents === null ? "to-quote" : "existing-price-preserved",
    }),
  );
}
if (require.main === module)
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
