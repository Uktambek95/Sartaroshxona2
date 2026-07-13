import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HardHat, Layers, Package, ArrowRight, TrendingUp, Calculator, Lightbulb, ShieldCheck } from 'lucide-react';
import ErrorMessage from '../components/ErrorMessage';

interface Material {
  id: number;
  category: string;
  name: string;
  unit: string;
  min_price: number;
  max_price: number;
  avg_price: number;
  recommendation: string;
  alternative: string;
  icon: string;
}

const categoryInfo: Record<string, { title: string; desc: string; icon: any; color: string; gradient: string }> = {
  brick: { title: 'G\'isht turlari', desc: 'Pishgan, xom, gazablok, penablok, shlakablok', icon: HardHat, color: 'text-amber-700', gradient: 'from-amber-500 to-orange-600' },
  floor: { title: 'Pol materiallari', desc: 'Plitka, laminat, parket, linoleum', icon: Layers, color: 'text-emerald-700', gradient: 'from-emerald-500 to-teal-600' },
  other: { title: 'Boshqa materiallar', desc: 'Tsement, qum, temir, profil', icon: Package, color: 'text-slate-700', gradient: 'from-slate-500 to-slate-700' },
};

export default function Home() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({ total: 0, categories: 0 });

  useEffect(() => {
    fetchMaterials();
  }, []);

  const fetchMaterials = async () => {
    setError('');
    try {
      const res = await fetch('/api/materials');
      if (!res.ok) throw new Error('Ma\'lumot yuklanmadi');
      const data = await res.json();
      if (!Array.isArray(data)) throw new Error('Server noto\'g\'ri javob qaytardi');
      setMaterials(data);
      const cats = new Set(data.map((m: Material) => m.category));
      setStats({ total: data.length, categories: cats.size });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Xatolik yuz berdi');
    } finally {
      setLoading(false);
    }
  };

  const getCount = (cat: string) => materials.filter(m => m.category === cat).length;

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-stone-900 via-stone-800 to-amber-900 text-white">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\"60\" height=\"60\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cpath d=\"M0 0h60v60H0z\" fill=\"none\"/%3E%3Cpath d=\"M0 0h30v30H0zM30 30h30v30H30z\" fill=\"%23fff\" fill-opacity=\"0.1\"/%3E%3C/svg%3E")' }}></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-300 text-sm font-medium mb-6">
              <TrendingUp className="w-4 h-4" />
              2025-yil bozor narxlari
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              O\'zbekistonda qurilish materiallari narxlari
            </h1>
            <p className="text-lg sm:text-xl text-stone-300 mb-8 leading-relaxed">
              G\'isht, pol materiallari va boshqa qurilish mahsulotlari bo\'yicha o\'rtacha narxlar, tavsiyalar va alternativalar. Eng maqbul variantni tanlashga yordam beramiz.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/materials/brick" className="inline-flex items-center gap-2 px-6 py-3 bg-amber-500 hover:bg-amber-400 text-stone-900 font-semibold rounded-xl transition-colors shadow-lg">
                Narxlarni ko\'rish <ArrowRight className="w-5 h-5" />
              </Link>
              <Link to="/calculator" className="inline-flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold rounded-xl transition-colors backdrop-blur-sm">
                <Calculator className="w-5 h-5" /> Kalkulyator
              </Link>
            </div>
          </motion.div>

          {!loading && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }} className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-12 max-w-2xl">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10">
                <div className="text-3xl font-bold text-amber-400">{stats.total}+</div>
                <div className="text-sm text-stone-300">Material turlari</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10">
                <div className="text-3xl font-bold text-amber-400">{stats.categories}</div>
                <div className="text-sm text-stone-300">Kategoriya</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10 col-span-2 sm:col-span-1">
                <div className="text-3xl font-bold text-amber-400">2025</div>
                <div className="text-sm text-stone-300">Yangi narxlar</div>
              </div>
            </motion.div>
          )}
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {error && (
          <div className="mb-10 max-w-md mx-auto">
            <ErrorMessage message={error} />
          </div>
        )}
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-stone-900 mb-3">Kategoriyalar</h2>
          <p className="text-stone-500">Kerakli material turini tanlang</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Object.entries(categoryInfo).map(([key, info], idx) => {
            const Icon = info.icon;
            const count = getCount(key);
            return (
              <motion.div
                key={key}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
              >
                <Link
                  to={`/materials/${key}`}
                  className="block bg-white rounded-2xl border border-stone-200 p-6 hover:shadow-xl hover:border-amber-300 transition-all group"
                >
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${info.gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-stone-900 mb-1">{info.title}</h3>
                  <p className="text-stone-500 text-sm mb-4">{info.desc}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-stone-400">{count} ta material</span>
                    <span className="inline-flex items-center gap-1 text-amber-600 font-medium text-sm group-hover:gap-2 transition-all">
                      Ko\'rish <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Features */}
      <section className="bg-white border-y border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-14 h-14 mx-auto rounded-xl bg-amber-100 flex items-center justify-center mb-4">
                <Calculator className="w-7 h-7 text-amber-600" />
              </div>
              <h3 className="font-bold text-stone-900 mb-2">Narx kalkulyatori</h3>
              <p className="text-stone-500 text-sm">Kerakli miqdorni kiriting va umumiy xarajatni hisoblang</p>
            </div>
            <div className="text-center">
              <div className="w-14 h-14 mx-auto rounded-xl bg-emerald-100 flex items-center justify-center mb-4">
                <Lightbulb className="w-7 h-7 text-emerald-600" />
              </div>
              <h3 className="font-bold text-stone-900 mb-2">Tavsiyalar</h3>
              <p className="text-stone-500 text-sm">Har bir material uchun mutaxassis maslahatlari</p>
            </div>
            <div className="text-center">
              <div className="w-14 h-14 mx-auto rounded-xl bg-slate-100 flex items-center justify-center mb-4">
                <ShieldCheck className="w-7 h-7 text-slate-600" />
              </div>
              <h3 className="font-bold text-stone-900 mb-2">Alternativalar</h3>
              <p className="text-stone-500 text-sm">Biror material qimmat bo\'lsa, o\'rnini bosuvchi variantlar</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
