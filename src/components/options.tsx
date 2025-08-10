import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Palette,
  Layers,
  Loader2,
  ArrowRight,
  Database
} from 'lucide-react';

// Add CSS for shimmer animation
const shimmerStyle = `
  @keyframes shimmer {
    0% { background-position: 100% 0; }
    100% { background-position: -100% 0; }
  }
`;

interface ProjectTypeSelectorProps {
  onProjectTypeSelect: (projectType: 'frontend' | 'fullstack') => Promise<void>;
  isLoading: boolean;
  hasPrompt?: boolean;
}

const ProjectTypeSelector: React.FC<ProjectTypeSelectorProps> = ({
  onProjectTypeSelect,
  isLoading,
  hasPrompt = false,
}) => {
  const [selectedType, setSelectedType] = useState<'frontend' | 'fullstack' | null>(null);

  const handleTypeSelect = async (type: 'frontend' | 'fullstack') => {
  setSelectedType(type);
  await onProjectTypeSelect(type);
};

  const projectTypes = [
    {
      id: 'frontend' as const,
      title: 'Simple Website',
      description: 'Perfect for portfolios, landing pages, blogs, and informational websites',
      icon: Palette,
      features: [
        'Personal portfolio sites',
        'Company landing pages',
        'Blogs and content sites',
        'Brochure websites',
        'Photo galleries'
      ],
      // Classy neutral colors matching your theme
      borderColor: 'border-neutral-700/50',
      bgColor: 'bg-neutral-900/50',
      textColor: 'text-neutral-300',
      hoverColor: 'hover:bg-neutral-800/50',
      accentColor: 'text-white',
      scope: 'frontend'
    },
    {
      id: 'fullstack' as const,
      title: 'Interactive Website with Database',
      description: 'Complete solution for websites that need user accounts and data storage',
      icon: Layers,
      features: [
        'Online stores and e-commerce',
        'Booking and reservation systems',
        'Customer accounts and profiles',
        'Online learning platforms',
        'Content management systems'
      ],
      // Classy neutral colors matching your theme
      borderColor: 'border-neutral-700/50',
      bgColor: 'bg-neutral-900/50',
      textColor: 'text-neutral-300',
      hoverColor: 'hover:bg-neutral-800/50',
      accentColor: 'text-white',
      scope: 'fullstack'
    }
  ];

  return (
    <div className="w-full max-w-4xl mx-auto px-6">
      <style>{shimmerStyle}</style>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center mb-8"
      >
        <h2 className="text-3xl font-bold text-white mb-4">
          Choose Your Project Type
        </h2>
        <p className="text-neutral-400 text-lg max-w-2xl mx-auto">
          {hasPrompt 
            ? "Select the type of project you'd like to create based on your requirements"
            : "First, select the type of project you'd like to create. You'll enter details later."}
        </p>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        {projectTypes.map((type, index) => {
          const Icon = type.icon;
          const isSelected = selectedType === type.id;
          const isOtherSelected = selectedType && selectedType !== type.id;
          
          return (
            <motion.div
              key={type.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className={`relative overflow-hidden   transition-all duration-300 h-[420px] w-full ${
                isOtherSelected ? 'opacity-50 scale-95' : 'opacity-100 scale-100'
              }`}
            >
              <motion.button
                onClick={() => handleTypeSelect(type.id)}
                disabled={isLoading}
                className={`w-full h-full p-6 border ${type.borderColor} bg-gradient-to-br ${
                  type.id === 'frontend' 
                    ? 'from-amber-900/40 via-orange-800/20 to-neutral-900/60' 
                    : 'from-amber-900/40 via-purple-900/20 to-neutral-900/60'
                } ${type.hoverColor} backdrop-blur-sm transition-all duration-300 text-left group relative rounded-xl
                  ${isSelected ? 'ring-2 ring-amber-500 shadow-lg shadow-amber-500/20' : ''}
                  ${isLoading ? 'cursor-not-allowed' : `cursor-pointer hover:scale-[1.03] hover:shadow-xl hover:border-opacity-70 ${
                    type.id === 'frontend' 
                      ? 'hover:border-amber-500/60 hover:shadow-amber-900/30' 
                      : 'hover:border-amber-500/60 hover:shadow-purple-900/30'
                  } hover:shadow-lg`}
                `}
                whileHover={!isLoading ? { y: -2 } : {}}
                whileTap={!isLoading ? { scale: 0.98 } : {}}
              >
                {/* Subtle hover gradient */}
                <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 via-orange-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300" />
                
                {/* Subtle shimmer effect */}
                <div className="absolute inset-0 overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-500/5 to-transparent" style={{
                    backgroundSize: "200% 100%",
                    animation: "shimmer 3s infinite"
                  }} />
                </div>
                
                {/* Loading Overlay */}
                {isLoading && isSelected && (
                  <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center rounded-xl">
                    <div className="flex items-center gap-3 text-white">
                      <Loader2 className="w-6 h-6 animate-spin" />
                      <span className="font-medium">Creating project...</span>
                    </div>
                  </div>
                )}


                {/* Content */}
                <div className="relative z-10 flex flex-col h-full justify-between">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`p-4 rounded-xl bg-gradient-to-br ${
                      type.id === 'frontend' 
                        ? 'from-amber-700/30 via-orange-800/20 to-amber-900/30' 
                        : 'from-amber-700/30 via-purple-800/20 to-amber-900/30'
                    } border border-amber-700/30`}>
                      <Icon className="w-10 h-10 text-amber-400" />
                    </div>
                    {!isLoading && (
                      <ArrowRight className={`w-5 h-5 ${type.textColor} opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:translate-x-1`} />
                    )}
                  </div>
                  
                  {/* Supabase Account Requirement Tag - Moved to top */}
                  {type.id === 'fullstack' && (
                    <div className="mb-3 py-1 px-2 bg-red-900/30 border border-red-800/30 rounded text-xs text-red-400 inline-flex items-center">
                      <Database className="w-3 h-3 mr-1" />
                      Requires Supabase Account
                    </div>
                  )}

                  <h3 className={`text-xl font-semibold ${type.accentColor} mb-2`}>
                    {type.title}
                  </h3>
                  
                  <p className="text-neutral-400 text-sm mb-4 leading-relaxed">
                    {type.description}
                  </p>

                  <div className="space-y-2">
                    <h4 className={`text-sm font-medium ${type.textColor} mb-2`}>
                      Examples:
                    </h4>
                    <ul className="space-y-1">
                      {type.features.map((feature, featureIndex) => (
                        <li key={featureIndex} className="flex items-center text-xs text-neutral-400">
                          <div className="w-1.5 h-1.5 rounded-full bg-neutral-500 mr-2" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>


                  {/* Selection Indicator */}
                  {isSelected && !isLoading && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute top-4 right-4 w-6 h-6 rounded-full bg-white flex items-center justify-center"
                    >
                      <div className="w-2 h-2 bg-black rounded-full" />
                    </motion.div>
                  )}
                </div>

                {/* Subtle bottom border */}
                <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-neutral-600 to-transparent transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />
              </motion.button>
            </motion.div>
          );
        })}
      </div>



      {/* Additional Info */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="text-center"
      >
        <p className="text-neutral-500 text-sm">
          Don't worry, you can always add more features to your project later
        </p>
      </motion.div>
    </div>
  );
};

export default ProjectTypeSelector;