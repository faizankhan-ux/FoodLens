import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  Menu,
  X,
  ChevronRight,
  Soup,
  Activity,
  Truck,
  TrendingDown,
  CheckCircle,
  MessageSquare,
  Clock,
  Box,
  ShieldCheck,
  BrainCircuit,
  Leaf,
  Sprout,
  Zap,
  ScanSearch
} from 'lucide-react';
import { Scale, QrCode } from 'lucide-react';

import { Footer7 } from './components/ui/footer-7';
import { TestimonialsColumn } from './components/ui/testimonials-columns-1';
import { CinematicFooter } from './components/ui/motion-footer';
import { FAQAccordionBlock } from './components/ui/faq-accordion-block-shadcnui';
import { HeroSection } from './components/ui/hero-section-shadcnui';
import { Dashboard } from './components/Dashboard';
import { Onboarding } from './components/Onboarding';
import { Cta4 } from './components/ui/cta-4';
import { AnimatedLoginPage } from './components/ui/animated-characters-login-page';
import { Hero as CreativeHero } from './components/Hero';
import { Globe } from './components/ui/cobe-globe';
import { supabase } from './lib/supabase';

// --- Constants ---
const GLOBE_MARKERS = [
  { id: "sf", location: [37.7595, -122.4367] as [number, number], label: "San Francisco" },
  { id: "nyc", location: [40.7128, -74.006] as [number, number], label: "New York" },
  { id: "tokyo", location: [35.6762, 139.6503] as [number, number], label: "Tokyo" },
  { id: "london", location: [51.5074, -0.1278] as [number, number], label: "London" },
  { id: "sydney", location: [-33.8688, 151.2093] as [number, number], label: "Sydney" },
  { id: "capetown", location: [-33.9249, 18.4241] as [number, number], label: "Cape Town" },
  { id: "saopaulo", location: [-23.5505, -46.6333] as [number, number], label: "São Paulo" },
];

// --- Reusable Components ---

const Button = ({ 
  children, 
  variant = 'primary', 
  className = '', 
  ...props 
}: { 
  children: React.ReactNode; 
  variant?: 'primary' | 'secondary' | 'ghost' | 'black'; 
  className?: string;
  [key: string]: any;
}) => {
  const { asChild, aschild, ...domProps } = props;
  const variants = {
    primary: 'cal-button-primary',
    secondary: 'cal-button-secondary',
    ghost: 'text-gray-600 hover:text-black hover:bg-gray-100 px-3 py-2 rounded-lg transition-all',
    black: 'bg-black text-white px-4 py-2 rounded-lg font-medium hover:bg-gray-800 transition-all text-sm'
  };

  return (
    <button className={`${variants[variant]} ${className}`} {...domProps}>
      {children}
    </button>
  );
};

const Section = ({ children, className = '', id = '', container = true, animate = true }: { children: React.ReactNode; className?: string; id?: string; container?: boolean; animate?: boolean }) => (
  <section id={id} className={`py-16 md:py-24 ${className}`}>
    {container ? (
      <div className="max-w-[1200px] mx-auto px-6">
        {animate ? (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, margin: "-100px" }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            {children}
          </motion.div>
        ) : (
          children
        )}
      </div>
    ) : (
      children
    )}
  </section>
);

const Card = ({ children, className = '', ...props }: { children: React.ReactNode; className?: string; [key: string]: any }) => {
  const { asChild, aschild, ...domProps } = props;
  return (
    <div className={`cal-card ${className}`} {...domProps}>
      {children}
    </div>
  );
};

const Badge = ({ children, className = '', ...props }: { children: React.ReactNode; className?: string; [key: string]: any }) => {
  const { asChild, aschild, ...domProps } = props;
  return (
    <span className={`cal-badge ${className}`} {...domProps}>
      {children}
    </span>
  );
};

// --- Landing Page Sections ---

