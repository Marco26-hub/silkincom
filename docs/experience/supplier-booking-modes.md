# Prenotazione per fornitore

In Admin > Experience > Fornitori > Modifica si sceglie la modalità desiderata:

- **Conferma prima del pagamento**: disponibilità verificata dall’operatore, proposta al cliente, accettazione, acconto 50% e saldo nel flusso esistente.
- **Calendario collegato**: predisposizione per scegliere e prenotare uno slot dal calendario del fornitore. Il link si può aggiungere in seguito.

Il 26 novembre 2026 il titolare ha confermato che il calendario non è ancora disponibile.
Ha quindi scelto di mantenere la gestione manuale, lasciando visibile la possibilità di collegamento futuro. Entrambe le etichette admin indicano esplicitamente che la gestione attuale è manuale.
Quindi nessuna preferenza abilita incassi immediati o disponibilità fittizie. Entrambe le scelte usano attualmente la conferma prima del pagamento; la scheda segnala esplicitamente il collegamento mancante.

Prima di attivare la prenotazione diretta servono piattaforma/API del fornitore e credenziali lato server, tariffe associate a barca e durata, blocco atomico dello slot con scadenza, Stripe Checkout al 50%, conferma della prenotazione al pagamento e rilascio dello slot per scadenza o annullamento. Vanno provate concorrenza sullo stesso slot, webhook duplicati e indisponibilità del calendario. Il prezzo deve sempre provenire dal server.

La migration 062 aggiunge i due campi senza modificare permessi o dati dei clienti. Applicata al database live il 28 novembre 2026 dal SQL Editor Supabase. Verificati entrambi i campi: booking_mode predefinito request e booking_calendar_url vuoto. Nessuna modifica ai pagamenti o ai permessi.
