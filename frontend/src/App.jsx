import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Favorites from './pages/Favorites';
import Portfolio from './pages/Portfolio';
import Fortune from './pages/Fortune';
import Welcome from './pages/Welcome';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import GameHub from "./pages/GameHub";
import Timeline from "./pages/Timeline";
import CustomCursor from './components/CustomCursor';
import { cn } from './utils/cn';
import MultiplayerTest from './components/MultiplayerTest';

const AppContent = () => {
    const { theme } = useTheme();
    const [entered, setEntered] = useState(false);

    if (!entered) {
        return (
            <div className={cn(
                "min-h-screen transition-colors duration-300",
                theme === 'cyber' ? "bg-slate-900" : "bg-black"
            )}>
                <Welcome onEnter={() => setEntered(true)} />
            </div>
        );
    }

    const location = useLocation();

    return (
        <div className={cn(
            "min-h-screen transition-colors duration-300",
            theme === 'cyber' ? "bg-slate-900 text-white font-sans" : "bg-black text-white font-sans selection:bg-[#D8000C] selection:text-white"
        )}>
            <Navbar />
            <div className="perspective-container min-h-screen">
                <div
                    key={location.pathname}
                    className={cn(
                        "w-full min-h-screen",
                        theme === 'persona' && "persona-transition",
                        theme === 'cyber' && "cyber-transition",
                        theme === 'default' && "animate-[fadeInUp_0.5s_ease-out]"
                    )}
                >
                    <Routes location={location}>
                        <Route path="/" element={<Home />} />
                        <Route path="/favorites" element={<Favorites />} />
                        <Route path="/portfolio" element={<Portfolio />} />
                        <Route path="/timeline" element={<Timeline />} />
                        <Route path="/fortune" element={<Fortune />} />
                        <Route path="/games" element={<GameHub />} />
                    </Routes>
                </div>
            </div>
            <MultiplayerTest />
        </div>
    );
};

const App = () => {
    return (
        <ThemeProvider>
            <LanguageProvider>
                <Router>
                    <CustomCursor />
                    <AppContent />
                </Router>
            </LanguageProvider>
        </ThemeProvider>
    );
};

export default App;
