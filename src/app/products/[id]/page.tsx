'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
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
  ArrowLeft
} from 'lucide-react';

const productsData: Record<string, any> = {
  'prod-1': {
    id: 'prod-1',
    name: 'Organic Hass Avocados (Pack of 4)',
    category: 'Organic Produce',
    price: 6.49,
    originalPrice: 7.99,
    weightOptions: ['Pack of 4 (600g)', 'Pack of 8 (1.2kg)', 'Bulk Crate (3kg)'],
    rating: 4.9,
    reviewsCount: 128,
    freshnessScore: 98,
    harvestTime: '4 hours ago (Today, 6:00 AM)',
    farm: 'Avocado Valley Organic Orchards',
    location: 'District 4 Micro-Region',
    tempLog: '3.2°C (Optimal Cold Chain)',
    description:
      'Hand-picked organic Hass avocados ripened naturally on the vine. Packed with heart-healthy monounsaturated fats, potassium, and vitamins. Ideal for guacamole, salads, or toast.',
    images: [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDFfrvGQnNr_8XJqXhW0Jlv1Fwab0DrOdz4-U54jXzetAIDPl8FJ0bxXWYEVqxpFtN2aYnujPFCXna-gRG7mcpa6N72vPrbWq8tZjtZUrAiJ5u7p86XPDqTaJ69J3ncgk65Ys9u720WW8dhVCaBhOZfjDXtpFu5MG2FlppdZglOmzFMEmGWCaMBCpCf_KQ1XOucABmXigHjE9m8lSA9klVUY0Drbv95O0O1Ig6Ixas5KSjxU4OCM3Z4ooaOaTuNouqUtLB7SBxzDB6N',
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBnVQcKc-FyHDveUxRQLU4vY-SHxP8LnHALZUovg9NgdU0tvJSBkYvYthKB6bW4ZwraaQomLSmNCpHpZ7X0xiqL0XaVuNUxcWYkSm8RI_gOYCS7eOUwy8zPJLn77StRGkcpLxNse0JWtfDMeziRUnp6PPHb3HvtDtCKamLNjBDzn7HG1wgfMtFjrkHep5vLaPmlc68ABRfDAi23aSNmJBabvekMIGS_wMzSqTgdp-wqC8z5SyFOOqjEc-Y1LLMfgiDqE_6mTfuNPW2E',
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDiirdTau3KzXTG3bp-BdcYS3YV72madIohO_Cll7IBxOcoBi_AeeaGvWAn2eWSC16GjFsGrPXPFI8k_yLmVMeol7B7BJ5JVjuyKZ2zfPG5n6KbYogKkReLjLKj-UIJ7HfDm0lk8gluQKLc-cGyH6nlAYaCa2FlsD6ACI5g2O5_oDrcpdFkQC5F2vowQCFHPH7Qhthk-W0geqqZHAbCfSQhyPCtVMnD0T1dBjlQb0d39QAvUHQTKx2Bi04jrfAKvhB-nbtfpWKMZXRk'
    ],
    reviews: [
      {
        user: 'Sarah M.',
        rating: 5,
        date: 'Yesterday',
        comment: 'Unbelievably fresh! Perfectly creamy and zero brown spots inside.'
      },
      {
        user: 'David K.',
        rating: 5,
        date: '2 days ago',
        comment: 'You can actually see the harvest log on the package. Best avocados in town.'
      }
    ]
  }
};

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = (params?.id as string) || 'prod-1';
  const product = productsData[id] || productsData['prod-1'];

  const [selectedImg, setSelectedImg] = useState(product.images[0]);
  const [selectedWeight, setSelectedWeight] = useState(product.weightOptions[0]);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const { addToCart } = useCart();

  const handleAddToCart = () => {
    addToCart(
      {
        id: product.id,
        name: product.name,
        price: product.price,
        weight: selectedWeight,
        image: product.images[0],
        freshnessScore: product.freshnessScore,
        harvestTime: product.harvestTime,
      },
      quantity
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Link href="/" className="hover:text-[#0f4c5c]">Store</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span>{product.category}</span>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-semibold text-[#0f4c5c]">{product.name}</span>
      </div>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 bg-white p-6 sm:p-10 rounded-3xl border border-slate-200/80 shadow-xs">
        
        {/* Left: Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-4/3 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
            <img
              src={selectedImg}
              alt={product.name}
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute top-4 left-4 bg-emerald-500 text-white font-bold text-xs px-3 py-1.5 rounded-full flex items-center gap-1 shadow-sm">
              <Sparkles className="w-3.5 h-3.5" /> {product.freshnessScore}% Peak Freshness
            </div>
          </div>

          <div className="flex items-center gap-3">
            {product.images.map((img: string, idx: number) => (
              <button
                key={idx}
                onClick={() => setSelectedImg(img)}
                className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${
                  selectedImg === img ? 'border-[#0f4c5c] ring-2 ring-[#0f4c5c]/20' : 'border-slate-200'
                }`}
              >
                <img src={img} alt="Thumbnail" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Right: Info & Actions */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-700">
                {product.category}
              </span>
              <div className="flex items-center gap-1 text-xs text-amber-500 font-bold">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span>{product.rating}</span>
                <span className="text-slate-400 font-normal">({product.reviewsCount} reviews)</span>
              </div>
            </div>

            <h1 className="text-3xl font-extrabold text-[#0f4c5c] tracking-tight mb-3">
              {product.name}
            </h1>

            <p className="text-xs text-slate-600 leading-relaxed mb-6">
              {product.description}
            </p>

            {/* Price Display */}
            <div className="flex items-baseline gap-3 mb-6 p-4 rounded-2xl bg-[#f8f9ff] border border-slate-200/80">
              <span className="text-3xl font-black text-[#0f4c5c]">
                ${product.price.toFixed(2)}
              </span>
              <span className="text-sm text-slate-400 line-through">
                ${product.originalPrice.toFixed(2)}
              </span>
              <span className="text-xs font-bold text-emerald-600 bg-emerald-100 px-2.5 py-1 rounded-full ml-auto">
                Save ${(product.originalPrice - product.price).toFixed(2)}
              </span>
            </div>

            {/* Micro-Hub Freshness Specs */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                <span className="text-slate-400 font-medium block flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-emerald-600" /> Harvest Log
                </span>
                <strong className="text-slate-800 text-[11px]">{product.harvestTime}</strong>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                <span className="text-slate-400 font-medium block flex items-center gap-1">
                  <Thermometer className="w-3.5 h-3.5 text-blue-600" /> Cold Chain Log
                </span>
                <strong className="text-slate-800 text-[11px]">{product.tempLog}</strong>
              </div>
            </div>

            {/* Weight Picker */}
            <div className="mb-6">
              <label className="block text-xs font-bold text-slate-700 mb-2">Select Pack Size</label>
              <div className="flex flex-wrap gap-2">
                {product.weightOptions.map((opt: string) => (
                  <button
                    key={opt}
                    onClick={() => setSelectedWeight(opt)}
                    className={`px-4 py-2 text-xs font-semibold rounded-xl border transition-all ${
                      selectedWeight === opt
                        ? 'border-[#0f4c5c] bg-[#0f4c5c]/5 text-[#0f4c5c] font-bold'
                        : 'border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity Selector & Add to Cart */}
            <div className="flex items-center gap-4">
              <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 p-1">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-2 text-slate-600 hover:bg-white rounded-lg transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-xs font-bold text-[#0f4c5c]">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-2 text-slate-600 hover:bg-white rounded-lg transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                className={`flex-1 py-3.5 px-6 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all ${
                  added
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#0f4c5c] hover:bg-[#093440] text-white hover:shadow-lg'
                }`}
              >
                {added ? (
                  <>
                    <Check className="w-4 h-4" /> Added to Cart!
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" /> Add to Cart — ${(product.price * quantity).toFixed(2)}
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" /> 100% Freshness Guarantee
            </span>
            <span className="flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-blue-600" /> Express 30m Micro-Hub Dispatch
            </span>
          </div>
        </div>

      </div>

      {/* Reviews Section */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
        <h3 className="text-xl font-bold text-[#0f4c5c] flex items-center gap-2">
          Verified Customer Reviews <span className="text-xs font-semibold text-slate-400">({product.reviews.length})</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {product.reviews.map((rev: any, i: number) => (
            <div key={i} className="p-4 bg-slate-50 rounded-2xl border border-slate-200/60">
              <div className="flex justify-between items-center mb-2">
                <span className="font-bold text-xs text-slate-800">{rev.user}</span>
                <span className="text-[11px] text-slate-400">{rev.date}</span>
              </div>
              <div className="flex items-center gap-1 text-amber-400 mb-2">
                {[...Array(rev.rating)].map((_, r) => (
                  <Star key={r} className="w-3.5 h-3.5 fill-amber-400" />
                ))}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
