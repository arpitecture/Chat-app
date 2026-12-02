import { useEffect, useRef, useState } from 'react';
import { useChat } from './useChat';
import { avatarFor } from './Avatar.js';
import './App.css';

const KEY = 'chat-username';

function Join({ onJoin, notice }) {
  const [name, setName] = useState('');

  const submit = (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed) onJoin(trimmed);
  };

  return (
    <div className="join">
      <form className="join-card" onSubmit={submit}>
        <div className="logo">~</div>
        <h1>Hello there</h1>
        <p>Pick a name to join the conversation.</p>
        {notice && <p style={{ color: '#9c3a20', fontSize: 13 }}>{notice}</p>}
        <input
          autoFocus
          maxLength={20}
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button type="submit" disabled={!name.trim()}>
          Join chat
        </button>
      </form>
    </div>
  );
}

function Chat({ username, onRejected }) {
  const { messages, status, error, send } = useChat(username, onRejected);
  const [text, setText] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const submit = (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    send(trimmed);
    setText('');
  };

  const time = (ts) =>
    ts ? new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';

  return (
    <div className="chat">
      <header className="chat-header">
        <div>
          <h2>Common room</h2>
          <span className="subtitle">signed in as {username}</span>
        </div>
        <div className={`status ${status}`}>
          <span className="dot" />
          {status}
        </div>
      </header>

      <main className="messages">
        {messages.length === 0 && <p className="empty">No messages yet. Say hi 👋</p>}

        {messages.map((m, i) => {
          if (m.type === 'system') {
            return <div key={i} className="system">{m.text}</div>;
          } 
          const mine = m.user === username;
          const a = avatarFor(m.user);
          return (
            <div key={i} className={`row ${mine ? 'mine' : 'theirs'}`}>
            {!mine && (
              <span className="avatar" style={{ background: a.color }}>{a.initial}</span>
            )}
            <div className="msg">
              {!mine && <span className="author">{m.user}</span>}
              <div className="bubble">{m.text}</div>
                <span className="time">{time(m.ts)}</span>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </main>

      {error && <div className="toast">{error}</div>}

      <form className="composer" onSubmit={submit}>
        <input
          placeholder={status === 'online' ? 'Write a message…' : 'Reconnecting…'}
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={status !== 'online'}
        />
        <button type="submit" disabled={status !== 'online' || !text.trim()}>
          Send
        </button>
      </form>
    </div>
  );
}

export default function App() {
  const [username, setUsername] = useState(() => sessionStorage.getItem(KEY));
  const [notice, setNotice] = useState('');

  const join = (name) => {
    sessionStorage.setItem(KEY, name);
    setNotice('');
    setUsername(name);
  };

  const leave = (message = '') => {
    sessionStorage.removeItem(KEY);
    setNotice(message);
    setUsername(null);
  };

  return username ? <Chat username={username} onRejected={leave} />: <Join onJoin={join} notice={notice} />;
}