const Navbar = ({ onEnterApp }: { onEnterApp: () => void }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Features', id: 'features' },
    { name: 'How It Works', id: 'how-it-works' },
    { name: 'Testimonials', id: 'testimonials' },
    { name: 'FAQ', id: 'faq' },
    { name: 'CTA', id: 'cta' },
  ];

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      const offsetAtTop = element.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top: offsetAtTop, behavior: 'smooth' });
    }
    setIsOpen(false);
  };

  return (
    <nav className={`sticky top-0 z-50 w-full transition-all duration-200 ${scrolled ? 'bg-white/80 backdrop-blur-md border-b border-gray-200' : 'bg-transparent'}`}>
      <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <a href="/" className="text-xl font-bold tracking-tighter flex items-center gap-2 uppercase">
            {Soup ? <Soup size={20} className="text-emerald-500" /> : null} FoodLens
          </a>
          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <a 
                key={link.name} 
                href={`#${link.id}`}
                onClick={(e) => handleNavClick(e, link.id)}
                className="flex items-center gap-1 text-sm font-medium text-gray-600 hover:text-black px-3 py-2 transition-colors"
              >
                {link.name}
              </a>
            ))}
          </div>
        </div>

        <div className="hidden lg:flex items-center gap-4">
          <Button variant="black" onClick={onEnterApp}>Enter Portal <ArrowRight size={14} className="ml-1 inline" /></Button>
        </div>

        <button className="lg:hidden text-black" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-white border-b border-gray-200 px-6 py-4 flex flex-col gap-4 overflow-hidden"
          >
            {navLinks.map((link) => (
              <a 
                key={link.name} 
                href={`#${link.id}`}
                onClick={(e) => handleNavClick(e, link.id)}
                className="text-base font-medium text-gray-900 py-2 border-b border-gray-50"
              >
                {link.name}
              </a>
            ))}
            <Button variant="black" className="w-full" onClick={onEnterApp}>Go to app</Button>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Hero = ({ onEnterApp }: { onEnterApp: () => void }) => (
  <Section className="pt-12 pb-24 overflow-hidden">
    <div className="grid lg:grid-cols-2 gap-12 items-center">
      <div className="text-left">
        <Badge className="mb-6 bg-emerald-50 text-emerald-700 border-emerald-100 flex items-center gap-2 w-fit">
          <Soup size={12} /> AI Food Logistics Beta <ChevronRight size={12} className="ml-1" />
        </Badge>
        <h1 className="text-5xl md:text-7xl font-black mb-6 leading-[1.1] tracking-tighter">
          Ending Hunger with <span className="text-emerald-600">Intelligent Logistics.</span>
        </h1>
        <p className="text-gray-500 text-lg mb-10 max-w-[500px] leading-relaxed font-semibold">
          AI-powered redistribution OS connecting restaurants and food providers with nearby NGOs through real-time logistics coordination.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 w-fit mb-8 relative z-20">
          <button 
            onClick={onEnterApp}
            className="bg-black text-white px-6 py-3.5 rounded-xl font-black flex items-center justify-center gap-2 hover:bg-gray-800 transition-all uppercase tracking-widest text-[10px] shadow-xl shadow-black/20"
          >
            Start Redistribution
          </button>
        </div>
        <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Powered by FoodLens Logistics Engine</p>
      </div>

      <div className="relative w-full aspect-square flex items-center justify-center lg:scale-110">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.05)_0%,transparent_70%)]" />
        <Globe 
          markers={GLOBE_MARKERS}
          baseColor={[1, 1, 1]}
          markerColor={[0.05, 0.6, 0.4]} // Emerald green
          glowColor={[1, 1, 1]}
          mapBrightness={30}
          className="w-full h-full"
        />
      </div>
    </div>
  </Section>
);

const Stats = () => (
  <div className="py-12 bg-white border-y border-gray-100 overflow-hidden">
    <motion.div 
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: false }}
      transition={{ duration: 1 }}
      className="max-w-[1200px] mx-auto px-6 flex flex-wrap justify-between items-center gap-8"
    >
      {[
        { label: "Waste Classifier", icon: <Box size={20} /> },
        { label: "Eco Impact", icon: <TrendingDown size={20} /> },
        { label: "Market Value", icon: <Scale size={20} /> }
      ].map((stat, i) => (
        <motion.div 
          key={i} 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false }}
          transition={{ duration: 0.5, delay: i * 0.1 }}
          className="flex items-center gap-4"
        >
          <div className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center text-black shadow-sm">
            {stat.icon}
          </div>
          <span className="text-xs font-black uppercase tracking-widest">{stat.label}</span>
        </motion.div>
      ))}
    </motion.div>
  </div>
);

