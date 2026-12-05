import { formatBytes } from '../utils/formatters';

const StorageDonut = ({ usedBytes = 0, quotaBytes = 500 * 1024 * 1024, usedPercentage = 0 }) => {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.min(100, Math.max(0, usedPercentage));
  const strokeDashoffset = circumference - (pct / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center py-2">
      <div className="relative w-36 h-36 flex items-center justify-center">
        <svg className="w-36 h-36 -rotate-90" viewBox="0 0 128 128">
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="transparent"
            stroke="#EDE9FE"
            strokeWidth="12"
          />
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="transparent"
            stroke="url(#driveeaDonutGrad)"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-700"
          />
          <defs>
            <linearGradient id="driveeaDonutGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FF5A36" />
              <stop offset="100%" stopColor="#6C55E8" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-xl font-bold text-stone-900">{pct}%</span>
          <span className="text-[11px] text-stone-500">Used</span>
        </div>
      </div>
      <p className="text-xs text-stone-600 mt-2 font-medium">
        {formatBytes(usedBytes)} of {formatBytes(quotaBytes)}
      </p>
    </div>
  );
};

export default StorageDonut;
