import React, { useState } from "react";
import { Check, Sparkles, Zap, Crown, Rocket, X } from "lucide-react";

const defaultPackages = [
  {
    name: "Starter Pack",
    description: "Perfect for trying out CodePup",
    credits: 200,
    priceInRupees: 1000,
    isActive: true,
    icon: Sparkles,
    popular: false,
    features: [
      "100 AI credits",
      "Basic code generation",
      "Community support",
      "Standard processing speed",
    ],
  },
  {
    name: "Professional Pack",
    description: "For serious developers and teams",
    credits: 450,
    priceInRupees: 1999,
    isActive: true,
    icon: Crown,
    popular: false,
    features: [
      "1,200 AI credits",
      "Premium code generation",
      "24/7 Priority support",
      "Ultra-fast processing",
      "Advanced optimization",
      "Custom templates",
    ],
  },
  {
    name: "Advance Pack",
    description: "Maximum value for heavy usage",
    credits: 700,
    priceInRupees: 2999,
    isActive: true,
    icon: Rocket,
    popular: false,
    features: [
      "3,000 AI credits",
      "Unlimited code generation",
      "Dedicated support team",
      "Lightning-fast processing",
      "Custom AI models",
      "Team collaboration",
      "Analytics dashboard",
    ],
  },
];

interface PrizeModelProps {
  isOpen: boolean;
  onClose: () => void;
}

const PrizeModel: React.FC<PrizeModelProps> = ({ isOpen, onClose }) => {
  const [selectedPackage, setSelectedPackage] = useState<number | null>(null);
  const [isHovered, setIsHovered] = useState<number | null>(null);
  const [showComingSoon, setShowComingSoon] = useState(false);

  const handleSelectPackage = (index: number) => {
    setSelectedPackage(index);
  };

  const handleBuyClick = () => {
    setShowComingSoon(true);
    setTimeout(() => setShowComingSoon(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-7xl max-h-[90vh] overflow-y-auto bg-gradient-to-br from-blue-50 via-white to-purple-50 rounded-2xl shadow-2xl border border-gray-200">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-50 w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 transition-colors duration-200"
        >
          <X className="w-5 h-5 text-gray-600" />
        </button>

        {/* Background decorative elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-2xl">
          <div className="absolute -top-20 -right-20 w-40 h-40 bg-blue-200 rounded-full mix-blend-multiply filter blur-2xl opacity-30 animate-pulse"></div>
          <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-purple-200 rounded-full mix-blend-multiply filter blur-2xl opacity-30 animate-pulse animation-delay-2000"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-cyan-200 rounded-full mix-blend-multiply filter blur-2xl opacity-20 animate-pulse animation-delay-4000"></div>
        </div>

        <div className="relative z-10 p-8">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
              Choose Your Perfect Plan
            </h1>
            <p className="text-xl text-gray-700">
              Unlock the full potential of CodePup with our flexible pricing options
            </p>
          </div>

          {/* Pricing Cards Container */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {defaultPackages.map((pkg, index) => {
            const Icon = pkg.icon;
            const isSelected = selectedPackage === index;
            const isHoveredCard = isHovered === index;

            return (
              <div
                key={index}
                className="relative group"
                onMouseEnter={() => setIsHovered(index)}
                onMouseLeave={() => setIsHovered(null)}
              >
                {/* Popular Badge */}
                {pkg.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-20">
                    <span className="bg-gradient-to-r from-amber-400 to-orange-500 text-white text-xs font-bold px-4 py-1 rounded-full shadow-lg">
                      MOST POPULAR
                    </span>
                  </div>
                )}

                {/* Card */}
                <div
                  className={`
                    relative h-full p-6 rounded-2xl border transition-all duration-500 cursor-pointer
                    ${
                      isSelected
                        ? "bg-white/90 border-blue-400 shadow-[0_0_40px_rgba(59,130,246,0.4)] scale-105"
                        : isHoveredCard
                        ? "bg-white/80 border-blue-300 shadow-[0_0_30px_rgba(59,130,246,0.2)] scale-102"
                        : "bg-white/70 border-gray-300 shadow-xl"
                    }
                    backdrop-blur-xl backdrop-saturate-150
                  `}
                  onClick={() => handleSelectPackage(index)}
                >
                  {/* Glow effect on hover */}
                  {isHoveredCard && (
                    <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500/10 to-purple-500/10 blur-xl"></div>
                  )}

                  <div className="relative z-10">
                    {/* Icon */}
                    <div
                      className={`
                      w-14 h-14 rounded-xl flex items-center justify-center mb-4
                      ${
                        pkg.popular
                          ? "bg-gradient-to-br from-amber-400 to-orange-500"
                          : "bg-gradient-to-br from-blue-500 to-purple-500"
                      }
                    `}
                    >
                      <Icon className="w-8 h-8 text-white" />
                    </div>

                    {/* Package Name */}
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">
                      {pkg.name}
                    </h3>

                    {/* Description */}
                    <p className="text-gray-600 text-sm mb-4">
                      {pkg.description}
                    </p>

                    {/* Credits */}
                    <div className="mb-6">
                      <div className="flex items-baseline">
                        <span className="text-4xl font-bold text-gray-800">
                          ₹{pkg.priceInRupees}
                        </span>
                        <span className="text-gray-500 ml-2">/one-time</span>
                      </div>
                      <div className="mt-2 text-blue-600 font-semibold">
                        {pkg.credits.toLocaleString()} Credits
                      </div>
                    </div>

                    {/* Features */}
                    <div className="space-y-3 mb-6">
                      {pkg.features.map((feature, idx) => (
                        <div key={idx} className="flex items-start">
                          <Check className="w-5 h-5 text-blue-500 mr-2 flex-shrink-0 mt-0.5" />
                          <span className="text-gray-700 text-sm">
                            {feature}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Select Button */}
                    <button
                      onClick={handleBuyClick}
                      disabled
                      className="w-full py-3 px-4 rounded-xl font-semibold transition-all duration-300 bg-gray-200 text-gray-500 cursor-not-allowed border border-gray-300"
                    >
                      Coming Soon
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

          {/* Coming Soon Notification */}
          {showComingSoon && (
            <div className="mt-8 text-center animate-fadeIn">
              <div className="inline-flex items-center justify-center p-4 rounded-2xl bg-blue-50 border border-blue-200">
                <div className="text-blue-800 font-semibold">
                  🚀 Payment integration coming soon! Stay tuned.
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Export both the component and a hook for easy usage
export const usePrizeModal = () => {
  const [isOpen, setIsOpen] = useState(false);

  const openModal = () => setIsOpen(true);
  const closeModal = () => setIsOpen(false);

  return { isOpen, openModal, closeModal };
};

export default PrizeModel;

// Add these styles to your global CSS or styled-components
/*
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fadeIn {
  animation: fadeIn 0.5s ease-out;
}

.animation-delay-2000 {
  animation-delay: 2s;
}

.animation-delay-4000 {
  animation-delay: 4s;
}

.scale-102 {
  transform: scale(1.02);
}
*/

