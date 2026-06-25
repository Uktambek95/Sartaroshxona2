export default function LoadingSpinner({ label = 'Yuklanmoqda...' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="w-12 h-12 border-4 border-amber-200 border-t-amber-600 rounded-full animate-spin"></div>
      <p className="mt-4 text-stone-500 text-sm">{label}</p>
    </div>
  );
}