const HowItWorks = () => (
  <Section id="features" className="bg-gray-50/50">
    <div className="text-center mb-16 px-4">
      <Badge className="mb-4 bg-white px-4 py-1.5 border-gray-100 uppercase tracking-[0.2em] font-black text-[9px] text-gray-400">The FoodLens Ecosystem</Badge>
      <h2 className="text-4xl md:text-6xl font-bold mb-6 tracking-tighter leading-tight">Fresh. Fast. Equitable.</h2>
      <p className="text-gray-400 text-lg max-w-[600px] mx-auto font-medium">
        Our AI detects food categories, optimizes redistribution logistics, and tracks social impact in real-time.
      </p>
    </div>

    <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-8">
      {[
        { 
          title: 'AI Food Analysis', 
          desc: "Upload surplus images. AI extracts food types, portion counts, and logistics feasibility instantly.",
          icon: <ScanSearch className="h-6 w-6" />
        },
        { 
          title: 'Logistics Network', 
          desc: "A smart network connecting surplus food from donors to NGOs and community hubs.",
          icon: <Truck className="h-6 w-6" />
        },
        { 
          title: 'Redistribution Feed', 
          desc: "Claim bulk food donations and coordinate delivery with verified logistics partners.",
          icon: <Activity className="h-6 w-6" />
        },
        { 
          title: 'Impact Intelligence', 
          desc: "Track your social footprint with detailed metrics on meals served and CO2 emissions prevented.",
          icon: <TrendingDown className="h-6 w-6" />
        }
      ].map((item, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false }}
          transition={{ duration: 0.5, delay: i * 0.1 }}
        >
          <Card className="p-8 flex flex-col h-full hover:scale-[1.02] transition-all border-none shadow-xl shadow-black/5 bg-white">
            <div className="w-12 h-12 bg-emerald-600 text-white rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-emerald-500/10">
              {item.icon}
            </div>
            <h3 className="text-xl font-black mb-4 tracking-tight">{item.title}</h3>
            <p className="text-gray-400 text-xs mb-10 leading-relaxed font-bold uppercase tracking-widest">{item.desc}</p>
          </Card>
        </motion.div>
      ))}
    </div>
  </Section>
);

