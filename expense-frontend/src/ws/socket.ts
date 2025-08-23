import { io, Socket } from 'socket.io-client';
import { WS_URL } from '../lib/config';

let socket: Socket | null = null;

export function getSocket() {
	if (!socket) {
		socket = io(WS_URL, { autoConnect: true, transports: ['websocket'] });
	}
	return socket;
}