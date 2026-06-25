import { Link, useLocation } from 'react-router-dom';
import { HardHat, Calculator, Lightbulb, Home as HomeIcon } from 'lucide-react';

export default function Header() {
  const location = useLocation();
  const navItems = [
    { to: '/', label: 'Bosh sahifa', icon: HomeIcon },
    { to: '/materials/brick', label: 'G\'isht', icon: HardHat },
    { to: '/calculator', label: 'Kalkulyator', icon: Calculator },
    { to: '/recommendations', label: 'Tavsiyalar', icon: Lightbulb },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-stone-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-orange-700 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
              <HardHat className="w-6 h-6 text-white" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-bold text-stone-900 text-lg">QurilishNarx</span>
              <span className="text-[10px] text-stone-500 -mt-0.5">O\'zbekiston bozori</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = location.pathname === item.to || (item.to !== '/' && location.pathname.startsWith(item.to));
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    active ? 'bg-amber-100 text-amber-800' : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <nav className="md:hidden flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = location.pathname === item.to || (item.to !== '/' && location.pathname.startsWith(item.to));
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`p-2 rounded-lg transition-colors ${
                    active ? 'bg-amber-100 text-amber-800' : 'text-stone-600 hover:bg-stone-100'
                  }`}
                  title={item.label}
                >
                  <Icon className="w-5 h-5" />
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
