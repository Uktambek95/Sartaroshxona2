import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function BackLink({ className }: { className?: string }) {
  return (
    <Link
      to="/"
      className={
        className ??
        'inline-flex items-center gap-1 text-stone-500 hover:text-stone-900 text-sm mb-4 transition-colors'
      }
    >
      <ArrowLeft className="w-4 h-4" /> Bosh sahifa
    </Link>
  );
}
