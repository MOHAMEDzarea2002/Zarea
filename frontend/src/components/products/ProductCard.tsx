import { useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Eye } from 'lucide-react';
import { useFormatPrice } from '../../i18n/useFormatPrice';
import type { Product } from '../../types/types';
import WishlistButton from '../wishlist/WishlistButton';
import QuickViewModal from './QuickViewModal';

export default function ProductCard({ product }: { product: Product }) {
  const { t } = useTranslation();
  const formatPrice = useFormatPrice();
  const [quickView, setQuickView] = useState(false);
  const image = product.images?.[0] ?? '';

  return (
    <div className="group relative">
      <Link
        to={`/products/${product._id}`}
        className="block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      >
        <div className="relative aspect-[3/4] overflow-hidden bg-secondary">
          <img
            src={image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover object-top transition-transform duration-[1500ms] ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        </div>

        <div className="mt-4 flex items-start justify-between gap-4">
          <h3 className="font-heading text-xl capitalize leading-tight text-primary transition-colors duration-300 group-hover:text-accent">
            {product.name}
          </h3>
          <p className="shrink-0 text-sm font-medium text-primary">
            {formatPrice(Number(product.price))}
          </p>
        </div>
      </Link>


      <div className="absolute end-2 top-2 flex flex-col items-center gap-2">

        <div className="flex h-8 w-8 items-center justify-center [&>button]:h-full! [&>button]:w-full! [&>button]:p-0!">
          <WishlistButton
            product={{ _id: product._id, name: product.name, price: product.price, image }}
            className=""
          />
        </div>

        <button
          type="button"
          aria-label={t('product.quickView')}
          title={t('product.quickView')}
          onClick={() => setQuickView(true)}
          className="flex h-8 w-8 items-center justify-center bg-white text-primary shadow-sm transition-all duration-300 hover:text-accent focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-accent md:opacity-0 md:group-hover:opacity-100 rounded-2xl"
        >
          <Eye size={16} strokeWidth={1.5} />
        </button>
      </div>

      {quickView && <QuickViewModal product={product} onClose={() => setQuickView(false)} />}
    </div>
  );
}
