import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Lightbulb, Repeat, TrendingUp, ShieldCheck } from 'lucide-react';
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

const categoryLabels: Record<string, string> = {
  brick: 'G\'isht',
  floor: 'Pol',
  other: 'Boshqa',
};

export default function RecommendationsPage() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<string>('all');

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
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Xatolik yuz berdi');
    } finally {
      setLoading(false);
    }
  };

  const filtered = filter === 'all' ? materials : materials.filter(m => m.category === filter);

  if (loading) return <LoadingSpinner label="Tavsiyalar yuklanmoqda..." />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/" className="inline-flex items-center gap-1 text-stone-500 hover:text-stone-900 text-sm mb-4 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Bosh sahifa
      </Link>

      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
          <Lightbulb className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">Tavsiyalar va alternativalar</h1>
          <p className="text-stone-500 text-sm">Har bir material uchun mutaxassis maslahatlari va o\'rnini bosuvchi variantlar</p>
        </div>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-2 mb-8">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            filter === 'all' ? 'bg-stone-900 text-white' : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-100'
          }`}
        >
          Barchasi
        </button>
        {Object.entries(categoryLabels).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === key ? 'bg-stone-900 text-white' : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-100'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {filtered.map((m, idx) => (
          <motion.div
            key={m.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="bg-white rounded-2xl border border-stone-200 overflow-hidden"
          >
            <div className="p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-11 h-11 rounded-xl bg-stone-100 flex items-center justify-center text-2xl">
                  {m.icon || '📦'}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-stone-900 text-lg">{m.name}</h3>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-stone-100 text-stone-600">{categoryLabels[m.category]}</span>
                  </div>
                  <p className="text-xs text-stone-500">O\'rtacha narx: {new Intl.NumberFormat('uz-UZ').format(m.avg_price)} so\'m / {m.unit}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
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
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* General tips */}
      <div className="mt-10 bg-gradient-to-br from-stone-900 to-stone-800 text-white rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <ShieldCheck className="w-5 h-5 text-amber-400" />
          <h3 className="font-bold text-lg">Umumiy maslahatlar</h3>
        </div>
        <ul className="space-y-2 text-stone-300 text-sm">
          <li className="flex gap-2"><span className="text-amber-400">•</span> Narxlar hudud va brendga qarab farq qiladi — bir nechta sotuvchidan narx so\'rang.</li>
          <li className="flex gap-2"><span className="text-amber-400">•</span> Optom (yirik partiya) sotib olish doim arzonroq bo\'ladi.</li>
          <li className="flex gap-2"><span className="text-amber-400">•</span> Yetkazib berish va yuklash xarajatlarini hisobga oling.</li>
          <li className="flex gap-2"><span className="text-amber-400">•</span> Sifatli material uzoq muddatda arzonroq bo\'ladi — ta\'mirlash xarajatidan tejaydi.</li>
          <li className="flex gap-2"><span className="text-amber-400">•</span> Mavsumiy chegirmalardan foydalaning — qish oxiri va erta bahor yaxshi vaqt.</li>
        </ul>
      </div>
    </div>
  );
}
