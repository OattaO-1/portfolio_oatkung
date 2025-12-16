import { useState, useEffect } from 'react';
import { socket } from '../services/socket';
import { useTheme } from '../context/ThemeContext';
import { cn } from '../utils/cn';
import { ArrowLeft, User, RotateCw, RotateCcw, Plus } from 'lucide-react';

import confetti from 'canvas-confetti';

const COLORS = {
    red: 'bg-red-500',
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    yellow: 'bg-yellow-400',
    wild: 'bg-gradient-to-br from-red-500 via-yellow-400 to-blue-500' // Rainbow
};

const UnoGame = ({ onBack }) => {
    const { theme } = useTheme();

    // Game State
    const [gameState, setGameState] = useState('lobby'); // lobby, playing, ended
    const [roomId, setRoomId] = useState('');
    const [players, setPlayers] = useState([]); // [{id, username, cardCount}]
    const [myHand, setMyHand] = useState([]);
    const [topCard, setTopCard] = useState(null);
    const [currentColor, setCurrentColor] = useState('wild');
    const [turnIndex, setTurnIndex] = useState(0);
    const [winner, setWinner] = useState(null);
    const [isOwner, setIsOwner] = useState(false);
    const [showColorPicker, setShowColorPicker] = useState(false);
    const [pendingCardIndex, setPendingCardIndex] = useState(null); // Card waiting for color pick

    const [statusMsg, setStatusMsg] = useState('Enter a Room ID to start');

    useEffect(() => {
        socket.connect();

        const onUnoStateUpdate = (data) => {
            setPlayers(data.players);
            if (data.status) setGameState(data.status);
            if (data.isOwner !== undefined) setIsOwner(data.isOwner);
            setStatusMsg('Waiting for players...');
        };

        const onGameStarted = (data) => {
            setGameState('playing');
            setMyHand(data.hand);
            setTopCard(data.topCard);
            setCurrentColor(data.currentColor);
            setTurnIndex(data.turnIndex);
            setPlayers(data.players);
            setStatusMsg('Game Started!');
        };

        const onUpdate = (data) => {
            setTopCard(data.topCard);
            setCurrentColor(data.currentColor);
            setTurnIndex(data.turnIndex);
            setPlayers(data.players);
            if (data.lastMove) {
                setStatusMsg(`${data.lastMove.player || 'Someone'} ${data.lastMove.action || 'played a card'}`);
            }
        };

        const onHandUpdate = (hand) => {
            setMyHand(hand);
        };

        const onGameOver = (data) => {
            setGameState('ended');
            setWinner(data.winner);

            // Trigger Confetti
            const duration = 3000;
            const end = Date.now() + duration;

            (function frame() {
                confetti({
                    particleCount: 5,
                    angle: 60,
                    spread: 55,
                    origin: { x: 0 },
                    colors: ['#D8000C', '#FFD700', '#000000', '#FFFFFF'] // Persona colors
                });
                confetti({
                    particleCount: 5,
                    angle: 120,
                    spread: 55,
                    origin: { x: 1 },
                    colors: ['#00FFFF', '#FF00FF', '#FFFF00'] // Cyber colors
                });

                if (Date.now() < end) {
                    requestAnimationFrame(frame);
                }
            }());
        };

        const onError = (msg) => alert(msg);

        socket.on("uno_state_update", onUnoStateUpdate);
        socket.on("uno_game_started", onGameStarted);
        socket.on("uno_update", onUpdate);
        socket.on("uno_hand_update", onHandUpdate);
        socket.on("uno_game_over", onGameOver);
        socket.on("uno_error", onError);

        return () => {
            socket.off("uno_state_update", onUnoStateUpdate);
            socket.off("uno_game_started", onGameStarted);
            socket.off("uno_update", onUpdate);
            socket.off("uno_hand_update", onHandUpdate);
            socket.off("uno_game_over", onGameOver);
            socket.off("uno_error", onError);
        };
    }, []);

    const joinRoom = () => {
        if (!roomId.trim()) return;
        socket.emit("join_uno", roomId);
    };

    const startGame = () => {
        socket.emit("start_uno", roomId);
    };

    const playCard = (index) => {
        const card = myHand[index];
        // Check local validity first for UI feedback
        // But actual logic on server

        if (card.color === 'wild') {
            setPendingCardIndex(index);
            setShowColorPicker(true);
            return;
        }

        socket.emit("play_uno_card", { roomId, cardIndex: index });
    };

    const confirmWild = (color) => {
        socket.emit("play_uno_card", { roomId, cardIndex: pendingCardIndex, colorChoice: color });
        setShowColorPicker(false);
        setPendingCardIndex(null);
    };

    const drawCard = () => {
        socket.emit("draw_uno_card", { roomId });
    };

    const addBot = () => {
        socket.emit("add_bot", roomId);
    };

    // --- Helper to position players around table ---
    // Returns ordered array [Bottom(Me), Left, Top, Right]
    const getOrderedPlayers = () => {
        if (players.length === 0) return [];
        const myIndex = players.findIndex(p => p.id === socket.id);
        if (myIndex === -1) return players; // Spectator view?

        const ordered = [];
        for (let i = 0; i < players.length; i++) {
            ordered.push(players[(myIndex + i) % players.length]);
        }
        return ordered;
    };

    const orderedPlayers = getOrderedPlayers();
    const isMyTurn = players[turnIndex]?.id === socket.id;

    // --- Render Card ---
    const Card = ({ card, onClick, className, hidden }) => {
        if (hidden) {
            return (
                <div className={cn(
                    "w-12 h-16 md:w-16 md:h-24 rounded-lg bg-black border-2 border-white flex items-center justify-center shadow-md",
                    "bg-[url('https://www.transparenttextures.com/patterns/diagmonds-light.png')]",
                    className
                )}>
                    <div className="w-8 h-12 rounded-full border-2 border-red-500 rotate-12 bg-yellow-400"></div>
                </div>
            );
        }

        let bgColor = COLORS[card.color] || 'bg-gray-700';
        if (card.color === 'wild') bgColor = 'bg-black border-2 border-white'; // Special wild look

        return (
            <button
                onClick={onClick}
                className={cn(
                    "w-14 h-20 md:w-20 md:h-28 rounded-xl flex flex-col items-center justify-center relative shadow-lg transform transition-transform hover:-translate-y-2 select-none",
                    bgColor,
                    className
                )}
            >
                {/* Center Value */}
                <div className="bg-white text-black font-black text-xl md:text-3xl rounded-full w-10 h-10 md:w-12 md:h-12 flex items-center justify-center border-2 border-gray-200">
                    {card.type === 'wild' ? '🌈' :
                        card.type === 'wild_draw4' ? '+4' :
                            card.value === 'draw2' ? '+2' :
                                card.value === 'skip' ? '🚫' :
                                    card.value === 'reverse' ? '⇄' :
                                        card.value}
                </div>
                {/* Corner Value */}
                <div className="absolute top-1 left-1 text-xs md:text-sm font-bold text-white drop-shadow-md">
                    {card.value}
                </div>
            </button>
        );
    };

    return (
        <div className={cn(
            "w-full max-w-6xl mx-auto min-h-screen p-4 flex flex-col font-['Inter'] relative overflow-hidden",
            theme === 'cyber' ? "text-cyan-400" : "text-black"
        )}>
            {/* --- Color Picker Overlay --- */}
            {showColorPicker && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
                    <div className="bg-white p-6 rounded-2xl animate-in zoom-in">
                        <h3 className="text-xl font-bold mb-4 text-black text-center">Pick a Color</h3>
                        <div className="grid grid-cols-2 gap-4">
                            {['red', 'blue', 'green', 'yellow'].map(c => (
                                <button
                                    key={c}
                                    onClick={() => confirmWild(c)}
                                    className={`w-24 h-24 rounded-xl ${COLORS[c]} shadow-xl hover:scale-105 transition-transform`}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* --- Lobby --- */}
            {gameState === 'lobby' && (
                <div className="flex-1 flex flex-col items-center justify-center animate-in fade-in space-y-8">
                    <h1 className="text-6xl font-black tracking-tighter uppercase mb-4 text-center">UNO <span className="text-yellow-400">ONLINE</span></h1>

                    <div className="bg-white/5 p-8 rounded-2xl border border-white/10 backdrop-blur-md w-full max-w-md space-y-4">
                        {!players.some(p => p.id === socket.id) ? (
                            <>
                                <input
                                    type="text"
                                    placeholder="Enter Room Name"
                                    className="w-full px-4 py-3 rounded-lg bg-black/50 border border-gray-600 focus:border-cyan-500 outline-none text-white text-lg"
                                    value={roomId}
                                    onChange={e => setRoomId(e.target.value)}
                                />
                                <button
                                    onClick={joinRoom}
                                    className="w-full py-4 bg-gradient-to-r from-red-600 to-yellow-500 rounded-lg text-white font-black text-xl hover:scale-105 transition-transform"
                                >
                                    JOIN ROOM
                                </button>
                            </>
                        ) : (
                            <div className="text-center space-y-4">
                                <h3 className="text-xl font-bold">Room: {roomId}</h3>
                                <div className="space-y-2">
                                    {players.map(p => (
                                        <div key={p.id} className="flex items-center gap-2 p-3 bg-black/30 rounded-lg border border-white/5">
                                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-purple-500 flex items-center justify-center">
                                                {p.isBot ? <User size={16} className="text-white opacity-50" /> : <User size={16} className="text-white" />}
                                            </div>
                                            <span className="font-bold">{p.username}</span>
                                            {p.id === socket.id && <span className="text-xs text-gray-400">(You)</span>}
                                        </div>
                                    ))}
                                </div>
                                <div className="pt-4 border-t border-white/10 space-y-3">
                                    {isOwner && players.length < 4 && (
                                        <button onClick={addBot} className="w-full py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-lg flex items-center justify-center gap-2">
                                            <Plus size={18} /> Add Bot Player
                                        </button>
                                    )}
                                    {isOwner && players.length >= 2 ? (
                                        <button onClick={startGame} className="w-full py-3 bg-green-500 hover:bg-green-400 text-black font-black rounded-xl text-lg animate-pulse">
                                            START GAME
                                        </button>
                                    ) : (
                                        <p className="text-sm opacity-60">Waiting for host to start (Need 2+ players)...</p>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                    <button onClick={onBack} className="text-gray-500 hover:text-white underline">Back to Hub</button>
                </div>
            )}

            {/* --- Game Board --- */}
            {gameState === 'playing' && (
                <div className="flex-1 relative flex flex-col">
                    {/* Header Info */}
                    <div className="flex justify-between items-center mb-4 z-10">
                        <button onClick={onBack} className="flex items-center gap-2 bg-black/30 px-3 py-1 rounded-full"><ArrowLeft size={16} /> Quit</button>
                        <div className="bg-black/50 px-4 py-2 rounded-full border border-white/10 font-bold backdrop-blur-sm">
                            {statusMsg}
                        </div>
                        <div></div>
                    </div>

                    {/* Table Area */}
                    <div className="flex-1 relative flex items-center justify-center">

                        {/* --- Opponents --- */}
                        {/* Top (Player 2 from me) */}
                        {orderedPlayers[2] && (
                            <div className="absolute top-0 flex flex-col items-center">
                                <div className="flex gap-[-10px]">
                                    {Array(orderedPlayers[2].cardCount).fill(0).map((_, i) => (
                                        <Card key={i} hidden className="w-8 h-12 md:w-10 md:h-16 -ml-4" />
                                    ))}
                                </div>
                                <div className={`mt-2 flex items-center gap-2 px-3 py-1 rounded-full ${players[turnIndex]?.id === orderedPlayers[2].id ? 'bg-yellow-400 text-black animate-pulse' : 'bg-black/40'}`}>
                                    <User size={14} /> {orderedPlayers[2].username}
                                </div>
                            </div>
                        )}

                        {/* Left (Player 1 from me) */}
                        {orderedPlayers[1] && (
                            <div className="absolute left-0 top-1/2 -translate-y-1/2 flex flex-col items-center -rotate-90 origin-left">
                                <div className="flex gap-[-10px]">
                                    {Array(orderedPlayers[1].cardCount).fill(0).map((_, i) => (
                                        <Card key={i} hidden className="w-8 h-12 md:w-10 md:h-16 -ml-4" />
                                    ))}
                                </div>
                                <div className={`mt-2 flex items-center gap-2 px-3 py-1 rounded-full transform rotate-180 ${players[turnIndex]?.id === orderedPlayers[1].id ? 'bg-yellow-400 text-black animate-pulse' : 'bg-black/40'}`}>
                                    <User size={14} /> {orderedPlayers[1].username}
                                </div>
                            </div>
                        )}

                        {/* Right (Player 3 from me) */}
                        {orderedPlayers[3] && (
                            <div className="absolute right-0 top-1/2 -translate-y-1/2 flex flex-col items-center rotate-90 origin-right">
                                <div className="flex gap-[-10px]">
                                    {Array(orderedPlayers[3].cardCount).fill(0).map((_, i) => (
                                        <Card key={i} hidden className="w-8 h-12 md:w-10 md:h-16 -ml-4" />
                                    ))}
                                </div>
                                <div className={`mt-2 flex items-center gap-2 px-3 py-1 rounded-full ${players[turnIndex]?.id === orderedPlayers[3].id ? 'bg-yellow-400 text-black animate-pulse' : 'bg-black/40'}`}>
                                    <User size={14} /> {orderedPlayers[3].username}
                                </div>
                            </div>
                        )}

                        {/* Center Decks */}
                        <div className="flex items-center gap-8 z-0">
                            {/* Draw Pile */}
                            <div
                                onClick={isMyTurn ? drawCard : undefined}
                                className={`w-24 h-36 md:w-32 md:h-48 rounded-xl bg-black border-4 border-white shadow-2xl flex items-center justify-center cursor-pointer transition-transform ${isMyTurn ? 'hover:scale-105 ring-4 ring-white/50' : 'opacity-80'}`}
                            >
                                <span className="font-black text-2xl text-red-500 -rotate-12 italic">UNO</span>
                            </div>

                            {/* Discard Pile */}
                            <div className="relative">
                                {topCard && (
                                    <Card
                                        card={topCard}
                                        className={`w-24 h-36 md:w-32 md:h-48 text-4xl pointer-events-none rotate-6`} // Slight rotation for flair
                                    />
                                )}
                                {/* Color Indicator Halo */}
                                <div className={`absolute -inset-4 rounded-full blur-xl -z-10 opacity-60 ${COLORS[currentColor]}`}></div>
                            </div>
                        </div>

                    </div>

                    {/* --- My Hand (Bottom) --- */}
                    <div className="mt-8 relative h-32 md:h-40 flex items-center justify-center perspective-1000">
                        {/* My Turn Indicator */}
                        {isMyTurn && (
                            <div className="absolute -top-12 bg-yellow-400 text-black font-black px-6 py-2 rounded-full animate-bounce shadow-lg z-20">
                                YOUR TURN
                            </div>
                        )}

                        <div className="flex -space-x-4 md:-space-x-8 hover:space-x-0 transition-all duration-300 px-4 overflow-x-auto py-4 max-w-full">
                            {myHand.map((card, i) => (
                                <Card
                                    key={i}
                                    card={card}
                                    onClick={() => isMyTurn && playCard(i)}
                                    className={`flex-shrink-0 cursor-pointer ${!isMyTurn && 'opacity-70 grayscale'}`}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Game Over Screen */}
            {gameState === 'ended' && (
                <div className="absolute inset-0 z-50 bg-black/90 flex flex-col items-center justify-center animate-in zoom-in">
                    <h1 className="text-6xl font-black text-yellow-400 mb-4">GAME OVER</h1>
                    <div className="text-4xl text-white mb-8">
                        Winner: <span className="font-bold">{winner}</span>
                    </div>
                    <button onClick={() => window.location.reload()} className="px-8 py-4 bg-white text-black font-black rounded-xl text-xl hover:scale-110 transition-transform">
                        Back to Menu
                    </button>
                </div>
            )}
        </div>
    );
};

export default UnoGame;
