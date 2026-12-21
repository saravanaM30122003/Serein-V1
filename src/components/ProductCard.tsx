
import { useState } from 'react';
import { Check } from 'lucide-react';
import type { Product } from '../types/Product';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  animationDelay?: number;
}

function ProductCard({
  product,
  onAddToCart,
  animationDelay = 0,
}: ProductCardProps) {
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = () => {
    onAddToCart(product);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <div
      className="product-card-enter group text-center min-w-0 flex flex-col bg-serein-surface border border-serein-border rounded-2xl overflow-hidden transition-shadow duration-300 hover:shadow-lg hover:shadow-[#c98c8e]/15"
      style={{ animationDelay: `${animationDelay}ms` }}
    >

      {/* Product Image */}
      <div className="relative aspect-square overflow-hidden bg-serein-blush">

        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className={`w-full h-full transition-transform duration-500 group-hover:scale-105 ${
            product.imageFit === 'contain' ? 'object-contain bg-[#fdfaf7]' : 'object-cover'
          }`}
        />

        {product.soldOut && (
          <span className="absolute bottom-3 left-3 bg-serein-cocoa text-[#faf2ee] rounded-full px-4 py-1.5 text-xs tracking-wide">
            Sold out
          </span>
        )}

      </div>

      {/* Product Details */}
      <div className="px-4 py-5 flex flex-col flex-1">

        <p className="text-[11px] uppercase tracking-[0.18em] text-serein-muted mb-1">
          {product.category}
        </p>

        <h3 className="text-sm md:text-base leading-snug text-serein-ink min-h-[44px]">
          {product.name}
        </h3>

        <p className="text-xs text-serein-muted/80 mt-1">
          {product.code}
        </p>

        <p className="font-serif text-xl md:text-2xl font-medium text-serein-ink mt-2">
          Rs. {product.price.toFixed(2)}
        </p>

        <div className="mt-auto pt-4">
          <button
            type="button"
            disabled={product.soldOut}
            onClick={handleAdd}
            className={`w-full py-2.5 rounded-full border text-sm tracking-wide transition-colors flex items-center justify-center gap-1.5 ${
              product.soldOut
                ? 'text-serein-muted/60 border-serein-border cursor-not-allowed'
                : justAdded
                ? 'bg-serein-rose-dark border-serein-rose-dark text-white'
                : 'border-serein-rose text-serein-ink hover:bg-serein-rose-dark hover:border-serein-rose-dark hover:text-white'
            }`}
          >
            {product.soldOut ? (
              'Sold out'
            ) : justAdded ? (
              <>
                <Check size={15} strokeWidth={2.2} />
                Added to cart
              </>
            ) : (
              'Add to cart'
            )}
          </button>
        </div>

      </div>
    </div>
  );
}

export default ProductCard;
