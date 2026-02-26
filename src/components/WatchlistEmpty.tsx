interface WatchlistEmptyProps {
  onGoToSearch: () => void;
}

export default function WatchlistEmpty({ onGoToSearch }: WatchlistEmptyProps) {
  return (
    <div className="text-center text-muted mt-12">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        className="w-16 h-16 mx-auto mb-4 opacity-30"
      >
        <path d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
      </svg>
      <p className="text-sm mb-4">尚未加入任何自選股</p>
      <button
        onClick={onGoToSearch}
        className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors"
      >
        前往股價查詢
      </button>
    </div>
  );
}
