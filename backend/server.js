const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*", // Allow any origin for LAN/WiFi play
        methods: ["GET", "POST"]
    }
});

const onlineUsers = {};

io.on('connection', (socket) => {
    console.log(`User Connected: ${socket.id}`);

    // Basic ping-pong for connectivity test
    socket.on("ping", (data) => {
        console.log("Ping received:", data);
        socket.emit("pong", { message: "Pong from server", timestamp: new Date() });
    });

    socket.on('set_username', (username) => {
        onlineUsers[socket.id] = username;
        io.emit('user_list', Object.values(onlineUsers));
    });

    socket.on('disconnect', () => {
        console.log(`User Disconnected: ${socket.id}`);
        delete onlineUsers[socket.id];
        io.emit('user_list', Object.values(onlineUsers));
    });

    // --- Chess Room Logic ---

    // Join a room
    socket.on("join_room", (roomId) => {
        // Leave previous rooms (except default socket room)
        const rooms = Array.from(socket.rooms).filter(r => r !== socket.id);
        rooms.forEach((r) => socket.leave(r));

        socket.join(roomId);
        console.log(`User ${socket.id} joined room: ${roomId}`);
        
        // Count users in the room
        const room = io.sockets.adapter.rooms.get(roomId);
        const userCount = room ? room.size : 0;

        // Assign color: 1st player = white, 2nd player = black
        let color = 'w'; 
        if (userCount === 2) {
             color = 'b';
        } else if (userCount > 2) {
             // Room full (spectator or error)
             socket.emit("room_error", "Room is full");
             return;
        }

        socket.emit("room_joined", { roomId, color });
        
        // Notify others in room
        if (userCount === 2) {
             io.to(roomId).emit("game_start", { msg: "Game Started!" });
        }
    });

    // Relay Chess Move
    socket.on("chess_move", (data) => { // data = { roomId, move, fen }
        socket.to(data.roomId).emit("opponent_move", data);
    });

    // --- Tic-Tac-Toe Logic ---
    socket.on("tictactoe_move", (data) => { // data = { roomId, index, player }
        socket.to(data.roomId).emit("tictactoe_opponent_move", data);
    });

    socket.on("tictactoe_reset", (data) => { // data = { roomId }
        socket.to(data.roomId).emit("tictactoe_reset_game");
    });

    // --- Checkers Logic ---
    socket.on("checkers_move", (data) => { // data = { roomId, move, from }
        socket.to(data.roomId).emit("checkers_opponent_move", data);
    });
    // --- UNO Logic ---
    
    // Store UNO State in memory (Production would use Redis)
    // Map<roomId, { players: [], deck: [], discard: [], turn: 0, direction: 1, currentColor: '', status: 'waiting' }>
    const checkUnoWin = (room) => {
        const currentPlayer = room.players[room.turn];
        if (currentPlayer.hand.length === 0) {
            io.to(room.id).emit("uno_game_over", { winner: currentPlayer.username });
            room.status = 'ended';
            return true;
        }
        return false;
    };

    const handleBotTurn = (room) => {
        if (room.status !== 'playing') return;
        
        const botIndex = room.turn;
        const bot = room.players[botIndex];
        if (!bot || !bot.isBot) return;

        setTimeout(() => {
            if (room.status !== 'playing') return;

            const top = room.discard[room.discard.length - 1];
            const hand = bot.hand;
            let playIndex = -1;
            let wildColor = 'red';

            // Strategy: First valid card
            playIndex = hand.findIndex(card => {
                if (card.color === 'wild' || card.type === 'wild_draw4') return true;
                if (card.color === room.currentColor || card.value === top.value) return true;
                return false;
            });

            if (playIndex !== -1) {
                const card = hand[playIndex];
                hand.splice(playIndex, 1);
                room.discard.push(card);
                
                if (card.color === 'wild') {
                    // Pick most common color
                    const counts = { red: 0, blue: 0, green: 0, yellow: 0 };
                    hand.forEach(c => { if(c.color !== 'wild') counts[c.color]++; });
                    wildColor = Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b);
                    room.currentColor = wildColor;
                } else {
                    room.currentColor = card.color;
                }

                if (checkUnoWin(room)) return;

                let skipNext = false;
                if (card.value === 'reverse') {
                    if (room.players.length === 2) skipNext = true;
                    else room.direction *= -1;
                } else if (card.value === 'skip') {
                    skipNext = true;
                } else if (card.value === 'draw2') {
                    const victimIndex = (room.turn + room.direction + room.players.length) % room.players.length;
                    const victim = room.players[victimIndex];
                    victim.hand.push(...room.deck.splice(0, 2));
                    skipNext = true;
                } else if (card.value === 'draw4') {
                     const victimIndex = (room.turn + room.direction + room.players.length) % room.players.length;
                     const victim = room.players[victimIndex];
                     victim.hand.push(...room.deck.splice(0, 4));
                     skipNext = true;
                }

                io.to(room.id).emit("uno_update", {
                    topCard: room.discard[room.discard.length - 1],
                    currentColor: room.currentColor,
                    turnIndex: room.turn, 
                    lastMove: { player: bot.username, card: card },
                    players: room.players.map(pl => ({ id: pl.id, username: pl.username, cardCount: pl.hand.length }))
                });

                nextTurn(room, skipNext);

            } else {
                // Draw
                if (room.deck.length === 0) {
                     const top = room.discard.pop();
                     room.deck = room.discard.sort(() => Math.random() - 0.5);
                     room.discard = [top];
                     if(room.deck.length === 0) return; // Empty deck
                }
                const newCard = room.deck.pop();
                bot.hand.push(newCard);
                
                io.to(room.id).emit("uno_update", {
                    topCard: room.discard[room.discard.length - 1],
                    currentColor: room.currentColor,
                    turnIndex: room.turn,
                    lastMove: { player: bot.username, action: 'drew a card' },
                    players: room.players.map(pl => ({ id: pl.id, username: pl.username, cardCount: pl.hand.length }))
                });
                nextTurn(room);
            }
        }, 1500);
    };

    const nextTurn = (room, skip = false) => {
        let next = room.turn + (room.direction * (skip ? 2 : 1));
        const count = room.players.length;
        room.turn = ((next % count) + count) % count;
        
        // Trigger bot if next player is bot
        const nextPlayer = room.players[room.turn];
        if (nextPlayer && nextPlayer.isBot) {
            handleBotTurn(room);
        }
    };

    const generateUnoDeck = () => {
        const colors = ['red', 'blue', 'green', 'yellow'];
        const deck = [];
        
        colors.forEach(color => {
            deck.push({ color, value: '0', type: 'number' }); // One 0
            for (let i = 1; i <= 9; i++) { // Two 1-9
                deck.push({ color, value: i.toString(), type: 'number' });
                deck.push({ color, value: i.toString(), type: 'number' });
            }
            // Special cards (Two of each)
            ['skip', 'reverse', 'draw2'].forEach(type => {
                deck.push({ color, value: type, type: 'action' });
                deck.push({ color, value: type, type: 'action' });
            });
        });

        // Wilds (4 of each)
        for (let i = 0; i < 4; i++) {
            deck.push({ color: 'wild', value: 'wild', type: 'wild' });
            deck.push({ color: 'wild', value: 'draw4', type: 'wild_draw4' });
        }

        return deck.sort(() => Math.random() - 0.5); // Shuffle
    };

    // Global room storage for UNO
    if (!global.unoRooms) {
        global.unoRooms = {};
    }

    socket.on("join_uno", (roomId) => {
        // Leave other rooms
        const currentRooms = Array.from(socket.rooms).filter(r => r !== socket.id);
        currentRooms.forEach(r => socket.leave(r));
        
        socket.join(roomId);
        
        if (!global.unoRooms[roomId]) {
            global.unoRooms[roomId] = {
                id: roomId,
                players: [], // { id, username, hand }
                deck: [],
                discard: [],
                turn: 0,
                direction: 1,
                status: 'waiting',
                currentColor: ''
            };
        }

        const room = global.unoRooms[roomId];
        
        // Prevent double join
        if (!room.players.find(p => p.id === socket.id)) {
            if (room.status === 'playing') {
                socket.emit("uno_error", "Game already in progress");
                return;
            }
            if (room.players.length >= 4) {
                 socket.emit("uno_error", "Room is full (Max 4)");
                 return;
            }

            room.players.push({
                id: socket.id,
                username: onlineUsers[socket.id] || `Player ${room.players.length + 1}`,
                hand: []
            });
        }

        // Notify everyone in room of update
        io.to(roomId).emit("uno_state_update", {
            players: room.players.map(p => ({ ...p, hand: p.hand.length })), // Hide cards from opponents
            status: room.status,
            myHand: [], // Will be filled individually later if needed or handled by client filter
            isOwner: room.players[0].id === socket.id
        });
    });

    socket.on("add_bot", (roomId) => {
        const room = global.unoRooms[roomId];
        // Only owner can add bots and only if room not full and not playing
        if (!room || room.players[0].id !== socket.id) return;
        if (room.status === 'playing' || room.players.length >= 4) return;

        const botId = `bot_${Date.now()}_${Math.random()}`;
        room.players.push({
            id: botId,
            username: `Bot ${room.players.length + 1}`,
            hand: [],
            isBot: true
        });

        io.to(roomId).emit("uno_state_update", {
            players: room.players.map(p => ({ ...p, hand: p.hand.length })),
            status: room.status,
            myHand: [],
            isOwner: room.players[0].id === socket.id
        });
    });

    socket.on("start_uno", (roomId) => {
        const room = global.unoRooms[roomId];
        if (!room || room.players[0].id !== socket.id) return; // Only owner
        if (room.players.length < 2) return; // Need 2+ players

        room.status = 'playing';
        room.deck = generateUnoDeck();
        room.players.forEach(p => {
            p.hand = room.deck.splice(0, 7); // Deal 7 cards
        });
        
        // Flip first card (retry if wild draw 4 - standard rule, or just allow it)
        let firstCard = room.deck.pop();
        while(firstCard.type === 'wild_draw4') { // Avoid nasty start
            room.deck.unshift(firstCard);
            firstCard = room.deck.pop();
        }
        room.discard = [firstCard];
        room.currentColor = firstCard.color === 'wild' ? 'red' : firstCard.color; // Default wild start color
        room.turn = 0;
        room.direction = 1;

        // Broadcast STATE
        room.players.forEach(p => {
            io.to(p.id).emit("uno_game_started", {
                hand: p.hand,
                topCard: room.discard[room.discard.length -1],
                currentColor: room.currentColor,
                turnIndex: room.turn,
                players: room.players.map(pl => ({ id: pl.id, username: pl.username, cardCount: pl.hand.length }))
            });
        });

        // Check if first player is bot (unlikely but safe)
        if (room.players[room.turn].isBot) {
            handleBotTurn(room);
        }
    });

    socket.on("play_uno_card", ({ roomId, cardIndex, colorChoice }) => { // colorChoice if wild
        const room = global.unoRooms[roomId];
        if (!room || room.status !== 'playing') return;

        const player = room.players.find(p => p.id === socket.id);
        const playerIndex = room.players.findIndex(p => p.id === socket.id);

        if (playerIndex !== room.turn) return; // Not your turn

        const card = player.hand[cardIndex];
        const top = room.discard[room.discard.length - 1];

        // Validation
        let isValid = false;
        if (card.color === 'wild' || card.type === 'wild_draw4') isValid = true; // Wilds always playable
        else if (card.color === room.currentColor || card.value === top.value) isValid = true; 
        
        if (!isValid) return;

        // Execute Move
        player.hand.splice(cardIndex, 1);
        room.discard.push(card);

        // Win Check
        if (checkUnoWin(room)) return;

        // Effects
        room.currentColor = (card.color === 'wild') ? (colorChoice || 'red') : card.color;
        
        let skipNext = false;

        if (card.value === 'reverse') {
            if (room.players.length === 2) {
                 skipNext = true; // In 2P, Reverse acts like Skip
            } else {
                 room.direction *= -1;
            }
        } else if (card.value === 'skip') {
            skipNext = true;
        } else if (card.value === 'draw2') {
            // Next player draws 2
            const victimIndex = (room.turn + room.direction + room.players.length) % room.players.length;
            const victim = room.players[victimIndex];
            victim.hand.push(...room.deck.splice(0, 2)); // Todo: Reshuffle if empty
            skipNext = true; // Actuall Draw2 skips the victim's turn too (Standard rules)
        } else if (card.value === 'draw4') {
             const victimIndex = (room.turn + room.direction + room.players.length) % room.players.length;
             const victim = room.players[victimIndex];
             victim.hand.push(...room.deck.splice(0, 4));
             skipNext = true;
        }

        nextTurn(room, skipNext);

        // Broadcast Update
        room.players.forEach(p => {
            io.to(p.id).emit("uno_update", {
                hand: p.id === room.players[room.turn]?.id ? p.hand : undefined, // Only send hand to current or just rely on tracking
                topCard: room.discard[room.discard.length - 1],
                currentColor: room.currentColor,
                turnIndex: room.turn,
                lastMove: { player: player.username, card: card },
                players: room.players.map(pl => ({ id: pl.id, username: pl.username, cardCount: pl.hand.length }))
            });
            // Also explicitly sync own hand
            io.to(p.id).emit("uno_hand_update", p.hand); 
        });
    });

    socket.on("draw_uno_card", ({ roomId }) => {
        const room = global.unoRooms[roomId];
        if (!room || room.status !== 'playing') return;
        if (room.players.findIndex(p => p.id === socket.id) !== room.turn) return;

        if (room.deck.length === 0) {
            // Reshuffle discard (keep top)
            const top = room.discard.pop();
            room.deck = room.discard.sort(() => Math.random() - 0.5);
            room.discard = [top];
            // If still empty (crazy edge case), just fail
            if(room.deck.length === 0) return;
        }

        const newCard = room.deck.pop();
        const player = room.players[room.turn];
        player.hand.push(newCard);

        // Auto-pass logic? Or allow play immediately?
        // Simple version: Draw triggers next turn immediately (House rule "Draw and Pass") 
        // OR return card to user to decide to play. Let's do: Give card, user stays on turn to play it if matching, or pass manually.
        // Actually for simplicity in V1: Draw 1 card, if playable play it, else pass automatically?
        // Let's implement: Draw 1 card. User state updates. They can play it if valid. If not, they must call "pass".
        // To simplify for USER REQUEST "Fast": Draw 1, auto-pass if not playable?
        // Let's Stick to standard: Receive card.
        
        io.to(player.id).emit("uno_hand_update", player.hand);
        
        // Simple logic for this iteration: Draw signals end of turn? 
        // Let's make "Draw" just advance turn for simplicity of UI flow today.
        // nextTurn(room);
        
        // Broadcast that they drew
        io.to(roomId).emit("uno_update", {
             topCard: room.discard[room.discard.length - 1],
             currentColor: room.currentColor,
             turnIndex: room.turn, // Still their turn? No let's pass to keep game fast
             lastMove: { player: player.username, action: 'drew a card' },
             players: room.players.map(pl => ({ id: pl.id, username: pl.username, cardCount: pl.hand.length }))
        });
        
        // Actually, let's just Pass turn after draw for mvp speed
        nextTurn(room);
        // Resend update with new Turn
         io.to(roomId).emit("uno_update", {
             topCard: room.discard[room.discard.length -1],
             currentColor: room.currentColor,
             turnIndex: room.turn,
             players: room.players.map(pl => ({ id: pl.id, username: pl.username, cardCount: pl.hand.length }))
         });
    });
});

const PORT = 3001; // Using 3001 to avoid conflict with frontend (usually 5173) or other default ports
server.listen(PORT, () => {
    console.log(`SERVER RUNNING ON PORT ${PORT}`);
});
