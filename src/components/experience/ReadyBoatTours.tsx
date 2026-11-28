"use client";
import { useRef, useState } from "react";
import type { ExperienceContent } from "@/data/experience-content";
import type { ExperienceTranslator } from "@/lib/experience-i18n";
import styles from "./ready-boat-tours.module.css";
type Tour = ExperienceContent["EXPERIENCES"][number];
export function ReadyBoatTours({
  tours,
  variants,
  t,
  selected,
  toggle,
}: {
  tours: readonly Tour[];
  variants: readonly Tour[];
  t: ExperienceTranslator;
  selected: (title: string) => boolean;
  toggle: (title: string, parentId: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<Tour | null>(null);
  const [choices, setChoices] = useState<Record<string, string>>({});
  function choice(tour: Tour) {
    const options = variants.filter((item) => item.parentTour === tour.id);
    const result =
      options.find((item) => selected(item.title)) ??
      options.find((item) => item.id === choices[tour.id]) ??
      options.find((item) => item.photo === tour.photo) ??
      options[0];
    if (!result) throw new Error("Missing ready tour boat options");
    return result;
  }
  function boatOptions(tour: Tour, suffix: string) {
    const current = choice(tour);
    return (
      <label className={styles.boatPicker} htmlFor={`${tour.id}-${suffix}`}>
        {t("Scelga la barca")}
        <select
          id={`${tour.id}-${suffix}`}
          value={current.id}
          onChange={(event) => {
            const next = variants.find(
              (item) => item.id === event.target.value,
            )!;
            setChoices((value) => ({ ...value, [tour.id]: next.id }));
            if (selected(current.title)) toggle(next.title, tour.id);
          }}
        >
          {variants
            .filter((item) => item.parentTour === tour.id)
            .map((item) => (
              <option key={item.id} value={item.id}>
                {item.boatStyle} · {item.boatName}
              </option>
            ))}
        </select>
      </label>
    );
  }
  function open(tour: Tour) {
    setActive(tour);
    dialog.current?.showModal();
  }
  return (
    <section
      className={styles.section}
      aria-labelledby="ready-tours-heading"
      id="experience-ready-tours"
    >
      <p className={styles.eyebrow}>SILKinCOM / PRIVATE BOAT EXPERIENCE</p>
      <h2 id="ready-tours-heading">{t("Experience già pensate per te")}</h2>
      <p>
        {t(
          "Itinerari privati sul Lago di Como, dall’uscita breve alla giornata intera. Scelga il percorso: organizziamo insieme imbarco, barca e dettagli.",
        )}
      </p>
      <div className={styles.grid}>
        {tours.map((tour, index) => (
          <article
            key={tour.id}
            id={`experience-${tour.id}`}
            className={styles.card}
          >
            {/* Real, authorized supplier photography. No AI imagery. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={choice(tour).photo}
              alt={`${tour.format} · ${choice(tour).boatName}`}
              width={960}
              height={720}
              loading="lazy"
            />
            <div className={styles.content}>
              <p className={styles.eyebrow}>
                0{index + 1} / {tour.duration}
              </p>
              <h3>{tour.title}</h3>
              <p>{tour.summary}</p>
              <span>{tour.format}</span>
              {boatOptions(tour, "card")}
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={() => open(tour)}
              >
                {t("Scopri l’itinerario")} <span aria-hidden="true">↗</span>
              </button>
              <label className={styles.choice}>
                <input
                  type="checkbox"
                  name="activity"
                  value={choice(tour).id}
                  checked={selected(choice(tour).title)}
                  onChange={() => toggle(choice(tour).title, tour.id)}
                />
                {t(
                  selected(choice(tour).title)
                    ? "Rimuovi questa Experience"
                    : "Scegli questa Experience",
                )}
                <span className="sr-only">: {tour.title}</span>
              </label>
            </div>
          </article>
        ))}
      </div>
      <p className={styles.caption}>
        {t(
          "Imbarcazione indicativa; modello e disponibilità confermati nella proposta.",
        )}
      </p>
      <p className={styles.caption}>
        {t(
          "Scelga itinerario e barca. Riceverà una proposta con disponibilità, servizi e condizioni, senza impegno.",
        )}
      </p>
      <dialog
        ref={dialog}
        aria-labelledby="ready-tour-title"
        className={styles.dialog}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        {active && (
          <div className={styles.dialogContent}>
            <button
              className={styles.close}
              type="button"
              onClick={() => dialog.current?.close()}
              aria-label={t("Chiudi itinerario")}
              autoFocus
            >
              ×
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={choice(active).photo}
              alt={`${active.format} · ${choice(active).boatName}`}
              width={960}
              height={720}
            />
            <div className={styles.details}>
              <p className={styles.eyebrow}>
                {active.duration} / {active.format}
              </p>
              <h2 id="ready-tour-title">{active.title}</h2>
              <p>{active.summary}</p>
              {boatOptions(active, "dialog")}
              <ol>
                {active.description
                  .replace(/\.$/, "")
                  .split(" → ")
                  .map((stop, i) => (
                    <li key={i}>{stop}</li>
                  ))}
              </ol>
              <p>{active.detail}</p>
              <h3>{t("Punto d’imbarco e supplementi")}</h3>
              <p>
                {t(
                  "Imbarco dalla base o dai pontili vicini senza supplemento di trasferimento. Per pontili più lontani valutiamo zona e tragitto; ogni supplemento viene incluso nel prezzo finale prima della conferma.",
                )}
              </p>
              <p className={styles.caption}>
                {t(
                  "Imbarcazione indicativa; modello e disponibilità confermati nella proposta.",
                )}
              </p>
              <button
                type="button"
                className={styles.primary}
                onClick={() => {
                  toggle(choice(active).title, active.id);
                  dialog.current?.close();
                }}
              >
                {t(
                  selected(choice(active).title)
                    ? "Rimuovi questa Experience"
                    : "Scegli questa Experience",
                )}
              </button>
              <p className={styles.caption}>
                {t(
                  "La richiesta non riserva la barca. Disponibilità, inclusioni e prezzo sono confermati prima dell’acconto.",
                )}
              </p>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
