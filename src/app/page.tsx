'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { apiRequest } from '@/lib/api-client';
import {
  Leaf,
  ShieldCheck,
  Truck,
  Sparkles,
  Search,
  Filter,
  Plus,
  Check,
  Star,
  Clock,
  TrendingUp,
  ArrowRight,
  Flame
} from 'lucide-react';

// Exact visually matched products and image URLs verified from UI screenshots and attached media
const products = [
  {
    id: 'prod-1',
    name: 'Artisanal Whole Grain Sourdough Loaf',
    category: 'Bakery',
    price: 5.99,
    originalPrice: 6.99,
    weight: '750g loaf',
    rating: 4.9,
    reviews: 312,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBw_PVuTZWXjNunTPnhgFXyeCCllk-UTBJLS_tSBbIGeS6un-Je03iplJ871q2UpUYWcvOVcNdx8vmQtDFFkeoeHyT0gqO2ouNjYUq9XCjK-OZWdK5EyAMu3LU96MDQJbwSjxPUcCQhaU5hsqJ96Sk4UCZUmVJGfuqldhpayASKge0txZjw5JHa5rpxDiJBqOp_H1qf6mqVVyFcWxSFmSYO_Tn7enVtUmV444oXrcSSuaLwXKAKcLEGCzOo0LwqsC5XktwAL3x1wOqS',
    freshnessScore: 99,
    harvestTime: 'Baked at 6:00 AM',
    tag: 'Fresh Bakery',
  },
  {
    id: 'prod-2',
    name: 'Vine-Ripened Heirloom Tomatoes',
    category: 'Organic Produce',
    price: 3.99,
    originalPrice: 4.59,
    weight: '500g bowl',
    rating: 4.8,
    reviews: 84,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBeKDZO8DGQHN2UO1PcqucO4FLeWVZClUrLMgX6VdHMKv-XFOOlYMe3Fzup6Em4yOw74CoRDshB6-5w89e5nxDUBNN7DlS8N5BUTJMhYShauKr5saUtVJGkVe5qcVElpCcNzERMGyABRV88y2Kpp9uGZ6gN43FXYKAGpDqc4e5fwQje8yoiqPg7qVDJBy51pSJI_lAVLFy5B_DaIReRCQYE00x1N2NdOXH_sE2QBUTszSdMG1thMvnAWX1rnSyKSnOpdzlT2TAVxiqV',
    freshnessScore: 97,
    harvestTime: 'Harvested Today',
    tag: 'Pesticide-Free',
  },
  {
    id: 'prod-3',
    name: 'Fresh Atlantic Salmon Fillets on Ice',
    category: 'Meat & Seafood',
    price: 14.99,
    originalPrice: 16.99,
    weight: '500g (3 Fillets)',
    rating: 4.95,
    reviews: 165,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCwbaJ3TnLxkVK1piVNE2J4-MHH8pvhSFCeVILcqhy5aBcTidBljF_NxUEA6zsyqn0KKBHi9jgQH51ZnfMzcEtdu9Chz-P2d96I8BNUnIYNQNln4FwLSPn8dDp-5dvaWSl2YRv5MeGBTRQdosQNdyCGkpYCDaPkL462DmdIZqK8ffYlEatvCTEaWy_8fK2dJ-8ORU5TitY9mJo9iR0Jk4GMQmeood3WbZQdcjSc9BuUjeipYR1kmTiai07ZJlUZawOzuDnfoOSE2jHK',
    freshnessScore: 99,
    harvestTime: 'Ice Packed Today',
    tag: 'Wild Caught',
  },
  {
    id: 'prod-15',
    name: 'Pro13 Roasted Whole Coffee Beans',
    category: 'Organic Produce',
    price: 12.99,
    originalPrice: 14.99,
    weight: '500g Burlap Sack',
    rating: 4.98,
    reviews: 245,
    image: '/coffee_beans.jpg',
    freshnessScore: 100,
    harvestTime: 'Fresh Micro-Roasted',
    tag: 'Artisan Coffee (Pro13)',
  },
  {
    id: 'prod-16',
    name: 'Farm Fresh Organic Strawberries Crate',
    category: 'Organic Produce',
    price: 8.99,
    originalPrice: 10.49,
    weight: '1.2kg Wooden Crate',
    rating: 5.0,
    reviews: 310,
    image: '/strawberries_crate.jpg',
    freshnessScore: 99,
    harvestTime: 'Picked 2h ago',
    tag: 'SmartRetailX Harvest',
  },
  {
    id: 'prod-17',
    name: 'Fresh Organic Black Concord Grapes',
    category: 'Organic Produce',
    price: 5.49,
    originalPrice: 6.49,
    weight: '600g Bunch',
    rating: 4.92,
    reviews: 178,
    image: '/concord_grapes.jpg',
    freshnessScore: 98,
    harvestTime: 'Picked Today',
    tag: 'Peak Sweetness',
  },
  {
    id: 'prod-4',
    name: 'Organic Hass Avocados (Pack of 4)',
    category: 'Organic Produce',
    price: 6.49,
    originalPrice: 7.99,
    weight: '600g',
    rating: 4.9,
    reviews: 128,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDnIAZfP_xJNGpNS37SNsDqMVCD76vKVEokM13Oa1b9FK_ekBK8ouY6TPxflOeLaKjw3u47s03v3HCLo50E1BT-fJNb-A_bqCqMiw_4xbNwc9RdhLRP2Rz0tcI8gukSH9tIIGxAbKXde1o_HOEEpi8Vq-rApCopxhNx3YKNns4DA4ku-vfbP7GarEJBc0geSLMYp3i0bGvv0c4LUtiRZ7RW20fI40c2Rn9zHGAiaN-uDT8Ml6CKvGGZLcbHpsIFoqAlupJ41wyhz9dd',
    freshnessScore: 98,
    harvestTime: 'Picked 4h ago',
    tag: 'Top Pick',
  },
  {
    id: 'prod-5',
    name: 'Cold-Pressed Green Detox Juice',
    category: 'Cold-Pressed Juices',
    price: 5.49,
    originalPrice: 6.29,
    weight: '500ml bottle',
    rating: 4.9,
    reviews: 156,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD4qdYxQyKeuSdm7eKe9phVDaYp8DKvinbuz5_kLVTLIle8bifGwfDBnnIbPp4uE_3HfGKqBU_Y871efAE9fj6T6SJqoRi-HHX9etTt5xeITXIcit0-yLBa4k2XrnulYyJe53-sZltsta3Hvuc3aheyS-YIff1ax4prrtWFjxja7otXhecmGowC5SoTwV3F3nyuh_49mD8oUaGE4mRrDidDLj3KbwfV0QlmbSaPLn8WVnPKrW01WyB4qudohVCeRIim3jyfJFqDhAyQ',
    freshnessScore: 100,
    harvestTime: 'Pressed this AM',
    tag: 'Raw & Unpasteurized',
  },
  {
    id: 'prod-6',
    name: 'Organic Red Gala Apples',
    category: 'Organic Produce',
    price: 5.99,
    originalPrice: 6.99,
    weight: '1kg bag',
    rating: 4.95,
    reviews: 182,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBnVQcKc-FyHDveUxRQLU4vY-SHxP8LnHALZUovg9NgdU0tvJSBkYvYthKB6bW4ZwraaQomLSmNCpHpZ7X0xiqL0XaVuNUxcWYkSm8RI_gOYCS7eOUwy8zPJLn77StRGkcpLxNse0JWtfDMeziRUnp6PPHb3HvtDtCKamLNjBDzn7HG1wgfMtFjrkHep5vLaPmlc68ABRfDAi23aSNmJBabvekMIGS_wMzSqTgdp-wqC8z5SyFOOqjEc-Y1LLMfgiDqE_6mTfuNPW2E',
    freshnessScore: 99,
    harvestTime: 'Picked Yesterday',
    tag: 'Orchard Fresh',
  },
  {
    id: 'prod-7',
    name: 'Vibrant Organic Carrots with Green Tops',
    category: 'Organic Produce',
    price: 2.99,
    originalPrice: 3.49,
    weight: '750g bunch',
    rating: 4.88,
    reviews: 114,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD6JjIdyuIwvZC-GucC5n4EoazQM3HSmaR7zj3YPQ87iHCIVConAmq3vuuUdlOE-zpE7wz5mA33v25AD6O_bKRWSWK32rJ3CpK681NOTD-dbKrfOEPoXZk5eC7Lh0UBngKxMugx-07xtHLq8xRetE7Br2ih1RjwrnBevh-y_W-HONRnQdegNFF4mGGipKl-5uA0hW_ASFrIFNqU9xjQpiHmLLjt4ropHr14XL0qPzQ5Ck0qT4oN84heZeu5tVshoOb0uuVNK0w5Nder',
    freshnessScore: 98,
    harvestTime: 'Pulled Today 5 AM',
    tag: 'Lush Greens Included',
  },
  {
    id: 'prod-8',
    name: 'Carton of Large Organic Brown Eggs',
    category: 'Dairy & Eggs',
    price: 4.79,
    originalPrice: 5.29,
    weight: 'Dozen (12 pcs)',
    rating: 4.93,
    reviews: 230,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAk4E15cf9QEU6tG1kmVruunPC_XNB6BvxhcZI50-p4ICF-sIbsTMh1ElYeUOwSG8RmijO5wlofrf9ExAVcY31m3SvBnmqn9wo23pbQPMt_ei23SUxU3tgr57l0TFGzaugkGkiY6IIh_WR3NH5B55eWOpzeLf2yqm6rcMh9OFaTL5f0YsYaa7GJzgLSMoph0JcdKTGmBuXzQGcKN9f1iEHFrV7R2cAktEGFMGqVvR4KnnCaZarADiv3BGBS-KXPqMOWOzBTShmTm31u',
    freshnessScore: 98,
    harvestTime: 'Collected Yesterday',
    tag: 'Free Range',
  },
  {
    id: 'prod-9',
    name: 'Dew-Covered Organic Kale & Heirloom Basket',
    category: 'Organic Produce',
    price: 4.49,
    originalPrice: 5.19,
    weight: '1 Basket',
    rating: 4.89,
    reviews: 92,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBBGdjix5P2locaNCxpbeWW1WBaIHlD0fy8lg8FX9nvEEJ5srY43SuH4mW0Kevjbu-HMJVc4sefK0Ew56Kau0ok6-I98hjOKaNP42De5PKI3q8mXY2vw76K5u1cdJ1ygOjj0Ow64WRgBfiWyzDqLo-Scz8GBxB5RDAksc87l2LtODMHEx92bo9RDy8jXbzA1bjUOwjTW7W3zOk6CLEpblBgh7hj59QMGKPd5n8PAzggutP3MmDnkWnCOM0q2RP_bxrPaslK7FevdaTk',
    freshnessScore: 99,
    harvestTime: 'Harvested Today',
    tag: 'Superfood Basket',
  },
  {
    id: 'prod-10',
    name: 'Pristine Cold-Pressed Artisanal Fresh Milk',
    category: 'Dairy & Eggs',
    price: 3.99,
    originalPrice: 4.49,
    weight: '1 Liter Glass Bottle',
    rating: 4.94,
    reviews: 215,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB8JfWsqpL_wTDi-HF3UuKXWQ21vpsR0N_CcupL9ShIKnsB5v4dB9aky8x4skMb9dSfxp7TAc5B_zsCsZ1j_Ecxh6e6_TdIBzWe5yDaDdwEmj7rshDeWY5h9Q42nDFCvoX97uOvnyWC0h9hN_rYt99tPY-aaFzC7OsrNwltPG1xobw4IMjXaQr9Iahzy9lwDc7jmxC15V37wHMOWDxxqAF63bMoFHYtMH2GdmYCndgC93-cogNUKg0CUi_2BkS8mqJD7R0EZBhMshre',
    freshnessScore: 99,
    harvestTime: 'Bottled This AM',
    tag: 'Cold-Chain Monitored',
  },
  {
    id: 'prod-11',
    name: 'Aged Artisanal Sharp White Cheddar & Honey',
    category: 'Dairy & Eggs',
    price: 7.49,
    originalPrice: 8.99,
    weight: '350g Block',
    rating: 4.97,
    reviews: 148,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBFQeoClHFJubpr0yIg7prwXRR3Bkwgt_LFqzw42wNwjgnyjMpkUWkHu5dX_wlmUMgFM6jqAQlSwHdxWGEkk1H6PdDy7NFqSKAJlucJd7hux7c6gIcrkMxM1L3JZVN19PeMrY9QQuzRQ1GBI3EcLB-y78qLQjSFaCA6vHFhcYMeAtz7dBl7P35lf8siMaxD9I2NdpW334Eb7h3fivOU5vXQ0P38ZJaMNiq86NhYoEw-S1SIw2HEUuN9R__OcCZPQA0xHyc7bCti5WcI',
    freshnessScore: 98,
    harvestTime: 'Aged 12 Months',
    tag: 'Artisan Gourmet',
  },
  {
    id: 'prod-12',
    name: 'Jar of Raw Organic Almond Butter',
    category: 'Organic Produce',
    price: 8.99,
    originalPrice: 10.49,
    weight: '400g Jar',
    rating: 4.92,
    reviews: 110,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAStvOCAudKeT4x8R5wBBjEEe-sBuVpTR56f9ibEjHpluknRQN2D4h2et8Y4MInuzh_zpto6H-rK_Df1hmjX-5F8cVVvRKRiNVKMQenF26a9uRbhtLtr5TA1Axq_KEYQ97jEIPgFampNYoOrNTpsrLRGxRWCYQTFF2fLTSEUpA-8Na3Avzv-jvLT8QO2EoLNYv6p3E5m6MrGlD50wv_idQ0ytPc7_FbToTz_FfnWWr6Nz4Yh2kApYsIo8xuHldJMfcX8vk4pbb-PqAe',
    freshnessScore: 99,
    harvestTime: 'Fresh Ground',
    tag: 'Zero Additives',
  },
  {
    id: 'prod-13',
    name: 'Pure Golden Wildflower Honey',
    category: 'Organic Produce',
    price: 6.99,
    originalPrice: 7.99,
    weight: '500g Jar',
    rating: 4.98,
    reviews: 260,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAVAKHzTYVo8DZTA5p935cN-EK9jMaBt4hoB2vFtUQZ_cSt7FwVYSCjUAue36MijxZBIdpbnsdoZ57733EOIDL3yi5rt0YK6wBWiqkVV1rOVq6AgeAauoNbuwUn98CgcGgnKvza9wkQxGOQPlS62N6V-pJLHnr0DVcVZylILOnm5QEB-7E_KD3otOXq1BjEMXQOz9qX_bGnEoSse48REMu3VMHOnexwr2Uwop8YFP66xK0BHApOGISV1fvUnxvV6qZOe4D4zPy-PnHT',
    freshnessScore: 100,
    harvestTime: '100% Unfiltered',
    tag: 'Raw Apiary',
  }
];

