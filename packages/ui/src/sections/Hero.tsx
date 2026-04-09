import React from 'react';
import { Button } from '../components/Button';
import { motion } from 'framer-motion';

interface HeroProps {
  settings: {
    title?: string;
    subtitle?: string;
    buttonText?: string;
    backgroundColor?: string;
    textColor?: string;
  };
}

export const Hero: React.FC<HeroProps> = ({ settings }) => {
  const { 
    title = 'Welcome', 
    subtitle = 'This is a hero section.', 
    buttonText = 'Learn More',
    backgroundColor = '#000000',
    textColor = '#ffffff'
  } = settings;

  return (
    <section 
      className="relative overflow-hidden py-24 sm:py-32"
      style={{ backgroundColor, color: textColor }}
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-bold tracking-tight sm:text-6xl"
          >
            {title}
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-6 text-lg leading-8 opacity-80"
          >
            {subtitle}
          </motion.p>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-10 flex items-center justify-center gap-x-6"
          >
            <Button 
                className="bg-white text-black hover:bg-gray-100 px-8 py-3 rounded-full text-lg font-semibold"
            >
              {buttonText}
            </Button>
          </motion.div>
        </div>
      </div>
      
      {/* Subtle Background Animation Wrapper */}
      <div className="absolute top-0 left-0 w-full h-full -z-1 pointer-events-none opacity-20">
         <div className="absolute top-0 right-0 w-1/3 h-1/3 bg-white/10 blur-[120px] rounded-full translate-x-1/2 -translate-y-1/2" />
         <div className="absolute bottom-0 left-0 w-1/4 h-1/4 bg-white/5 blur-[100px] rounded-full -translate-x-1/2 translate-y-1/2" />
      </div>
    </section>
  );
};