const Benefits = () => (
  <Section id="how-it-works" className="bg-white">
    <div className="text-center mb-16 px-4">
      <Badge className="mb-4 bg-gray-50 uppercase tracking-widest font-black text-[9px] px-4 py-2">The FoodLens Edge</Badge>
      <h2 className="text-4xl md:text-6xl font-black mb-6 tracking-tighter">Why trust FoodLens?</h2>
      <p className="text-gray-400 text-lg max-w-[600px] mx-auto font-medium">
        We've engineered the perfect balance between logistics efficiency and community stewardship.
      </p>
    </div>

    <div className="grid md:grid-cols-2 gap-8">
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: false }}
        transition={{ duration: 0.6, delay: 0.1 }}
      >
        <Card className="p-10 border-none shadow-2xl shadow-black/5 bg-white hover:scale-[1.01] transition-all h-full">
          <h3 className="text-2xl font-black mb-4 tracking-tighter">AI Food Analysis</h3>
          <p className="text-gray-400 text-sm mb-10 leading-relaxed font-bold uppercase tracking-widest">Stop guessing what is edible. Our AI maps surplus food to the perfect NGO or community hub instantly.</p>
          <div className="bg-gray-50 rounded-[2rem] border border-gray-100 p-8">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-6 font-black">Impact Categories</p>
            <div className="space-y-4">
              <div>
                <div className="bg-white border border-gray-200 p-4 rounded-2xl text-[10px] font-black uppercase tracking-widest flex justify-between items-center shadow-sm text-emerald-600">
                  FOOD TRACE <Sprout size={14} className="text-emerald-500" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white border border-gray-200 p-4 rounded-2xl text-[10px] font-black uppercase tracking-widest flex justify-between items-center shadow-sm">
                  FRESH <Leaf size={14} className="text-amber-500" />
                </div>
                <div className="bg-white border border-gray-200 p-4 rounded-2xl text-[10px] font-black uppercase tracking-widest flex justify-between items-center shadow-sm text-rose-500">
                  EXPIRED <Activity size={14} className="text-rose-500" />
                </div>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: 30 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: false }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <Card className="p-10 border-none shadow-2xl shadow-black/5 bg-white hover:scale-[1.01] transition-all h-full">
          <h3 className="text-2xl font-black mb-4 tracking-tighter">Real-time Social Impact</h3>
          <p className="text-gray-400 text-sm mb-10 leading-relaxed font-bold uppercase tracking-widest">Redistribution data is better when visual. We convert kilograms of surplus into a clean, vertical community story.</p>
          <div className="bg-gray-50 rounded-[2rem] border border-gray-100 p-8 relative overflow-hidden">
            <div className="flex bg-white p-5 rounded-2xl shadow-xl border border-gray-100 items-center gap-5">
              <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-lg shadow-emerald-200">
                <TrendingDown size={24} />
              </div>
              <div>
                <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Impact Registered</p>
                <p className="text-xs font-black tracking-tight">"450 Meals Rescued, 120kg CO2 saved."</p>
              </div>
            </div>
            <div className="mt-8 flex gap-3">
              {['May 01', 'May 05', 'May 08'].map(t => <span key={t} className="px-4 py-2 bg-white border border-gray-100 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-sm">{t}</span>)}
            </div>
          </div>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: -30 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: false }}
        transition={{ duration: 0.6, delay: 0.3 }}
      >
        <Card className="p-10 border-none shadow-2xl shadow-black/5 bg-white hover:scale-[1.01] transition-all h-full">
          <h3 className="text-2xl font-black mb-4 tracking-tighter">Logistics Network Insights</h3>
          <p className="text-gray-400 text-sm mb-10 leading-relaxed font-bold uppercase tracking-widest">Convert surplus into impact. AI checks route efficiency to suggest the best time to coordinate your donations.</p>
          <div className="bg-gray-50 rounded-[2rem] border border-gray-100 p-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="w-8 h-4 bg-emerald-500 rounded-full relative"><div className="absolute right-0.5 top-0.5 w-3 h-3 bg-white rounded-full transition-all" /></div>
                <span className="text-[10px] font-black uppercase tracking-widest">Logistics Feed Active</span>
              </div>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="text-center">
                  <div className={`h-16 rounded-xl border mb-2 shadow-sm flex items-center justify-center ${i < 4 ? 'bg-emerald-50 border-emerald-100 text-emerald-500' : 'bg-white border-gray-100 text-gray-200'}`}>
                    {i < 4 ? <CheckCircle size={20} /> : <div className="w-5 h-5 rounded-full border-2 border-gray-100" />}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: 30 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: false }}
        transition={{ duration: 0.6, delay: 0.4 }}
      >
        <Card className="p-10 border-none shadow-2xl shadow-black/5 bg-white hover:scale-[1.01] transition-all h-full">
          <h3 className="text-2xl font-black mb-4 tracking-tighter">Verified Donor Network</h3>
          <p className="text-gray-400 text-sm mb-10 leading-relaxed font-bold uppercase tracking-widest">Connect with certified partners through an encrypted channel, sharing logs and updates instantly when needed.</p>
          <div className="bg-gray-50 rounded-[2rem] border border-gray-100 p-8 flex items-center justify-center">
            <div className="bg-white p-5 rounded-2xl shadow-xl border border-gray-100 flex items-center gap-5 w-full">
              <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-emerald-500/10"><MessageSquare size={24} /></div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-emerald-500 mb-1">Direct Connect</p>
                <p className="text-xs font-black tracking-tight">"NGO Alpha accepted your food donation."</p>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>
    </div>
  </Section>
);

const MoreFeatures = () => (
  <Section className="bg-gray-50/50">
    <div className="text-center mb-16">
      <h2 className="text-4xl font-extrabold mb-6 tracking-tighter">Advanced Sustainability Tech</h2>
    </div>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
      {[
        { icon: <Box size={20} />, title: 'Food Analyzer' },
        { icon: <Clock size={20} />, title: 'Impact Timeline' },
        { icon: <ShieldCheck size={20} />, title: 'NGO Logic' },
        { icon: <ShieldCheck size={20} />, title: 'Social Ready' },
        { icon: <BrainCircuit size={20} />, title: 'Impact Indicators' },
        { icon: <BrainCircuit size={20} />, title: 'AI Logistics Summaries' },
        { icon: <Activity size={20} />, title: 'Surplus Extraction' },
        { icon: <QrCode size={20} />, title: 'Smart Batching' },
      ].map((item, i) => (
        <motion.div
          key={item.title}
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: false }}
          transition={{ duration: 0.4, delay: i * 0.05 }}
        >
          <Card className="p-8 border-none shadow-xl shadow-black/5 bg-white flex flex-col items-center text-center hover:scale-[1.05] transition-all cursor-pointer">
            <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center mb-6 text-black">
              {item.icon}
            </div>
            <h4 className="text-[10px] font-black uppercase tracking-widest">{item.title}</h4>
          </Card>
        </motion.div>
      ))}
    </div>
  </Section>
);

