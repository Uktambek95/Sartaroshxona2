export default function ErrorMessage({ message }: { message: string }) {
  return (
    <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
      <p className="text-red-700 text-sm font-medium">⚠️ {message}</p>
    </div>
  );
}
