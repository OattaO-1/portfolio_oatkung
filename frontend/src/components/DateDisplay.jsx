import { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { cn } from '../utils/cn';
import { CloudRain, Sun, Cloud, Wind } from 'lucide-react';

const DateDisplay = () => {
    const { theme } = useTheme();
    const [date, setDate] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setDate(new Date()), 60000);
        return () => clearInterval(timer);
    }, []);

    if (theme !== 'persona') return null;

    const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const currentDay = days[date.getDay()];
    const currentMonth = date.getMonth() + 1;
    const currentDate = date.getDate();

    return (
        <div className="fixed top-24 left-4 z-40 font-black animate-[slideRight_0.5s_ease-out]">
            <div className="flex items-start">
                {/* Month/Day Block */}
                <div className="flex flex-col">
                    <div className="bg-black text-white px-2 py-1 text-4xl transform -skew-x-12 border-2 border-white shadow-[4px_4px_0px_#D8000C]">
                        {currentMonth}/{currentDate}
                    </div>
                    <div className="bg-[#D8000C] text-white px-2 text-xl text-center transform -skew-x-12 border-2 border-white border-t-0 -mt-1 ml-2 shadow-[4px_4px_0px_black]">
                        {currentDay}
                    </div>
                </div>

                {/* Weather Block - Connected visually */}
                <div className="ml-[-5px] mt-4 transform -rotate-12">
                    <div className="bg-white text-black p-2 rounded-full border-2 border-black animate-pulse">
                        <CloudRain size={24} />
                    </div>
                    <div className="bg-black text-white text-[10px] px-1 transform skew-x-12 mt-1">
                        RAIN
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DateDisplay;