const Testimonials = () => {
  const testimonials = [
    {
      text: "FoodLens turned our restaurant's food waste into a social mission. We redistributed 500 meals to local NGOs last month alone.",
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150&h=150",
      name: "Chef Maria Santos",
      role: "Restaurant Owner",
    },
    {
      text: "As an NGO director, the FoodLens feed connects us with high-quality surplus. The AI analysis saves us hours of manual logging.",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150&h=150",
      name: "Ahmed Raza",
      role: "Certified NGO Coordinator",
    },
    {
      text: "Finally, an app that makes food rescue easy. I can donate our surplus bakery items and see exactly how many people I've helped.",
      image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=150&h=150",
      name: "Sarah Chen",
      role: "Sustainability Enthusiast",
    },
    {
      text: "FoodLens's analytics provided the transparency our NGO needed to report our community impact to donors accurately.",
      image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150&h=150",
      name: "Robert Miller",
      role: "NGO Director",
    },
    {
      text: "The food analysis AI is incredibly accurate. It even picks up on portion sizes that are hard to estimate during busy shifts.",
      image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=150&h=150",
      name: "Dr. Elena Volkov",
      role: "Food Logistics Researcher",
    },
    {
      text: "Integrating FoodLens into our campus dining services has reduced our edible waste by 40%.",
      image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=150&h=150",
      name: "Kevin Park",
      role: "University Facilities",
    },
  ];

  const firstColumn = testimonials.slice(0, 2);
  const secondColumn = testimonials.slice(2, 4);
  const thirdColumn = testimonials.slice(4, 6);

  return (
    <Section id="testimonials" className="bg-white overflow-hidden">
      <div className="text-center mb-16">
        <Badge className="mb-4">Testimonials</Badge>
        <h2 className="text-4xl md:text-5xl font-bold mb-6">What our users say</h2>
        <p className="text-gray-500 text-lg max-w-[600px] mx-auto">
          See what our customers have to say about us.
        </p>
      </div>

      <div className="flex justify-center gap-6 mt-10 [mask-image:linear-gradient(to_bottom,transparent,black_25%,black_75%,transparent)] max-h-[740px] overflow-hidden">
        <TestimonialsColumn testimonials={firstColumn} duration={15} />
        <TestimonialsColumn testimonials={secondColumn} className="hidden md:block" duration={19} />
        <TestimonialsColumn testimonials={thirdColumn} className="hidden lg:block" duration={17} />
      </div>
    </Section>
  );
};

const AppStore = () => (
  <Section className="bg-gray-50/50">
      <div className="grid lg:grid-cols-2 gap-16 items-center">
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: false }}
          transition={{ duration: 0.8 }}
        >
          <Badge className="mb-6 bg-white border-gray-100 uppercase tracking-[0.2em] font-black text-[9px] px-4 py-2">Ecosystem</Badge>
          <h2 className="text-4xl md:text-5xl font-black mb-6 tracking-tighter">Sync with your ESG goals</h2>
          <p className="text-gray-400 text-lg mb-8 leading-relaxed font-medium">
            FoodLens works with all modern social impact platforms through secure, standardized interfaces.
          </p>
        </motion.div>
        <motion.div 
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: false }}
          transition={{ duration: 0.8 }}
          className="grid grid-cols-4 gap-4"
        >
          {[
            'https://www.google.com/favicon.ico',
            'https://www.salesforce.com/favicon.ico',
            'https://www.microsoft.com/favicon.ico',
            'https://www.zoom.us/favicon.ico',
            'https://www.slack.com/favicon.ico',
            'https://www.hubspot.com/favicon.ico',
            'https://www.stripe.com/favicon.ico',
            'https://www.zapier.com/favicon.ico'
          ].map((icon, i) => (
            <motion.div 
              key={i} 
              whileHover={{ scale: 1.1, rotate: 5 }}
              className="bg-white p-6 rounded-2xl shadow-cal border border-gray-100 flex items-center justify-center"
            >
              <img src={icon} className="w-8 h-8 grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all" alt="" referrerPolicy="no-referrer" />
            </motion.div>
          ))}
        </motion.div>
      </div>
  </Section>
);

