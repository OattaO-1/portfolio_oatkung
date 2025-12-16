import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ExternalLink, ArrowRight, Github, Linkedin, Mail, Zap, Star } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { cn } from '../utils/cn';
import TypewriterEffect from '../components/TypewriterEffect';
import DateDisplay from '../components/DateDisplay';
import QuickLinks from '../components/QuickLinks';

const Home = () => {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    // Calculate mouse position relative to center of screen for parallax
    // Range: -1 to 1
    const x = (e.clientX - window.innerWidth / 2) / (window.innerWidth / 2);
    const y = (e.clientY - window.innerHeight / 2) / (window.innerHeight / 2);
    setMousePos({ x, y });
  };

  const socialLinks = [
    { icon: Github, href: "https://github.com/OattaO-1", label: "GitHub" },
    { icon: Linkedin, href: "#", label: "LinkedIn" },
    { icon: Mail, href: "mailto:panuwatoat@gmail.com", label: "Email" }
  ];

  return (
    <div
      className="min-h-screen pt-20 px-4 sm:px-6 lg:px-8 overflow-hidden relative flex items-center justify-center transition-colors duration-500"
      onMouseMove={handleMouseMove}
    >
      {/* === THEME BACKGROUNDS === */}

      {/* Cyber: Moving Grid & Particles */}
      {theme === 'cyber' && (
        <div className="absolute inset-0 pointer-events-none z-0">
          {/* Grid */}
          <div
            className="absolute inset-0 bg-[linear-gradient(rgba(6,182,212,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.1)_1px,transparent_1px)] bg-[size:40px_40px] perspective-1000 transform-gpu"
            style={{
              transform: `rotateX(60deg) translateY(${mousePos.y * -20}px) translateZ(-100px) scale(2)`
            }}
          />

          {/* Glow Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/80" />

          {/* Floating Particles (Simulated) */}
          <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-cyan-400 rounded-full animate-ping opacity-20" />
          <div className="absolute top-3/4 right-1/4 w-3 h-3 bg-blue-500 rounded-full animate-bounce opacity-20 delay-700" />
        </div>
      )}

      {/* Persona 5: Geometric Pattern & Red Accent */}
      {theme === 'persona' && (
        <div className="absolute inset-0 z-0 bg-[#1a1a1a] overflow-hidden">
          {/* Date & Weather Widget */}
          <DateDisplay />

          {/* Halftone Comic Overlay */}
          <div className="absolute inset-0 z-10 opacity-10 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(circle, #000 2px, transparent 2.5px)',
              backgroundSize: '8px 8px'
            }}
          />

          {/* Live Wallpaper Video */}
          <video
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-screen pointer-events-none"
          >
            <source src="/video/persona_bg.mp4" type="video/mp4" />
          </video>

          {/* Animated Background Pattern */}
          <div className="absolute inset-0 opacity-20 persona-bg-pattern animate-[pulse_4s_ease-in-out_infinite]" />

          {/* Dynamic Red Slashes */}
          <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
            <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] bg-transparent border-[40px] border-[#D8000C]/20 transform rotate-12 animate-[spin_60s_linear_infinite]" />
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#D8000C] opacity-10 blur-[100px] rounded-full mix-blend-screen" />
          </div>

          {/* Character Decoration */}
          <div className="absolute bottom-[-20px] -right-10 w-[200px] sm:w-[300px] md:w-[500px] md:right-[10%] z-20 pointer-events-none animate-[slideInRight_0.8s_ease-out] opacity-80 md:opacity-100">
            <img
              src="/assets/persona_thief.png"
              alt="Phantom Thief"
              className="w-full h-full object-contain drop-shadow-[5px_5px_0px_rgba(0,0,0,0.5)] md:drop-shadow-[10px_10px_0px_rgba(0,0,0,0.5)]"
            />
          </div>
        </div>
      )}

      <div className="relative z-10 w-full max-w-5xl mx-auto">

        {/* Main Content Container with Tilt Effect */}
        <div
          className="transition-transform duration-100 ease-out"
          style={{
            transform: `
                    rotateY(${mousePos.x * 3}deg) 
                    rotateX(${mousePos.y * -3}deg)
                    translateZ(20px)
                `
          }}
        >
          <div className={cn(
            "flex flex-col gap-8 items-center text-center p-12 sm:p-16 relative",
            theme === 'cyber'
              ? "bg-slate-900/40 backdrop-blur-md rounded-3xl border border-cyan-500/30 shadow-[0_0_50px_rgba(6,182,212,0.1)]"
              : "bg-black shadow-[15px_15px_0px_#D8000C] transform -skew-x-2"
          )}
            style={theme === 'persona' ? {
              clipPath: 'polygon(1% 0%, 99% 1%, 100% 98%, 0% 100%)',
              border: '2px solid #fff'
            } : {}}
          >

            {/* Persona Theme: Floating "Take Your Time" decorative stars */}
            {theme === 'persona' && (
              <>
                <Star className="absolute top-4 left-4 text-white w-8 h-8 animate-spin-slow fill-white" />
                <Star className="absolute bottom-10 right-10 text-[#D8000C] w-12 h-12 animate-pulse fill-[#D8000C]" />

                {/* Tape Effect on Top Right */}
                <div className="absolute -top-6 -right-10 bg-[#f0f0f0] text-black font-black px-8 py-2 transform rotate-12 shadow-lg z-20">
                  CONFIDANT
                </div>
              </>
            )}

            {/* Status Badge */}
            <div className={cn(
              "inline-flex items-center gap-2 px-6 py-2 transition-all duration-300 z-10",
              theme === 'cyber'
                ? "rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/50 shadow-[0_0_15px_rgba(6,182,212,0.3)] animate-pulse"
                : "bg-white text-black font-black text-xl border-4 border-black transform -rotate-2 skew-x-[-10deg] shadow-[4px_4px_0px_rgba(0,0,0,0.5)] absolute -top-10 left-10"
            )}>
              <div className={cn(
                "w-3 h-3 rounded-full",
                theme === 'cyber' ? "bg-cyan-400 animate-ping" : "bg-[#D8000C] animate-pulse"
              )} />
              <span className="font-black uppercase tracking-widest">{t('home.available')}</span>
            </div>

            {/* Headline - ASYMMETRICAL LAYOUT */}
            <div className="space-y-0 relative z-10 mt-6 flex flex-col items-center">
              {/* "FRONT-END" - Huge and White */}
              <h1 className={cn(
                "tracking-tighter leading-[0.8] transition-all",
                theme === 'cyber'
                  ? "text-4xl sm:text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-200 to-blue-400 drop-shadow-[0_0_30px_rgba(6,182,212,0.5)]"
                  : "text-5xl sm:text-7xl md:text-9xl font-black text-white italic transform -skew-x-6 -rotate-1 drop-shadow-[5px_5px_0px_#000] hover:animate-[personaTextGlitch_0.3s_infinite]"
              )}>
                {theme === 'persona' ? "FRONT-END" : t('home.role')}
              </h1>

              {/* "Developer" - Red Box, overlapping, re-balanced */}
              <div className={cn(
                theme === 'cyber' ? "mt-4 text-2xl sm:text-4xl text-cyan-400 font-mono" : "inline-block bg-[#D8000C] text-white px-4 sm:px-8 py-2 transform skew-x-[-10deg] rotate-2 mt-[-5px] sm:mt-[-15px] relative z-20 shadow-[10px_10px_0px_rgba(0,0,0,0.8)]"
              )}>
                <div className={cn(
                  theme === 'persona' ? "transform skew-x-[10deg] text-3xl sm:text-5xl md:text-7xl font-black italic tracking-tighter" : ""
                )}>
                  {theme === 'persona' ? "Developer" : (
                    <TypewriterEffect
                      text={t('home.developer')}
                      startDelay={500}
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Description */}
            <p className={cn(
              "text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed mt-8 font-bold",
              theme === 'cyber' ? "text-slate-300" : "text-white text-center drop-shadow-md"
            )}>
              {t('home.description')}
            </p>

            {/* Quick Access Links section - Moved Up */}
            {/* Removed as per user request to move to Navbar */}

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-6 mt-12 justify-center items-center">
              <button
                onClick={() => navigate('/portfolio')}
                className={cn(
                  "relative group flex items-center gap-3 px-12 py-6 font-black text-2xl transition-all duration-300 overflow-hidden",
                  theme === 'cyber'
                    ? "bg-transparent text-cyan-400 border border-cyan-500 rounded-xl hover:bg-cyan-500/10 hover:shadow-[0_0_40px_rgba(6,182,212,0.4)]"
                    : "bg-[#D8000C] text-white border-4 border-white shadow-[8px_8px_0px_0px_black] hover:bg-black hover:text-[#D8000C] hover:border-[#D8000C] hover:translate-x-[-4px] hover:translate-y-[-4px] hover:shadow-[12px_12px_0px_0px_white] transform -skew-x-12 rotate-2"
                )}
              >
                {/* Cyber Glitch Overlay */}
                {theme === 'cyber' && (
                  <div className="absolute inset-0 w-full h-full bg-cyan-400/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500 skew-x-12" />
                )}

                <span className="relative">{t('home.viewProjects')}</span>
                {theme === 'cyber' ? <Zap className="group-hover:text-yellow-300 transition-colors" /> : <Star className="fill-current group-hover:animate-spin transition-transform duration-500" />}
              </button>

              <div className="flex items-center gap-4">
                {socialLinks.map((link, index) => (
                  <a
                    key={index}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      "p-4 transition-all duration-300 group relative",
                      theme === 'cyber'
                        ? "bg-slate-800/50 text-slate-400 rounded-full hover:text-cyan-400 hover:bg-slate-800 hover:scale-110 hover:shadow-[0_0_20px_rgba(6,182,212,0.4)]"
                        : "bg-black text-[#D8000C] border-2 border-[#D8000C] hover:bg-[#D8000C] hover:text-white transform hover:rotate-12 hover:scale-110 shadow-[4px_4px_0px_white]"
                    )}
                    aria-label={link.label}
                  >
                    <link.icon size={28} className={cn(theme === 'manga' && "stroke-[2.5px]")} />
                  </a>
                ))}
              </div>
            </div>

            {/* Quick Access Links section moved up */}

          </div>
        </div>

      </div>
    </div>
  );
};

export default Home;