const categories = [
  'All Fresh Items',
  'Organic Produce',
  'Dairy & Eggs',
  'Cold-Pressed Juices',
  'Bakery',
  'Meat & Seafood'
];

export default function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState('All Fresh Items');
  const [addedIds, setAddedIds] = useState<string[]>([]);
  const [productList, setProductList] = useState<typeof products>(products);
  const { addToCart } = useCart();

  useEffect(() => {
    async function loadLiveProducts() {
      try {
        const data = await apiRequest<{ status: string; products: any[] }>('/products');
        if (data && Array.isArray(data.products) && data.products.length > 0) {
          setProductList(data.products);
        }
      } catch (err) {
        console.warn('Using static products fallback:', err);
      }
    }
    loadLiveProducts();
  }, []);

  const handleAdd = (product: typeof products[0]) => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      weight: product.weight,
      image: product.image,
      freshnessScore: product.freshnessScore,
      harvestTime: product.harvestTime,
    });
    setAddedIds((prev) => [...prev, product.id]);
    setTimeout(() => {
      setAddedIds((prev) => prev.filter((id) => id !== product.id));
    }, 1500);
  };



  const filteredProducts =
    selectedCategory === 'All Fresh Items'
      ? productList
      : productList.filter((p) => p.category === selectedCategory);

  return (
    <div className="space-y-12 pb-16">
      
      {/* HERO BANNER SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#0f4c5c] via-[#115d70] to-[#3a86ff] text-white py-16 px-4 sm:px-6 lg:px-8 shadow-md">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-400/30">
              <Sparkles className="w-4 h-4" /> AI-Driven Ultra Freshness Protocol
            </div>
            
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-tight">
              Farm-Fresh Produce <br />
              <span className="text-emerald-300 font-extrabold">Delivered at Peak Quality</span>
            </h1>

            <p className="text-slate-200 text-sm sm:text-base max-w-xl leading-relaxed">
              Every item is tracked from harvest to door with continuous IoT cold-chain temperature control. Enjoy 100% freshness guaranteed or instant refund.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="#catalogue"
                className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-6 py-3 rounded-full text-sm shadow-lg transition-all flex items-center gap-2"
              >
                Explore Fresh Produce <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/orders"
                className="bg-white/10 hover:bg-white/20 text-white border border-white/30 font-semibold px-6 py-3 rounded-full text-sm transition-all"
              >
                Track Active Order
              </Link>
            </div>

            {/* Live Stats */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/15 max-w-md">
              <div>
                <span className="text-2xl font-black text-white block">99.4%</span>
                <span className="text-xs text-slate-300">Avg Freshness Index</span>
              </div>
              <div>
                <span className="text-2xl font-black text-white block">&lt; 30m</span>
                <span className="text-xs text-slate-300">Micro-Hub Delivery</span>
              </div>
              <div>
                <span className="text-2xl font-black text-white block">2° - 4°C</span>
                <span className="text-xs text-slate-300">Controlled Logistics</span>
              </div>
            </div>
          </div>

          {/* Hero Visual Card */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-md bg-white/10 backdrop-blur-xl border border-white/20 p-6 rounded-3xl shadow-2xl text-white">
              <div className="flex justify-between items-start mb-4">
                <span className="bg-emerald-500 text-white text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                  Live Dispatch Stream
                </span>
                <span className="text-xs text-emerald-300 font-mono flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span> Live IoT Sync
                </span>
              </div>

              <div className="relative aspect-video rounded-2xl overflow-hidden mb-4 border border-white/20 shadow-inner">
                <img
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDnIAZfP_xJNGpNS37SNsDqMVCD76vKVEokM13Oa1b9FK_ekBK8ouY6TPxflOeLaKjw3u47s03v3HCLo50E1BT-fJNb-A_bqCqMiw_4xbNwc9RdhLRP2Rz0tcI8gukSH9tIIGxAbKXde1o_HOEEpi8Vq-rApCopxhNx3YKNns4DA4ku-vfbP7GarEJBc0geSLMYp3i0bGvv0c4LUtiRZ7RW20fI40c2Rn9zHGAiaN-uDT8Ml6CKvGGZLcbHpsIFoqAlupJ41wyhz9dd"
                  alt="Organic Avocado Fresh Harvest"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute bottom-2 left-2 bg-slate-900/80 backdrop-blur-md px-3 py-1 rounded-lg text-xs font-mono text-emerald-300">
                  Temp: 3.2°C | Humidity: 85%
                </div>
              </div>

              <div className="flex justify-between items-center text-xs text-slate-200">
                <div>
                  <p className="font-semibold text-white">Batch #SRX-8842</p>
                  <p className="text-[11px]">Avocado Valley Farm, District 4</p>
                </div>
                <span className="font-bold text-emerald-300 text-sm">98.9% Fresh</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* CATEGORIES & CATALOGUE SECTION */}
      <section id="catalogue" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Category Filters */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-[#0f4c5c] flex items-center gap-2">
              <Leaf className="w-6 h-6 text-emerald-600" /> Peak Freshness Products ({filteredProducts.length})
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Directly sourced from verified local farms and artisan producers
            </p>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 text-xs font-bold rounded-full whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? 'bg-[#0f4c5c] text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Product Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => {
            const isAdded = addedIds.includes(product.id);
            return (
              <div
                key={product.id}
                className="bg-white rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col group"
              >
                {/* Image & Tags Header */}
                <div className="relative aspect-4/3 bg-slate-100 overflow-hidden">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  
                  {/* Tag Pill */}
                  <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md text-[#0f4c5c] font-bold text-[11px] px-3 py-1 rounded-full shadow-xs">
                    {product.tag}
                  </div>

                  {/* Weight Pill */}
                  <div className="absolute bottom-2 right-2 bg-slate-900/75 backdrop-blur-md text-emerald-300 font-bold text-[11px] px-3 py-1 rounded-xl">
                    {product.weight}
                  </div>
                </div>


                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-1 text-xs text-amber-500 font-semibold mb-1">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>{product.rating}</span>
                      <span className="text-slate-400">({product.reviews} reviews)</span>
                    </div>

                    <Link
                      href={`/products/${product.id}`}
                      className="text-base font-bold text-[#0f4c5c] hover:text-[#3a86ff] transition-colors line-clamp-1 block mb-2"
                    >
                      {product.name}
                    </Link>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between mt-3">
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-xl font-extrabold text-[#004527]">
                          ${Number(product.price || 0).toFixed(2)}
                        </span>
                        <span className="text-xs text-slate-400 line-through">
                          ${Number(product.originalPrice || (product.price || 0) * 1.15).toFixed(2)}
                        </span>
                      </div>
                      <span className="text-[10px] text-emerald-600 font-bold block">
                        Cold Chain Monitored
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/products/${product.id}`}
                        className="px-3 py-2 text-xs font-semibold text-slate-600 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                      >
                        Details
                      </Link>

                      <button
                        onClick={() => handleAdd(product)}
                        className={`p-2.5 rounded-xl text-white font-bold transition-all shadow-xs flex items-center justify-center cursor-pointer ${
                          isAdded
                            ? 'bg-emerald-600 scale-95'
                            : 'bg-[#004527] hover:bg-[#1b5e3b] hover:scale-105'
                        }`}
                      >
                        {isAdded ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                </div>

              </div>
            );
          })}
        </div>

      </section>

      {/* PROMO / ASSURANCE BANNER */}
      <section id="freshness" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-emerald-600 to-[#0f4c5c] rounded-3xl p-8 sm:p-12 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-4 max-w-xl">
            <span className="bg-white/20 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
              SmartRetailX Quality Guarantee
            </span>
            <h3 className="text-3xl font-extrabold">Not 100% Fresh? Get 100% Refund instantly.</h3>
            <p className="text-sm text-slate-100 leading-relaxed">
              Our IoT sensors track humidity, temperature, and transit vibration every 3 seconds. If any item falls below our strict 95% freshness score threshold, you automatically receive instant credit.
            </p>
          </div>
          <Link
            href="/cart"
            className="bg-white text-[#0f4c5c] font-extrabold px-8 py-4 rounded-full shadow-lg hover:bg-slate-100 transition-all whitespace-nowrap text-sm"
          >
            Start Fresh Shopping Now
          </Link>
        </div>
      </section>

    </div>
  );
}
