import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Search, Info, Repeat, TrendingUp } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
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

const categoryTitles: Record<string, { title: string; subtitle: string; gradient: string }> = {
  brick: { title: 'G\'isht turlari', subtitle: 'Devor qurish uchun materiallar', gradient: 'from-amber-600 to-orange-700' },
  floor: { title: 'Pol materiallari', subtitle: 'Pol qoplamalari va qoplama materiallari', gradient: 'from-emerald-600 to-teal-700' },
  other: { title: 'Boshqa qurilish materiallari', subtitle: 'Tsement, qum, temir va profil', gradient: 'from-slate-600 to-slate-800' },
};

const formatPrice = (n: number) => new Intl.NumberFormat('uz-UZ').format(n);

export default function MaterialsPage() {
  const { category } = useParams<{ category: string }>();
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<number | null>(null);

  useEffect(() => {
    fetchMaterials();
  }, [category]);

  const fetchMaterials = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/materials?category=${category}`);
      if (!res.ok) throw new Error('Ma\'lumot yuklanmadi');
      const data = await res.json();
      if (!Array.isArray(data)) throw new Error('Server noto\'g\'ri javob qaytardi');
      setMaterials(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Xatolik yuz berdi');
    } finally {
      setLoading(false);
    }
  };

  const filtered = materials.filter(m =>
    m.name.toLowerCase().includes(search.toLowerCase())
  );

  const info = categoryTitles[category || 'brick'] || categoryTitles.brick;

  return (
    <div>
      {/* Page header */}
      <section className={`bg-gradient-to-r ${info.gradient} text-white py-12`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link to="/" className="inline-flex items-center gap-1 text-white/80 hover:text-white text-sm mb-4 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Bosh sahifa
          </Link>
          <h1 className="text-3xl sm:text-4xl font-bold mb-2">{info.title}</h1>
          <p className="text-white/80">{info.subtitle}</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search */}
        <div className="relative mb-6 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
          <input
            type="text"
            placeholder="Material qidirish..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-stone-200 bg-white focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent text-stone-900"
          />
        </div>

        {/* Category tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          {Object.entries(categoryTitles).map(([key, val]) => (
            <Link
              key={key}
              to={`/materials/${key}`}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                category === key ? 'bg-stone-900 text-white' : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-100'
              }`}
            >
              {val.title}
            </Link>
          ))}
        </div>

        {loading ? (
          <LoadingSpinner label="Materiallar yuklanmoqda..." />
        ) : error ? (
          <ErrorMessage message={error} />
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-stone-400">
            <p className="text-lg">Material topilmadi</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filtered.map((m, idx) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
                className="bg-white rounded-2xl border border-stone-200 overflow-hidden hover:shadow-lg transition-shadow"
              >
                <div className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-stone-100 to-stone-200 flex items-center justify-center text-2xl">
                        {m.icon || '📦'}
                      </div>
                      <div>
                        <h3 className="font-bold text-stone-900 text-lg leading-tight">{m.name}</h3>
                        <span className="text-xs text-stone-500">narxi 1 {m.unit}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-stone-50 rounded-xl p-4 mb-3">
                    <div className="flex items-end justify-between">
                      <div>
                        <div className="text-xs text-stone-500 mb-1">Narx oralig\'i</div>
                        <div className="flex items-baseline gap-1">
                          <span className="text-2xl font-bold text-stone-900">{formatPrice(m.min_price)}</span>
                          <span className="text-stone-400">—</span>
                          <span className="text-2xl font-bold text-stone-900">{formatPrice(m.max_price)}</span>
                          <span className="text-sm text-stone-500 ml-1">so\'m</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-stone-500 mb-1">O\'rtacha</div>
                        <div className="text-lg font-semibold text-amber-600">{formatPrice(m.avg_price)} so\'m</div>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => setExpandedId(expandedId === m.id ? null : m.id)}
                    className="w-full flex items-center justify-center gap-2 py-2 text-sm font-medium text-amber-700 hover:bg-amber-50 rounded-lg transition-colors"
                  >
                    <Info className="w-4 h-4" />
                    {expandedId === m.id ? 'Yopish' : 'Tavsiya va alternativa'}
                  </button>

                  {expandedId === m.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="mt-3 space-y-3 overflow-hidden"
                    >
                      <div className="bg-amber-50 border border-amber-100 rounded-xl p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <TrendingUp className="w-4 h-4 text-amber-600" />
                          <h4 className="font-semibold text-amber-900 text-sm">Tavsiya</h4>
                        </div>
                        <p className="text-sm text-amber-800 leading-relaxed">{m.recommendation}</p>
                      </div>
                      <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <Repeat className="w-4 h-4 text-emerald-600" />
                          <h4 className="font-semibold text-emerald-900 text-sm">Alternativa</h4>
                        </div>
                        <p className="text-sm text-emerald-800 leading-relaxed">{m.alternative}</p>
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
