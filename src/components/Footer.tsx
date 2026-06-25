import { Link } from 'react-router-dom';
import { HardHat } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-stone-900 text-stone-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-amber-500 to-orange-700 flex items-center justify-center">
                <HardHat className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-white text-lg">QurilishNarx</span>
            </div>
            <p className="text-sm text-stone-400 leading-relaxed">
              O\'zbekistonda qurilish materiallari narxlari bo\'yicha eng yangi ma\'lumotlar, tavsiyalar va alternativalar.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-3">Bo\'limlar</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/materials/brick" className="hover:text-amber-400 transition-colors">G\'isht turlari</Link></li>
              <li><Link to="/materials/floor" className="hover:text-amber-400 transition-colors">Pol materiallari</Link></li>
              <li><Link to="/materials/other" className="hover:text-amber-400 transition-colors">Boshqa materiallar</Link></li>
              <li><Link to="/calculator" className="hover:text-amber-400 transition-colors">Narx kalkulyatori</Link></li>
              <li><Link to="/recommendations" className="hover:text-amber-400 transition-colors">Tavsiyalar</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white mb-3">Eslatma</h4>
            <p className="text-sm text-stone-400 leading-relaxed">
              Narxlar 2025-yil bozor e\'lonlari asosida o\'rtacha ko\'rsatkichlar sifatida keltirilgan. Hudud, brend va miqdorga qarab farq qilishi mumkin. Aniq narx uchun sotuvchilar bilan bog\'laning.
            </p>
          </div>
        </div>
        <div className="border-t border-stone-800 mt-8 pt-6 text-center text-sm text-stone-500">
          © 2025 QurilishNarx. O\'zbekiston qurilish materiallari bo\'yicha ma\'lumotnomasi.
        </div>
      </div>
    </footer>
  );
}
