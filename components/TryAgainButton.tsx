export function TryAgainButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-4 h-[46px] cursor-pointer rounded-full bg-accent px-6 font-semibold text-white"
    >
      Try again
    </button>
  );
}
