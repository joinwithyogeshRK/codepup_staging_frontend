import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Palette,
  Layers,
  Loader2,
  ArrowRight
} from 'lucide-react';

interface ProjectTypeSelectorProps {
  onProjectTypeSelect: (projectType: 'frontend' | 'fullstack') => Promise<void>;
  isLoading: boolean;
}

const ProjectTypeSelector: React.FC<ProjectTypeSelectorProps> = ({
  onProjectTypeSelect,
  isLoading,
}) => {
  const [selectedType, setSelectedType] = useState<'frontend' | 'fullstack' | null>(null);

  const handleTypeSelect = async (type: 'frontend' | 'fullstack') => {
  setSelectedType(type);
  await onProjectTypeSelect(type);
};

  const projectTypes = [
    {
      id: 'frontend' as const,
      title: 'Frontend Only',
      description: 'Create a beautiful frontend application with modern UI components',
      icon: Palette,
      features: [
        'React + TypeScript',
        'Tailwind CSS Styling',
        'Responsive Design',
        'Component Library',
        'Modern UI/UX'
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
      title: 'Full-Stack App',
      description: 'Complete application with frontend, backend, and database',
      icon: Layers,
      features: [
        'React Frontend',
        'Supabase Backend',
        'Database Schema',
        'Authentication',
        'Full CRUD Operations'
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
          Select the type of project you'd like to create based on your requirements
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
              className={`relative overflow-hidden transition-all duration-300 ${
                isOtherSelected ? 'opacity-50 scale-95' : 'opacity-100 scale-100'
              }`}
            >
              <motion.button
                onClick={() => handleTypeSelect(type.id)}
                disabled={isLoading}
                className={`w-full p-6 border ${type.borderColor} ${type.bgColor} ${type.hoverColor} 
                  backdrop-blur-sm transition-all duration-300 text-left group relative rounded-xl
                  ${isSelected ? 'ring-1 ring-neutral-600' : ''}
                  ${isLoading ? 'cursor-not-allowed' : 'cursor-pointer hover:scale-[1.02] hover:shadow-xl hover:shadow-black/20'}
                `}
                whileHover={!isLoading ? { y: -2 } : {}}
                whileTap={!isLoading ? { scale: 0.98 } : {}}
              >
                {/* Subtle hover gradient */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                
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
                <div className="relative z-10">
                  <div className="flex items-start justify-between mb-4">
                    <div className="p-3 rounded-lg bg-neutral-800/50 border border-neutral-700/30">
                      <Icon className={`w-8 h-8 ${type.accentColor}`} />
                    </div>
                    {!isLoading && (
                      <ArrowRight className={`w-5 h-5 ${type.textColor} opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:translate-x-1`} />
                    )}
                  </div>

                  <h3 className={`text-xl font-semibold ${type.accentColor} mb-2`}>
                    {type.title}
                  </h3>
                  
                  <p className="text-neutral-400 text-sm mb-4 leading-relaxed">
                    {type.description}
                  </p>

                  <div className="space-y-2">
                    <h4 className={`text-sm font-medium ${type.textColor} mb-2`}>
                      Includes:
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