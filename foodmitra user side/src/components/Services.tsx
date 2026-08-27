import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, Users, ChefHat, HeartPulse, Landmark, Calendar, Truck } from 'lucide-react';

interface ServiceItem {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  bgClass: string;
  iconColor: string;
}

interface ServicesProps {
  onSelectService?: (serviceId: string) => void;
  theme?: 'light' | 'dark' | 'warm';
}

export default function Services({ onSelectService, theme = 'light' }: ServicesProps) {
  const isDark = theme === 'dark';
  const isWarm = theme === 'warm';

  const services: ServiceItem[] = [
    {
      id: 'mood-recommendation',
      title: 'AI Mood Recommendation',
      subtitle: 'Smart food recommendations based on feeling',
      icon: <Sparkles className="w-5.5 h-5.5" />,
      bgClass: 'bg-orange-500/10 dark:bg-orange-500/15 text-orange-500',
      iconColor: 'text-orange-500'
    },
    {
      id: 'group-ordering',
      title: 'Group Ordering Platform',
      subtitle: 'Coordinate collective meals and split bill',
      icon: <Users className="w-5.5 h-5.5" />,
      bgClass: 'bg-indigo-500/10 dark:bg-indigo-500/15 text-indigo-500',
      iconColor: 'text-indigo-500'
    },
    {
      id: 'homemade-tiffin',
      title: 'Homemade & Tiffin Support',
      subtitle: 'Authentic local home kitchens & tiffins',
      icon: <ChefHat className="w-5.5 h-5.5" />,
      bgClass: 'bg-emerald-500/10 dark:bg-emerald-500/15 text-emerald-500',
      iconColor: 'text-emerald-500'
    },
    {
      id: 'smart-health-filter',
      title: 'Smart Health Food Filter',
      subtitle: 'Calorie, vegan, organic nutrient matching',
      icon: <HeartPulse className="w-5.5 h-5.5" />,
      bgClass: 'bg-teal-500/10 dark:bg-teal-500/15 text-teal-500',
      iconColor: 'text-teal-500'
    },
    {
      id: 'catering-services',
      title: 'Catering Services',
      subtitle: 'Gourmet group arrangements for parties',
      icon: <Landmark className="w-5.5 h-5.5" />,
      bgClass: 'bg-rose-500/10 dark:bg-rose-500/15 text-rose-500',
      iconColor: 'text-rose-500'
    },
    {
      id: 'smart-subscription',
      title: 'Smart Subscriptions',
      subtitle: 'Flexible weekly and monthly food calendars',
      icon: <Calendar className="w-5.5 h-5.5" />,
      bgClass: 'bg-amber-500/10 dark:bg-amber-500/15 text-amber-500',
      iconColor: 'text-amber-500'
    },
    {
      id: 'hyperlocal-delivery',
      title: 'Hyperlocal Rapid Delivery',
      subtitle: 'Flash courier mapped fresh from Nagpur',
      icon: <Truck className="w-5.5 h-5.5" />,
      bgClass: 'bg-blue-500/10 dark:bg-blue-500/15 text-blue-500',
      iconColor: 'text-blue-500'
    }
  ];

  return (
    <div className="py-8 font-sans">
      {/* Title Header matching the exact mood of the platform */}
      <div className="flex flex-col gap-1 mb-6">
        <span className="text-[10px] font-mono font-bold tracking-widest text-orange-500 uppercase">Interactive Hub</span>
        <h2 className={`text-xl sm:text-2xl font-black tracking-tight ${
          isDark ? 'text-white' : isWarm ? 'text-[#451a03]' : 'text-slate-800'
        }`}>
          NEIGHBOURHOOD SERVICES
        </h2>
        <p className={`text-xs font-semibold ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          Unlock unique local utilities designed specifically for Nagpur's modern diners and households
        </p>
      </div>

      {/* Services Grid layout matching the list from the screenshot */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {services.map((service, index) => (
          <motion.div
            key={service.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            whileHover={{ y: -4, scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => onSelectService?.(service.id)}
            className={`flex items-start gap-4 p-5 rounded-3xl border transition-all cursor-pointer shadow-3xs ${
              isDark 
                ? 'bg-slate-900 border-slate-800 hover:border-slate-700 hover:bg-slate-850/70 hover:shadow-slate-950/20' 
                : isWarm 
                  ? 'bg-[#fffdf9] border-amber-200/50 hover:border-amber-300 hover:bg-[#fffbf2] hover:shadow-amber-100/10' 
                  : 'bg-white border-slate-100 hover:border-slate-200 hover:bg-slate-50/30 hover:shadow-slate-100/30'
            }`}
          >
            {/* Left side: soft padded icon container matching the screenshot */}
            <div className={`p-3.5 rounded-2xl shrink-0 flex items-center justify-center ${service.bgClass}`}>
              {service.icon}
            </div>

            {/* Right side: text content */}
            <div className="flex-1 flex flex-col gap-0.5 justify-center min-w-0">
              <h3 className={`text-sm sm:text-base font-extrabold tracking-tight truncate ${
                isDark ? 'text-white' : isWarm ? 'text-[#451a03]' : 'text-slate-800'
              }`}>
                {service.title}
              </h3>
              <p className={`text-xs leading-normal font-semibold ${
                isDark ? 'text-slate-400' : isWarm ? 'text-[#854d0e]/80' : 'text-slate-500'
              }`}>
                {service.subtitle}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
