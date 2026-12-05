import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, Share, StyleSheet, View } from 'react-native';

import type { RelatedItem } from '@/api/basket/basket';
import { resolveImage, toProductView } from '@/data/products';
import { useBasket } from '@/providers/basket-provider';
import { variantLabel } from '@/utils/basket-price';
import { useWishlist } from '@/providers/wishlist-provider';
import type { Product } from '@/types/product';
import { displayedPrice } from '@/utils/deal';
import { notifyError } from '@/utils/notify';
import { getSizeOptions, isSameSize } from '@/utils/size';

import { ProductBottomBar } from './ProductBottomBar';
import { ProductCarCompatibility } from './ProductCarCompatibility';
import { ProductConditionCard } from './ProductConditionCard';
import { ProductGallery } from './ProductGallery';
import { ProductHeader } from './ProductHeader';
import { ProductInfoSections } from './ProductInfoSections';
import { ProductPriceCard } from './ProductPriceCard';
import { ProductRelated } from './ProductRelated';
import { ProductReviews } from './ProductReviews';
import { ProductSizeSelector } from './ProductSizeSelector';
import { ProductTopBar } from './ProductTopBar';
import { ProductTrustCards } from './ProductTrustCards';
import { ProductVariantPicker } from './ProductVariantPicker';
import { RelatedItemsSheet } from './RelatedItemsSheet';
import { recordViewedProduct } from './recently-viewed';

/** The full product page for a loaded product: owns the selected variant and the basket/wishlist actions. */
export function ProductDetailView({ product }: { product: Product }) {
  const { addToBasket, items } = useBasket();
  const { wishlistMember, toggleWishlist } = useWishlist();
  const view = toProductView(product);

  const variants = product.actualVariants ?? [];
  // A variant must be picked before adding to the basket; default to the first so most products need no extra tap.
  const [variantId, setVariantId] = useState<string | undefined>(() => (variants[0] ? variants[0].id ?? variants[0].title : undefined));
  const variant = variants.find((v) => (v.id ?? v.title) === variantId);
  const sizeOptions = getSizeOptions(product);
  const [size, setSize] = useState<string | undefined>();
  const [sizeError, setSizeError] = useState(false);
  const [related, setRelated] = useState<RelatedItem[]>([]);

  // The customer opened this product: remember it (the last 5 are kept on the device).
  const { id: productId, slug: productSlug } = product;
  const viewName = view.name;
  const viewBrand = view.brand;
  const viewImage = view.image;
  useEffect(() => {
    if (!productSlug) return;
    recordViewedProduct({ id: productId, slug: productSlug, name: viewName, brand: viewBrand, image: viewImage });
  }, [productId, productSlug, viewName, viewBrand, viewImage]);

  const productPhotos = (product.photos ?? []).map((p) => resolveImage(p.url)).filter((u): u is string => !!u);
  // The selected variant's photo takes the first slot instead of being appended; variants aren't listed on their own.
  const variantImage = resolveImage(variant?.image);
  const photos = variantImage ? [variantImage, ...productPhotos.filter((url) => url !== variantImage)] : productPhotos;

  // The deal price while a deal is live (actualPrice stays the normal price), else the normal price.
  const shown = displayedPrice(product, variant);
  const price = shown.price || undefined;
  const oldPrice = shown.wasPrice > 0 ? shown.wasPrice : undefined;
  // Customers see the store's own reviews, not the retailer's rating.
  const reviewCount = product.totalRates ?? 0;
  const reviewAverage = reviewCount > 0 ? (product.productRate ?? 0) / reviewCount : 0;
  const unavailable = product.isAvailable === false;

  // A product with variants can't be bought until the customer has picked one.
  const needsVariant = variants.length > 0 && !variant;
  const addToCart = async () => {
    if (needsVariant) {
      notifyError('Veuillez choisir une option avant de continuer.', 'Option requise');
      return false;
    }
    if (sizeOptions.length > 0 && !size) {
      setSizeError(true);
      notifyError('Veuillez choisir une taille avant de continuer.', 'Taille requise');
      return false;
    }
    const { added, relatedItems } = await addToBasket(product.id, { quantity: 1, variant, size });
    return { added, relatedItems };
  };
  // Already in the basket with this option and size: the button says so and opens the basket instead.
  const inBasket = items.some(
    (i) => i.product.id === product.id && variantLabel(i.variant) === (variant?.title ?? null) && isSameSize(i.size, size),
  );
  const [adding, setAdding] = useState(false);
  const onAddToCart = async () => {
    if (inBasket) {
      router.navigate('/panier');
      return;
    }
    if (adding) return;
    setAdding(true);
    try {
      const result = await addToCart();
      if (result && result.added && result.relatedItems.length > 0) setRelated(result.relatedItems);
    } finally {
      setAdding(false);
    }
  };
  const buyNow = async () => {
    // Already in the basket: go to it without adding it again.
    if (inBasket) {
      router.navigate('/panier');
      return;
    }
    if (adding) return;
    setAdding(true);
    try {
      const result = await addToCart();
      if (!result) return;
      router.navigate('/panier');
    } finally {
      setAdding(false);
    }
  };

  return (
    <View style={styles.flex}>
      <ProductTopBar onShare={() => Share.share({ message: view.name }).catch(() => {})} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ProductHeader brand={product.brand} sku={product.uid} title={view.name} rating={reviewAverage} />
        <ProductGallery
          photos={photos}
          activePhoto={variantImage}
          favorite={wishlistMember.has(product.id)}
          onToggleFavorite={() => toggleWishlist({ id: product.id, '@id': product['@id'] })}
        />
        {variants.length > 0 ? (
          <ProductVariantPicker variants={variants} selectedId={variantId} onSelect={setVariantId} />
        ) : null}
        {sizeOptions.length > 0 ? (
          <ProductSizeSelector
            options={sizeOptions}
            sizeType={product.sizeType}
            selected={size}
            error={sizeError}
            onSelect={(value) => {
              setSize(value);
              setSizeError(false);
            }}
          />
        ) : null}
        <ProductPriceCard price={price} oldPrice={oldPrice} available={!unavailable} deal={product.deal} extendedWarranty={product.extendedWarranty} />
        <ProductCarCompatibility compatibilities={product.carCompatibilities} />
        {/* The admin turns the condition chart on per product. */}
        {product.showConditionChart === true && view.condition ? <ProductConditionCard condition={view.condition} /> : null}
        <ProductTrustCards acceptReturn={product.acceptReturn} condition={view.condition} extendedWarranty={product.extendedWarranty} />
        <ProductInfoSections product={product} />
        <ProductRelated productId={product.id} category={product.category?.title} />
        <ProductReviews productUid={product.uid} average={reviewAverage} count={reviewCount} />
      </ScrollView>
      <ProductBottomBar price={price} disabled={unavailable} inBasket={inBasket} adding={adding} onAddToCart={onAddToCart} onBuyNow={buyNow} />
      <RelatedItemsSheet productTitle={product.title} items={related} onClose={() => setRelated([])} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingBottom: 24, gap: 16 },
});
