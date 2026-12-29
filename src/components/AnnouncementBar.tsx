
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

function AnnouncementBar() {
  return (
    <Link
      to="/"
      className="bg-serein-cocoa text-[#faf2ee] min-h-[42px] flex items-center justify-center px-4 transition-colors hover:bg-[#493a36]"
    >

      <p className="text-xs sm:text-sm text-center tracking-wide">
        Hand-poured Soy Wax Candles
        <span className="hidden sm:inline">
          {' '}— Complimentary gift wrapping on orders over ₹999
        </span>
      </p>

      <ArrowRight size={16} className="ml-2.5 shrink-0 text-serein-peach" />

    </Link>
  );
}

export default AnnouncementBar;
