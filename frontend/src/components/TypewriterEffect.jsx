import { useState, useEffect } from 'react';

const TypewriterEffect = ({ text, delay = 50, startDelay = 0, className = '' }) => {
    const [displayedText, setDisplayedText] = useState('');
    const [currentIndex, setCurrentIndex] = useState(0);
    const [hasStarted, setHasStarted] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            setHasStarted(true);
        }, startDelay);
        return () => clearTimeout(timer);
    }, [startDelay]);

    useEffect(() => {
        if (!hasStarted) return;

        if (currentIndex < text.length) {
            const timeout = setTimeout(() => {
                setDisplayedText(prev => prev + text[currentIndex]);
                setCurrentIndex(prev => prev + 1);
            }, delay);

            return () => clearTimeout(timeout);
        }
    }, [currentIndex, delay, hasStarted, text]);

    return (
        <span className={className}>
            {displayedText}
            {currentIndex < text.length && <span className="animate-pulse">|</span>}
        </span>
    );
};

export default TypewriterEffect;
