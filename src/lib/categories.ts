import { HardHat, Layers, Package } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface CategoryConfig {
  key: string;
  label: string;
  title: string;
  cardTitle: string;
  subtitle: string;
  desc: string;
  icon: LucideIcon;
  color: string;
  headerGradient: string;
  cardGradient: string;
}

export const categories: CategoryConfig[] = [
  {
    key: 'brick',
    label: 'G\'isht',
    title: 'G\'isht turlari',
    cardTitle: 'G\'isht turlari',
    subtitle: 'Devor qurish uchun materiallar',
    desc: 'Pishgan, xom, gazablok, penablok, shlakablok',
    icon: HardHat,
    color: 'text-amber-700',
    headerGradient: 'from-amber-600 to-orange-700',
    cardGradient: 'from-amber-500 to-orange-600',
  },
  {
    key: 'floor',
    label: 'Pol',
    title: 'Pol materiallari',
    cardTitle: 'Pol materiallari',
    subtitle: 'Pol qoplamalari va qoplama materiallari',
    desc: 'Plitka, laminat, parket, linoleum',
    icon: Layers,
    color: 'text-emerald-700',
    headerGradient: 'from-emerald-600 to-teal-700',
    cardGradient: 'from-emerald-500 to-teal-600',
  },
  {
    key: 'other',
    label: 'Boshqa',
    title: 'Boshqa qurilish materiallari',
    cardTitle: 'Boshqa materiallar',
    subtitle: 'Tsement, qum, temir va profil',
    desc: 'Tsement, qum, temir, profil',
    icon: Package,
    color: 'text-slate-700',
    headerGradient: 'from-slate-600 to-slate-800',
    cardGradient: 'from-slate-500 to-slate-700',
  },
];

export const categoryMap: Record<string, CategoryConfig> = Object.fromEntries(
  categories.map((c) => [c.key, c])
);
