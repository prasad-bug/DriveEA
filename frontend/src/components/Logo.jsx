import { HardDrive } from 'lucide-react';

const Logo = ({ size = 'md', dark = false }) => {
  const iconSize = size === 'lg' ? 'w-8 h-8' : 'w-5 h-5';
  const boxSize = size === 'lg' ? 'w-12 h-12 rounded-2xl' : 'w-9 h-9 rounded-xl';
  const textSize = size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="flex items-center gap-2.5 select-none shrink-0">
      <div className={`${boxSize} bg-gradient-to-br from-[#FF5A36] to-[#F59E0B] flex items-center justify-center shadow-md shadow-orange-500/20 shrink-0`}>
        <HardDrive className={`${iconSize} text-white`} />
      </div>
      <span className={`${textSize} font-bold tracking-tight whitespace-nowrap ${dark ? 'text-white' : 'text-stone-900'}`}>
        Drive<span className="text-[#FF5A36]">EA</span>
      </span>
    </div>
  );
};

export default Logo;
