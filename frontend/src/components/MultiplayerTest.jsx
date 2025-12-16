import React, { useState, useEffect } from 'react';
import { socket } from '../services/socket';

export default function MultiplayerTest() {
    const [isConnected, setIsConnected] = useState(socket.connected);
    const [lastPong, setLastPong] = useState(null);

    const [username, setUsername] = useState('');
    const [isJoined, setIsJoined] = useState(false);
    const [onlineUsers, setOnlineUsers] = useState([]);

    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        function onConnect() {
            setIsConnected(true);
        }

        function onDisconnect() {
            setIsConnected(false);
            setIsJoined(false);
        }

        function onPong(value) {
            setLastPong(value.timestamp);
        }

        function onUserList(users) {
            setOnlineUsers(users);
        }

        socket.connect();

        socket.on('connect', onConnect);
        socket.on('disconnect', onDisconnect);
        socket.on('pong', onPong);
        socket.on('user_list', onUserList);

        return () => {
            socket.off('connect', onConnect);
            socket.off('disconnect', onDisconnect);
            socket.off('pong', onPong);
            socket.off('user_list', onUserList);
            socket.disconnect();
        };
    }, []);

    const sendPing = () => {
        socket.emit('ping', 'Hello from client');
    };

    const handleJoin = () => {
        if (username.trim()) {
            socket.emit('set_username', username);
            setIsJoined(true);
            localStorage.setItem('username', username);
        }
    };

    useEffect(() => {
        const savedName = localStorage.getItem('username');
        if (savedName) {
            setUsername(savedName);
        }
    }, []);

    return (
        <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="mb-2 px-3 py-1 bg-gray-800 text-white rounded shadow-lg text-sm hover:bg-gray-700 transition-colors flex items-center gap-2"
            >
                <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
                {isOpen ? 'Hide Multiplayer' : 'Show Multiplayer'}
            </button>

            {isOpen && (
                <div className="p-4 bg-gray-800 text-white rounded-lg shadow-lg w-64 animate-in slide-in-from-bottom-5">
                    <h3 className="font-bold mb-2">Multiplayer Status</h3>
                    <div className="flex items-center gap-2 mb-2">
                        <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
                        <span>{isConnected ? 'Connected' : 'Disconnected'}</span>
                    </div>

                    {!isJoined ? (
                        <div className="flex gap-2 mb-2">
                            <input
                                type="text"
                                placeholder="Enter Name"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full px-2 py-1 text-black rounded text-sm"
                            />
                            <button
                                onClick={handleJoin}
                                className="px-3 py-1 bg-green-500 hover:bg-green-600 rounded text-sm transition-colors"
                                disabled={!isConnected}
                            >
                                Join
                            </button>
                        </div>
                    ) : (
                        <div className="mb-2">
                            <div className="text-sm text-green-400 mb-1">Signed in as: {username}</div>
                            <div className="max-h-32 overflow-y-auto bg-gray-700 rounded p-2">
                                <div className="text-xs text-gray-400 mb-1">Online Users ({onlineUsers.length}):</div>
                                {onlineUsers.map((user, index) => (
                                    <div key={index} className="text-sm">• {user}</div>
                                ))}
                            </div>
                        </div>
                    )}

                    <button
                        onClick={sendPing}
                        className="px-3 py-1 bg-blue-500 hover:bg-blue-600 rounded text-sm transition-colors w-full"
                    >
                        Send Ping
                    </button>
                    {lastPong && (
                        <div className="mt-2 text-xs text-gray-400">
                            Last Pong: {new Date(lastPong).toLocaleTimeString()}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
