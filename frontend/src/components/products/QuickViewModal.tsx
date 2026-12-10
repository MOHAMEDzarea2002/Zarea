import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router';
import { useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { Check, Minus, Plus, X } from 'lucide-react';
import { addToCart } from '../../features/cart/cartSlice';
import { useFormatPrice } from '../../i18n/useFormatPrice';
import { useLabels } from '../../i18n/useLabels';
import type { Product } from '../../types/types';
import OptionButton from './OptionButton';

type Props = {
  product: Product;
  onClose: () => void;
};

export default function QuickViewModal({ product, onClose }: Props) {
  const { t } = useTranslation();
  const formatPrice = useFormatPrice();
  const { categoryName, colorName } = useLabels();
  const dispatch = useDispatch<any>();
  const closeRef = useRef<HTMLButtonElement>(null);

  const variants = product.variants ?? [];
  const isActive = product.status === 'active';
  const image = product.images?.[0] ?? '';

  const colors = useMemo(() => [...new Set(variants.map((v) => v.color))], [variants]);
  const sizes = useMemo(() => [...new Set(variants.map((v) => v.size))], [variants]);

  const firstAvailable = variants.find((v) => v.stock > 0);
  const [color, setColor] = useState(firstAvailable?.color ?? colors[0] ?? '');
  const [size, setSize] = useState(firstAvailable?.size ?? '');
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const variant = variants.find((v) => v.color === color && v.size === size);
  const stock = variant?.stock ?? 0;
  const inStock = isActive && stock > 0;

  const isSizeAvailable = (s: string, c: string) =>
    variants.some((v) => v.color === c && v.size === s && v.stock > 0);
  const isColorAvailable = (c: string) => variants.some((v) => v.color === c && v.stock > 0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  const handleColorChange = (c: string) => {
    setColor(c);
    setQuantity(1);
    setAdded(false);
    if (!isSizeAvailable(size, c)) {
      const next = variants.find((v) => v.color === c && v.stock > 0);
      setSize(next?.size ?? '');
    }
  };

  const handleSizeChange = (s: string) => {
    setSize(s);
    setQuantity(1);
    setAdded(false);
  };

  const handleAddToCart = () => {
    if (!variant || !inStock) return;
    dispatch(
      addToCart({
        productId: product._id,
        name: product.name,
        price: product.price,
        image,
        size,
        color,
        quantity,
        stock: variant.stock,
      })
    );
    setAdded(true);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-primary/60 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
        onClick={(e) => e.stopPropagation()}
        className="relative grid max-h-[90vh] w-full max-w-3xl overflow-y-auto bg-white font-body text-primary md:grid-cols-2"
      >
        <button
          ref={closeRef}
          type="button"
          aria-label={t('product.close')}
          onClick={onClose}
          className="absolute end-3 top-3 z-10 flex h-10 w-10 items-center justify-center bg-white/90 transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-accent"
        >
          <X size={20} strokeWidth={1.5} />
        </button>

        <div className="relative h-64 bg-secondary md:h-auto md:min-h-[520px]">
          <img
            src={image}
            alt={product.name}
            className="absolute inset-0 h-full w-full object-cover object-top"
          />
        </div>

        <div className="p-6 sm:p-8">
          {product.category?.name && (
            <p className="text-xs font-medium uppercase tracking-[0.3em] text-accent">
              {categoryName(product.category.name)}
            </p>
          )}

          <h2 className="mt-3 font-heading text-3xl font-medium capitalize tracking-tight">
            {product.name}
          </h2>
          <p className="mt-3 text-xl">{formatPrice(Number(product.price))}</p>

          {colors.length > 0 && (
            <fieldset className="mt-7">
              <legend className="text-xs font-medium uppercase tracking-[0.2em] text-primary/70">
                {t('product.color')}: <span className="text-primary">{colorName(color)}</span>
              </legend>
              <div className="mt-3 flex flex-wrap gap-3">
                {colors.map((c) => (
                  <OptionButton
                    key={c}
                    selected={c === color}
                    disabled={!isColorAvailable(c)}
                    onClick={() => handleColorChange(c)}
                  >
                    {colorName(c)}
                  </OptionButton>
                ))}
              </div>
            </fieldset>
          )}

          {sizes.length > 0 && (
            <fieldset className="mt-6">
              <legend className="text-xs font-medium uppercase tracking-[0.2em] text-primary/70">
                {t('product.size')}: <span className="text-primary">{size}</span>
              </legend>
              <div className="mt-3 flex flex-wrap gap-3">
                {sizes.map((s) => (
                  <OptionButton
                    key={s}
                    selected={s === size}
                    disabled={!isSizeAvailable(s, color)}
                    onClick={() => handleSizeChange(s)}
                  >
                    {s}
                  </OptionButton>
                ))}
              </div>
            </fieldset>
          )}

          <p className="mt-5 text-sm" aria-live="polite">
            {!isActive ? (
              <span className="text-primary/60">{t('product.unavailableMsg')}</span>
            ) : stock === 0 ? (
              <span className="text-red-700">{t('product.outOfStock')}</span>
            ) : stock <= 5 ? (
              <span className="text-accent">{t('product.onlyLeft', { count: stock })}</span>
            ) : (
              <span className="text-primary/60">{t('product.inStock')}</span>
            )}
          </p>

          {/* الكمية + الإضافة في صف واحد حتى على الموبايل */}
          <div className="mt-6 flex gap-3">
            <div className="flex h-12 shrink-0 items-center border border-primary/20">
              <button
                type="button"
                aria-label={t('product.decrease')}
                disabled={quantity <= 1}
                onClick={() => setQuantity((q) => q - 1)}
                className="flex h-full w-10 items-center justify-center transition-colors hover:text-accent disabled:opacity-30"
              >
                <Minus size={16} strokeWidth={1.5} />
              </button>
              <span className="w-7 text-center text-sm" aria-live="polite">
                {quantity}
              </span>
              <button
                type="button"
                aria-label={t('product.increase')}
                disabled={quantity >= stock}
                onClick={() => setQuantity((q) => q + 1)}
                className="flex h-full w-10 items-center justify-center transition-colors hover:text-accent disabled:opacity-30"
              >
                <Plus size={16} strokeWidth={1.5} />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!inStock}
              className="h-12 min-w-0 flex-1 bg-primary px-4 text-xs font-medium uppercase tracking-[0.15em] text-secondary transition-colors duration-300 hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
            >
              {inStock ? t('product.addToBag') : t('product.unavailable')}
            </button>
          </div>

          {added && (
            <div role="status" className="mt-5 border-t border-primary/10 pt-5">
              <p className="flex items-center gap-2 text-sm">
                <Check size={16} strokeWidth={1.5} className="text-accent" />
                {t('product.added')}
              </p>
              <div className="mt-4 flex gap-3">
                <Link
                  to="/cart"
                  onClick={onClose}
                  className="flex h-12 flex-1 items-center justify-center bg-accent px-4 text-xs font-medium uppercase tracking-[0.15em] text-white transition-colors duration-300 hover:bg-primary sm:text-sm"
                >
                  {t('product.viewBagBtn')}
                </Link>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex h-12 flex-1 items-center justify-center border border-primary/20 px-4 text-xs font-medium uppercase tracking-[0.15em] transition-colors duration-300 hover:border-primary sm:text-sm"
                >
                  {t('product.continueShopping')}
                </button>
              </div>
            </div>
          )}

          <Link
            to={`/products/${product._id}`}
            onClick={onClose}
            className="mt-6 inline-block text-xs uppercase tracking-[0.2em] text-primary/70 underline underline-offset-4 transition-colors hover:text-accent"
          >
            {t('product.viewDetails')}
          </Link>
        </div>
      </div>
    </div>,
    document.body
  );
}
