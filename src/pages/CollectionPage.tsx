
import { useMemo, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';

import { products } from '../data/products';
import ProductCard from '../components/ProductCard';
import type { Product } from '../types/Product';

interface CollectionPageProps {
  categories: string[];
  activeCategory: string;
  onSelectCategory: (category: string) => void;
  searchQuery: string;
  onClearSearch: () => void;
  onAddToCart: (product: Product) => void;
}

function CollectionPage({
  categories,
  activeCategory,
  onSelectCategory,
  searchQuery,
  onClearSearch,
  onAddToCart,
}: CollectionPageProps) {

  const [sortBy, setSortBy] = useState('newest');
  const [showFilter, setShowFilter] = useState(false);

  const filteredProducts = useMemo(() => {

    let result = [...products];

    if (activeCategory !== 'All') {
      result = result.filter(
        product => product.category === activeCategory
      );
    }

    const query = searchQuery.trim().toLowerCase();
    if (query) {
      result = result.filter(
        product =>
          product.name.toLowerCase().includes(query) ||
          product.code.toLowerCase().includes(query) ||
          product.category.toLowerCase().includes(query)
      );
    }

    if (sortBy === 'lowToHigh') {
      result.sort((a, b) => a.price - b.price);
    }

    if (sortBy === 'highToLow') {
      result.sort((a, b) => b.price - a.price);
    }

    if (sortBy === 'newest') {
      result.sort((a, b) => b.id - a.id);
    }

    return result;

  }, [activeCategory, searchQuery, sortBy]);

  return (
    <main>

      {/* Collection Title */}
      <section className="bg-serein-blush border-b border-serein-border px-6 md:px-10 py-10 md:py-12">
        <div className="max-w-[1600px] mx-auto flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.26em] text-serein-rose-dark font-medium mb-2">
              Hand-Poured With Love
            </p>
            <h1 className="font-serif text-4xl md:text-5xl font-normal text-serein-ink">
              Serein Collection
            </h1>
            <p className="text-sm md:text-base text-serein-muted mt-2 max-w-xl">
              Thoughtfully crafted soy wax candles and floral wax melts designed to bring calm, warmth, and gentle fragrance home.
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-[1600px] mx-auto px-5 md:px-10 py-10">

        {/* Filter and Sort */}
        <div className="flex flex-wrap items-center justify-between gap-5 pb-6 border-b border-serein-border mb-8">

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setShowFilter(!showFilter)}
              className={`flex items-center gap-2.5 text-sm font-medium transition-colors hover:text-serein-rose-dark ${
                showFilter ? 'text-serein-rose-dark' : 'text-serein-ink'
              }`}
            >
              <SlidersHorizontal size={18} strokeWidth={1.6} />
              Filter
            </button>

            {(activeCategory !== 'All' || searchQuery.trim()) && (
              <button
                type="button"
                onClick={() => {
                  onSelectCategory('All');
                  onClearSearch();
                }}
                className="text-xs text-serein-rose-dark border border-serein-rose/50 bg-serein-blush rounded-full px-3 py-1 hover:bg-serein-rose-dark hover:text-white transition-colors"
              >
                Clear filters
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">

            <label htmlFor="sort" className="text-sm text-serein-muted">
              Sort by:
            </label>

            <select
              id="sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="border border-serein-border rounded-full px-3.5 py-1.5 outline-none bg-serein-surface text-sm text-serein-ink cursor-pointer focus:border-serein-rose"
            >
              <option value="newest" className='border border-serein-border'>Date, new to old</option>
              <option value="lowToHigh">Price, low to high</option>
              <option value="highToLow">Price, high to low</option>
            </select>

            <span className="hidden sm:block text-sm text-serein-muted pl-2">
              {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'}
            </span>

          </div>
        </div>

        {/* Category Filters */}
        {showFilter && (
          <div className="bg-serein-surface border border-serein-border rounded-2xl p-5 mb-8">

            <h3 className="text-xs uppercase tracking-[0.2em] text-serein-muted font-medium mb-4">
              Product Category
            </h3>

            <div className="flex flex-wrap gap-2.5">
              {categories.map(item => (
                <button
                  key={item}
                  type="button"
                  onClick={() => onSelectCategory(item)}
                  className={`rounded-full border px-5 py-2 text-sm transition-colors ${
                    activeCategory === item
                      ? 'bg-serein-rose-dark text-white border-serein-rose-dark'
                      : 'bg-serein-cream text-serein-ink border-serein-border hover:border-serein-rose hover:bg-serein-blush'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

          </div>
        )}

        {/* Product Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-4 md:gap-x-6 gap-y-8 md:gap-y-10">

          {filteredProducts.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={onAddToCart}
              animationDelay={index * 100}
            />
          ))}

        </div>

        {filteredProducts.length === 0 && (
          <p className="text-center py-16 text-serein-muted">
            No products found.
          </p>
        )}

      </section>

    </main>
  );
}

export default CollectionPage;
