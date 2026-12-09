import { Link } from '@/i18n/navigation';
import { normLocale } from '@/data/catalog-meta';
import type { Product } from '@/data/catalog-meta';

const copy = {
  it: ['Colore', 'Grigio', 'Beige', 'Marrone'],
  en: ['Colour', 'Grey', 'Beige', 'Brown'],
  es: ['Color', 'Gris', 'Beige', 'Marrón'],
  fr: ['Coloris', 'Gris', 'Beige', 'Marron'],
  de: ['Farbe', 'Grau', 'Beige', 'Braun'],
  pt: ['Cor', 'Cinzento', 'Bege', 'Castanho'],
  nl: ['Kleur', 'Grijs', 'Beige', 'Bruin'],
} as const;
const colors = [
  { suffix: 'grigio', hex: '#9B9B9B' },
  { suffix: 'beige', hex: '#D6C7A8' },
  { suffix: 'marrone', hex: '#443437' },
];

export function MenaggioColorSelector({ products, selected, locale }: {
  products: Product[]; selected: string; locale: string;
}) {
  const labels = copy[normLocale(locale)];
  return (
    <nav aria-label={labels[0]} className="mb-8">
      <p className="mb-3 text-[11px] uppercase tracking-[0.2em]">{labels[0]}</p>
      <div className="flex flex-wrap gap-3">
        {colors.map((color, index) => {
          const slug = `menaggio-berretto-cashmere-${color.suffix}`;
          const product = products.find((item) => item.slug === slug);
          if (!product) return null;
          const active = selected === slug;
          return (
            <Link key={slug} href={`/prodotto/${slug}`} aria-current={active ? 'page' : undefined}
              className={`inline-flex items-center gap-2 border px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 ${active ? 'border-gold-primary' : 'border-pearl-grey hover:border-gold-primary'}`}>
              <span aria-hidden="true" className="h-5 w-5 rounded-full border border-black/10" style={{ backgroundColor: color.hex }} />
              {labels[index + 1]}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
