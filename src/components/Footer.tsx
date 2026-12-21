function Footer() {
  return (
    <footer className="bg-serein-blush border-t border-serein-border mt-12">
      <div className="max-w-[1600px] mx-auto px-5 md:px-10 py-10 flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
        <div className="flex items-center gap-3.5">
          <img
            src="/serein-logo.jpg"
            alt="Serein logo"
            className="w-12 h-12 rounded-full object-cover border border-serein-border"
          />
          <div>
            <p className="font-serif text-2xl text-serein-ink leading-none">
              Serein
            </p>
            <p className="text-xs text-serein-muted mt-1">
              Handmade with love for brighter moments
            </p>
          </div>
        </div>

        <p className="text-xs text-serein-muted">
          © 2026 Serein. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
