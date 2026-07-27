'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { apiRequest } from '@/lib/api-client';
import {
  Leaf,
  Sparkles,
  ShieldCheck,
  Truck,
  Star,
  Clock,
  Thermometer,
  MapPin,
  ChevronRight,
  Plus,
  Minus,
  Check,
  ShoppingBag,
  ArrowLeft,
  RefreshCw,
  PackageCheck
} from 'lucide-react';

interface ProductDetail {
  id?: string;
  product_id?: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  weight?: string;
  weightOptions?: string[];
  rating?: number;
  reviews?: number | any[];
  reviewsCount?: number;
  freshnessScore?: number;
  harvestTime?: string;
  farm?: string;
  location?: string;
  tempLog?: string;
  description?: string;
  images?: string[];
  image?: string;
  tag?: string;
  stock?: number;
  bin_location?: string;
}

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const productId = (params?.id as string) || '';

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedImg, setSelectedImg] = useState<string>('');
  const [selectedWeight, setSelectedWeight] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [added, setAdded] = useState<boolean>(false);
  const { addToCart } = useCart();

  useEffect(() => {
    if (!productId) return;

    async function fetchProduct() {
      setLoading(true);
      try {
        // Try fetching single product first
        const res = await apiRequest<{ status: string; product?: ProductDetail; products?: ProductDetail[] }>(`/products/${productId}`).catch(() => null);
        let found: ProductDetail | null = res?.product || null;

        // Fallback: search in products list
        if (!found) {
          const listRes = await apiRequest<{ status: string; products: ProductDetail[] }>('/products').catch(() => null);
          if (listRes && Array.isArray(listRes.products)) {
            found = listRes.products.find(p => (p.product_id || p.id) === productId) || null;
          }
        }

        if (found) {
          const pId = found.product_id || found.id || productId;
          const pPrice = Number(found.price || 4.99);
          const origPrice = Number(found.originalPrice || (pPrice * 1.18).toFixed(2));
          const pImg = found.image || (found.images && found.images[0]) || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=80';
          const pWeight = found.weight || '500g Pack';
          const pImages = found.images && found.images.length > 0 ? found.images : [pImg];

          const fullProduct: ProductDetail = {
            ...found,
            id: pId,
            product_id: pId,
            name: found.name || 'Fresh Grocery Product',
            category: found.category || 'General Grocery',
            price: pPrice,
            originalPrice: origPrice,
            weight: pWeight,
            weightOptions: found.weightOptions || [pWeight, 'Standard Pack (1kg)', 'Bulk Family Pack'],
            rating: Number(found.rating || 4.8),
            reviewsCount: Number(found.reviewsCount || (typeof found.reviews === 'number' ? found.reviews : 120)),
            freshnessScore: Number(found.freshnessScore || 98),
            harvestTime: found.harvestTime || 'Fresh Farm Picked Today',
            farm: found.farm || 'SmartRetailX Verified Partner Farm',
            location: found.bin_location ? `Warehouse Location: ${found.bin_location}` : 'Micro-Hub Central',
            tempLog: found.tempLog || '2.8°C (Verified Cold Chain)',
            description: found.description || `Premium quality ${found.name || 'grocery product'}, freshly sourced and verified for optimal nutrition and maximum taste. Cold-chain log monitored from farm to hub.`,
            image: pImg,
            images: pImages
          };

          setProduct(fullProduct);
          setSelectedImg(pImg);
          setSelectedWeight(pWeight);
        } else {
          setProduct(null);
        }
      } catch (err) {
        console.warn('Error loading product details:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchProduct();
  }, [productId]);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(
      {
        id: product.id || productId,
        name: product.name,
        price: product.price,
        weight: selectedWeight || product.weight || '500g',
        image: selectedImg || product.image || '',
        freshnessScore: product.freshnessScore || 98,
        harvestTime: product.harvestTime || 'Fresh Harvest',
      },
      quantity
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center space-y-4">
        <RefreshCw className="w-8 h-8 animate-spin mx-auto text-[#004527]" />
        <p className="text-sm font-bold text-slate-600">Loading fresh product details...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center space-y-4">
        <div className="w-14 h-14 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center mx-auto">
          <PackageCheck className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-extrabold text-slate-900">Product Not Found</h2>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          Could not find SKU <strong className="font-mono">{productId}</strong> in the catalog.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#004527] text-white text-xs font-bold rounded-xl hover:bg-[#1b5e3b] transition-all"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Store Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Link href="/" className="hover:text-[#004527] font-medium">Store</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span>{product.category}</span>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-bold text-[#004527] truncate">{product.name}</span>
      </div>

      {/* Main Product Details Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 bg-white p-6 sm:p-10 rounded-3xl border border-slate-200 shadow-xs">
        
        {/* Left Col: Product Image & Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-4/3 rounded-2xl overflow-hidden bg-slate-50 border border-slate-200">
            <img
              src={selectedImg || product.image}
              alt={product.name}
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute top-4 left-4 bg-[#004527] text-white font-extrabold text-xs px-3.5 py-1.5 rounded-full flex items-center gap-1.5 shadow-md">
              <Sparkles className="w-3.5 h-3.5 text-[#aef2c4]" /> {product.freshnessScore}% Peak Freshness
            </div>
            {product.tag && (
              <div className="absolute top-4 right-4 bg-emerald-100 text-[#004527] border border-emerald-300 font-extrabold text-[11px] px-3 py-1 rounded-full">
                {product.tag}
              </div>
            )}
          </div>

          {product.images && product.images.length > 1 && (
            <div className="flex items-center gap-3">
              {product.images.map((img: string, idx: number) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImg(img)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                    selectedImg === img ? 'border-[#004527] ring-2 ring-[#004527]/20' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <img src={img} alt="Thumbnail" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Col: Product Information & Purchase Actions */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-slate-100 text-slate-700 font-mono">
                SKU: {product.id}
              </span>
              <div className="flex items-center gap-1 text-xs text-amber-500 font-extrabold">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span>{product.rating}</span>
                <span className="text-slate-400 font-normal">({product.reviewsCount} reviews)</span>
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-[#004527] tracking-tight mb-3">
              {product.name}
            </h1>

            <p className="text-xs text-slate-600 leading-relaxed mb-6">
              {product.description}
            </p>

            {/* Price Display Banner */}
            <div className="flex items-baseline gap-3 mb-6 p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200/80">
              <span className="text-3xl font-black font-mono text-[#004527]">
                ${product.price.toFixed(2)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <>
                  <span className="text-sm text-slate-400 line-through font-mono">
                    ${product.originalPrice.toFixed(2)}
                  </span>
                  <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full ml-auto border border-emerald-300">
                    Save ${(product.originalPrice - product.price).toFixed(2)}
                  </span>
                </>
              )}
            </div>

            {/* Micro-Hub Quality Logs */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-0.5">
                <span className="text-slate-400 font-bold block flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-emerald-700" /> Harvest & Source
                </span>
                <strong className="text-slate-800 text-[11px] font-mono block">{product.harvestTime}</strong>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-0.5">
                <span className="text-slate-400 font-bold block flex items-center gap-1">
                  <Thermometer className="w-3.5 h-3.5 text-sky-600" /> Cold Chain Status
                </span>
                <strong className="text-slate-800 text-[11px] font-mono block">{product.tempLog}</strong>
              </div>
            </div>

            {/* Pack Size Selector */}
            {product.weightOptions && product.weightOptions.length > 0 && (
              <div className="mb-6">
                <label className="block text-xs font-extrabold text-slate-700 mb-2">Pack Size / Option</label>
                <div className="flex flex-wrap gap-2">
                  {product.weightOptions.map((opt: string) => (
                    <button
                      key={opt}
                      onClick={() => setSelectedWeight(opt)}
                      className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                        selectedWeight === opt
                          ? 'border-[#004527] bg-emerald-50 text-[#004527] font-extrabold shadow-2xs'
                          : 'border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity Selector & Add to Cart */}
            <div className="flex items-center gap-4">
              <div className="flex items-center border border-slate-200 rounded-2xl bg-slate-50 p-1">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-2 text-slate-600 hover:bg-white rounded-xl transition-colors cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-extrabold font-mono text-[#004527]">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-2 text-slate-600 hover:bg-white rounded-lg transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                className={`flex-1 py-3.5 px-6 rounded-2xl font-extrabold text-xs flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer ${
                  added
                    ? 'bg-emerald-700 text-white'
                    : 'bg-[#004527] hover:bg-[#1b5e3b] text-white hover:shadow-lg'
                }`}
              >
                {added ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-300" /> Added to Cart!
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4 text-emerald-300" /> Add to Cart — ${(product.price * quantity).toFixed(2)}
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
            <span className="flex items-center gap-1.5 font-bold">
              <ShieldCheck className="w-4 h-4 text-emerald-600" /> 100% Freshness Guarantee
            </span>
            <span className="flex items-center gap-1.5 font-bold">
              <Truck className="w-4 h-4 text-sky-600" /> Express 30m Micro-Hub Dispatch
            </span>
          </div>
        </div>

      </div>

    </div>
  );
}
