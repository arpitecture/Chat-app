import { useCallback, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';

const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:8080';
const REJECTIONS = ['Room is full', 'That name is taken', 'A name is required'];

export function useChat(username, onRejected) {
  const [messages, setMessages] = useState([]);
  const [status, setStatus] = useState('connecting'); // connecting | online | offline
  const [error, setError] = useState(null);
  const socketRef = useRef(null);

  useEffect(() => {
    if (!username) return;
    

    const socket = io(SERVER_URL, { auth: { username } });
    socketRef.current = socket;

    const showError = (text) => {
      setError(text);
      setTimeout(() => setError(null), 3000);
    };

    socket.on('connect', () => setStatus('online'));
    socket.on('disconnect', () => setStatus('offline'));

    socket.on('connect_error', (err) => {
      setStatus('offline');
      if (REJECTIONS.includes(err.message)) onRejected?.(err.message);
      else showError(err.message);
    });
    socket.on('cleared', (m) =>
      setMessages([{ type: 'system', text: `${m.by} cleared the chat`, ts: m.ts }])
    );

    socket.on('history', (list) => {
      
      setMessages(list.map((m) => ({ type: 'message', ...m })));
    });

    socket.on('chat:message', (m) =>
      setMessages((prev) => [...prev, { type: 'message', ...m }])
    );
    socket.on('system', (m) =>
      setMessages((prev) => [...prev, { type: 'system', ...m }])
    );
    socket.on('rate_limited', (m) => showError(m.text));

    return () => socket.disconnect();
  }, [username]);

  const send = useCallback((text) => {
    socketRef.current?.emit('chat:message', text);
  }, []);

  return { messages, status, error, send };
}