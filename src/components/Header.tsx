import React from 'react';
import { Bookmark, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import mainLogo from '../assets/mainLogo.png';

interface HeaderProps {
  onSaveBuild?: () => void;
  onContactUs?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onSaveBuild, onContactUs }) => {
  return (
    <header className="w-full h-[54px] md:h-[58px] shrink-0 bg-[#2D2C2C] border-b border-[#7D7D7D] relative z-50 flex items-center">
      <div className="w-full px-4 md:px-6 flex items-center justify-between">
        <Link to="/" className="flex items-center" title="Golf Carts Modified Home">
          <img
            src={mainLogo}
            alt="Golf Carts Modified"
            className="h-7 md:h-[36px] w-auto object-contain block transition-transform duration-200 hover:scale-[1.02]"
            id="brand-logo"
          />
        </Link>

        <nav className="flex items-center gap-3 sm:gap-6">
          <Link
            to="/loading"
            className="inline-flex items-center gap-1.5 bg-[#D1453E]/20 hover:bg-[#D1453E]/40 text-white border border-[#D1453E]/50 px-2.5 py-1 rounded-md text-xs font-medium transition-all duration-200 select-none shadow-xs"
            title="Preview GSAP SVG Loading Page"
            id="link-loading-page"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D1453E] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#D1453E]" />
            </span>
            <span>Loading Page</span>
          </Link>

          <button
            type="button"
            className="group inline-flex items-center gap-2 bg-transparent border-none text-white font-medium text-xs md:text-sm cursor-pointer transition-all duration-200 select-none"
            id="btn-save-build"
            onClick={onSaveBuild}
            title="Save your current cart configuration"
          >
            <Bookmark className="w-4 h-4 text-white shrink-0 transition-all duration-200 group" strokeWidth={2} />
            <span className="hidden sm:inline">Save Build</span>
          </button>

          <button
            type="button"
            className="group inline-flex items-center gap-2 bg-transparent border-none text-white font-medium text-xs md:text-sm cursor-pointer transition-all duration-200 select-none"
            id="btn-contact-us"
            onClick={onContactUs}
            title="Contact customer support"
          >
            <Mail className="w-4 h-4 text-white shrink-0 transition-all duration-200 group" strokeWidth={2} />
            <span className="hidden sm:inline">Contact Us</span>
          </button>
        </nav>
      </div>
    </header>
  );
};

export default Header;

