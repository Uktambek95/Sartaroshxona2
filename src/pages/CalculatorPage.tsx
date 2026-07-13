import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calculator as CalcIcon, ArrowLeft, Plus, Trash2, ShoppingCart } from 'lucide-react';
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

interface CartItem {
  material: Material;
  quantity: number;
}

const formatPrice = (n: number) => new Intl.NumberFormat('uz-UZ').format(n);

export default function CalculatorPage() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedId, setSelectedId] = useState<number | ''>('');
  const [quantity, setQuantity] = useState<number>(1);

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

  const addToCart = () => {
    const material = materials.find(m => m.id === Number(selectedId));
    if (!material || quantity <= 0) return;
    const existing = cart.find(c => c.material.id === material.id);
    if (existing) {
      setCart(cart.map(c => c.material.id === material.id ? { ...c, quantity: c.quantity + quantity } : c));
    } else {
      setCart([...cart, { material, quantity }]);
    }
    setQuantity(1);
    setSelectedId('');
  };

  const updateQty = (id: number, delta: number) => {
    setCart(cart.map(c => c.material.id === id ? { ...c, quantity: Math.max(1, c.quantity + delta) } : c));
  };

  const removeItem = (id: number) => {
    setCart(cart.filter(c => c.material.id !== id));
  };

  const totalMin = cart.reduce((sum, c) => sum + c.material.min_price * c.quantity, 0);
  const totalMax = cart.reduce((sum, c) => sum + c.material.max_price * c.quantity, 0);
  const totalAvg = cart.reduce((sum, c) => sum + c.material.avg_price * c.quantity, 0);

  if (loading) return <LoadingSpinner label="Materiallar yuklanmoqda..." />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/" className="inline-flex items-center gap-1 text-stone-500 hover:text-stone-900 text-sm mb-4 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Bosh sahifa
      </Link>

      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
          <CalcIcon className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-900">Narx kalkulyatori</h1>
          <p className="text-stone-500 text-sm">Kerakli materiallar va miqdorni tanlang, umumiy xarajatni hisoblang</p>
        </div>
      </div>

      {/* Add material form */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 mb-6">
        <h2 className="font-semibold text-stone-900 mb-4">Material qo\'shish</h2>
        <div className="flex flex-col sm:flex-row gap-3">
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value === '' ? '' : Number(e.target.value))}
            className="flex-1 px-4 py-3 rounded-xl border border-stone-200 bg-white focus:outline-none focus:ring-2 focus:ring-amber-400 text-stone-900"
          >
            <option value="">Material tanlang...</option>
            {materials.map(m => (
              <option key={m.id} value={m.id}>
                {m.name} ({formatPrice(m.avg_price)} so\'m/{m.unit})
              </option>
            ))}
          </select>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
              className="w-24 px-4 py-3 rounded-xl border border-stone-200 bg-white focus:outline-none focus:ring-2 focus:ring-amber-400 text-stone-900 text-center"
            />
            <button
              onClick={addToCart}
              disabled={!selectedId}
              className="px-5 py-3 bg-amber-500 hover:bg-amber-400 disabled:bg-stone-200 disabled:cursor-not-allowed text-stone-900 font-semibold rounded-xl transition-colors flex items-center gap-2"
            >
              <Plus className="w-5 h-5" /> Qo\'shish
            </button>
          </div>
        </div>
      </div>

      {/* Cart */}
      {cart.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-stone-200">
          <ShoppingCart className="w-12 h-12 text-stone-300 mx-auto mb-3" />
          <p className="text-stone-400">Hozircha material qo\'shilmadi</p>
        </div>
      ) : (
        <div className="space-y-3">
          {cart.map((item, idx) => (
            <motion.div
              key={item.material.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-white rounded-xl border border-stone-200 p-4 flex items-center gap-4"
            >
              <div className="w-10 h-10 rounded-lg bg-stone-100 flex items-center justify-center text-xl flex-shrink-0">
                {item.material.icon || '📦'}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-stone-900 truncate">{item.material.name}</h3>
                <p className="text-xs text-stone-500">{formatPrice(item.material.avg_price)} so\'m / {item.material.unit}</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => updateQty(item.material.id, -1)} className="w-8 h-8 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold">−</button>
                <span className="w-12 text-center font-semibold text-stone-900">{item.quantity}</span>
                <button onClick={() => updateQty(item.material.id, 1)} className="w-8 h-8 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold">+</button>
              </div>
              <div className="text-right hidden sm:block">
                <div className="font-bold text-stone-900">{formatPrice(item.material.avg_price * item.quantity)}</div>
                <div className="text-xs text-stone-500">so\'m</div>
              </div>
              <button
                onClick={() => removeItem(item.material.id)}
                className="p-2 text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </motion.div>
          ))}

          {/* Total */}
          <div className="bg-gradient-to-br from-stone-900 to-stone-800 text-white rounded-2xl p-6 mt-6">
            <h3 className="text-lg font-semibold mb-4">Umumiy hisob-kitob</h3>
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div>
                <div className="text-xs text-stone-400 mb-1">Minimal</div>
                <div className="text-lg font-bold text-emerald-400">{formatPrice(totalMin)}</div>
              </div>
              <div>
                <div className="text-xs text-stone-400 mb-1">O\'rtacha</div>
                <div className="text-lg font-bold text-amber-400">{formatPrice(totalAvg)}</div>
              </div>
              <div>
                <div className="text-xs text-stone-400 mb-1">Maksimal</div>
                <div className="text-lg font-bold text-red-400">{formatPrice(totalMax)}</div>
              </div>
            </div>
            <div className="border-t border-white/10 pt-4">
              <div className="flex items-center justify-between">
                <span className="text-stone-300">Taxminiy umumiy xarajat:</span>
                <span className="text-2xl font-bold text-amber-400">{formatPrice(totalAvg)} so\'m</span>
              </div>
              <p className="text-xs text-stone-400 mt-2">
                * Narxlar o\'rtacha ko\'rsatkichlar. Aniq narx uchun sotuvchi bilan bog\'laning.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
