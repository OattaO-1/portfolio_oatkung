import { io } from 'socket.io-client';

// "undefined" means the URL will be computed from the `window.location` object
const URL = process.env.NODE_ENV === 'production' 
    ? undefined 
    : `http://${window.location.hostname}:3001`; // Connect to backend on the same IP

export const socket = io(URL, {
    autoConnect: false
});
