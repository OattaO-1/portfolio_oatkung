import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { cn } from '../utils/cn';

const CustomCursor = () => {
    const { theme } = useTheme();
    const cursorRef = useRef(null);
    const [isHovering, setIsHovering] = useState(false);
    const [isVisible, setIsVisible] = useState(false);

    // Use refs for values to avoid re-renders during loop
    const mousePos = useRef({ x: 0, y: 0 });
    const cursorPos = useRef({ x: 0, y: 0 });
    const requestRef = useRef();

    useEffect(() => {
        const handleMouseMove = (e) => {
            mousePos.current = { x: e.clientX, y: e.clientY };
            if (!isVisible) setIsVisible(true);
        };

        const handleMouseDown = () => setIsHovering(true);
        const handleMouseUp = () => setIsHovering(false);
        const handleMouseLeave = () => setIsVisible(false);
        const handleMouseEnter = () => setIsVisible(true);

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mousedown', handleMouseDown);
        window.addEventListener('mouseup', handleMouseUp);
        document.addEventListener('mouseleave', handleMouseLeave);
        document.addEventListener('mouseenter', handleMouseEnter);

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mousedown', handleMouseDown);
            window.removeEventListener('mouseup', handleMouseUp);
            document.removeEventListener('mouseleave', handleMouseLeave);
            document.removeEventListener('mouseenter', handleMouseEnter);
        };
    }, [isVisible]);

    // Animation Loop
    const animate = () => {
        if (cursorRef.current) {
            // Smooth Linear Interpolation (Lerp)
            // Adjust 0.2 to change smoothness (1 = instant, 0.1 = very slow)
            const speed = 0.25;

            cursorPos.current.x += (mousePos.current.x - cursorPos.current.x) * speed;
            cursorPos.current.y += (mousePos.current.y - cursorPos.current.y) * speed;

            cursorRef.current.style.transform = `translate3d(${cursorPos.current.x}px, ${cursorPos.current.y}px, 0) translate(-50%, -50%) scale(${isHovering ? 1.5 : 1})`;
            cursorRef.current.style.opacity = isVisible ? 1 : 0;
        }
        requestRef.current = requestAnimationFrame(animate);
    };

    useEffect(() => {
        requestRef.current = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(requestRef.current);
    }, [isHovering, isVisible]); // Re-bind if these state change, though ref access inside animate makes them stable-ish, scaling needs state

    // Check for hover targets
    useEffect(() => {
        const handleLinkHover = () => setIsHovering(true);
        const handleLinkLeave = () => setIsHovering(false);

        const applyListeners = () => {
            const clickableElements = document.querySelectorAll('a, button, input, select, textarea, [role="button"]');
            clickableElements.forEach(el => {
                el.addEventListener('mouseenter', handleLinkHover);
                el.addEventListener('mouseleave', handleLinkLeave);
            });
            return clickableElements;
        };

        const elements = applyListeners();
        const observer = new MutationObserver(applyListeners);
        observer.observe(document.body, { childList: true, subtree: true });

        return () => {
            elements.forEach(el => {
                el.removeEventListener('mouseenter', handleLinkHover);
                el.removeEventListener('mouseleave', handleLinkLeave);
            });
            observer.disconnect();
        };
    }, []);

    if (theme === 'default') return null;

    return (
        <div
            ref={cursorRef}
            className="hidden md:block fixed pointer-events-none z-[9999] will-change-transform top-0 left-0"
            style={{ opacity: 0 }} // Start hidden
        >
            {theme === 'cyber' && (
                <div className="relative">
                    <div className="w-2 h-2 bg-cyan-400 rounded-full shadow-[0_0_10px_#22d3ee]" />
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-8 h-8 border border-cyan-500/50 rounded-full animate-[spin_4s_linear_infinite]" />
                </div>
            )}

            {theme === 'persona' && (
                <div className="relative">
                    <div className={cn(
                        "w-6 h-6 bg-[#D8000C] transform rotate-45 border-2 border-black transition-all duration-200",
                        isHovering ? "rotate-90 scale-125 bg-black border-[#D8000C]" : ""
                    )} />
                </div>
            )}
        </div>
    );
};

export default CustomCursor;