const FinalCTA = ({ onEnterApp }: { onEnterApp: () => void }) => (
  <Cta4
    title="Surplus, solved."
    description="Experience the future of redistribution. Get your social impact dashboard and start coordinating today."
    buttonText="Enter Portal"
    buttonOnClick={onEnterApp}
    items={[
      "AI Food Analysis",
      "Logistics Network",
      "Redistribution Feed",
      "Social Impact Tracking",
      "Secure Redistribution Analytics"
    ]}
  />
);


const LandingPage = ({ onEnterApp }: { onEnterApp: () => void }) => (
  <div className="min-h-screen bg-white">
    <Navbar onEnterApp={onEnterApp} />
    <main>
      <Hero onEnterApp={onEnterApp} />
      <Stats />
      <HowItWorks />
      <Benefits />
      <MoreFeatures />
      <Testimonials />
      <div id="faq">
        <FAQAccordionBlock />
      </div>
      <div id="pricing">
        <div id="cta">
          <FinalCTA onEnterApp={onEnterApp} />
        </div>
      </div>
    </main>
    <Footer7 />
  </div>
);

// --- Start Page Component ---

const StartPage = ({ onStart }: { onStart: () => void }) => (
  <div className="relative w-full bg-white min-h-screen font-sans selection:bg-black/20 overflow-x-hidden">
    {/* Main Content Area */}
    <main className="relative z-10 w-full min-h-[120vh] bg-white flex flex-col items-center justify-center text-black border-b border-black/10 shadow-2xl rounded-b-[3rem]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_center,rgba(0,0,0,0.03)_0%,transparent_60%)] pointer-events-none" />
      <HeroSection onStart={onStart} />
    </main>

    {/* The Cinematic Footer is revealed underneath */}
    <CinematicFooter onStart={onStart} />
  </div>
);

// --- Main App ---

export default function App() {
  const [view, setView] = useState<'start' | 'landing' | 'login' | 'dashboard'>('start');
  const [session, setSession] = useState<any>(null);
  // ✅ isInitializing: true until the first getSession() resolves.
  // Prevents flash-to-login on page refresh while session is being restored.
  const [isInitializing, setIsInitializing] = useState(true);
  const [isOnboarding, setIsOnboarding] = useState(false);

  const checkOnboarding = async (userId: string) => {
    const { data } = await supabase
      .from('profiles')
      .select('onboarding_completed')
      .eq('id', userId)
      .single();

    if (data?.onboarding_completed) {
      setView('dashboard');
      setIsOnboarding(false);
    } else {
      setIsOnboarding(true);
    }
  };

  // Initialize Supabase Auth session
  useEffect(() => {
    // Step 1: restore existing session synchronously before rendering anything
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) {
        checkOnboarding(session.user.id).finally(() => setIsInitializing(false));
      } else {
        setIsInitializing(false);
      }
    });

    // Step 2: listen for future auth changes (login, logout, token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      // INITIAL_SESSION fires during mount — already handled by getSession above
      if (event === 'INITIAL_SESSION') return;
      setSession(session);
      if (session) {
        checkOnboarding(session.user.id);
      } else {
        setView('landing');
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Keep view in sync when session is restored
  useEffect(() => {
    if (!isInitializing && session) {
      checkOnboarding(session.user.id);
    }
  }, [isInitializing]);

  // Reset scroll to top when view changes
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant'
    });
  }, [view, isOnboarding]);

  // ✅ Session restore guard — show spinner until auth state is known
  if (isInitializing) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center gap-6">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
          className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full"
        />
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Restoring session...</p>
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      {view === 'start' && !session && (
        <motion.div
          key="start"
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.4 }}
        >
          <StartPage onStart={() => setView('landing')} />
        </motion.div>
      )}
      {view === 'landing' && !session && (
        <motion.div
          key="landing"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 0.6 }}
        >
          <LandingPage onEnterApp={() => setView('login')} />
        </motion.div>
      )}
      {view === 'login' && !session && (
        <motion.div
          key="login"
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.4 }}
        >
          <AnimatedLoginPage onLoginSuccess={() => setView('dashboard')} />
        </motion.div>
      )}
      {session && (
        <motion.div
          key={isOnboarding ? "onboarding" : "dashboard"}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          {isOnboarding ? (
            <Onboarding onComplete={() => setIsOnboarding(false)} />
          ) : (
            <Dashboard />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

