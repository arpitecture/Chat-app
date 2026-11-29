const {Server}=require('socket.io');
const { TokenBucketLimiter } = require('./rateLimiter');
const limiter = new TokenBucketLimiter({ capacity: 5, refillPerSecond: 1 });

const port=process.env.PORT || 8080;
const ORIGINS=process.env.CLIENT_ORIGIN?process.env.CLIENT_ORIGIN.split(','):['http://localhost:5173'];

const io=new Server(port,{
  cors:{origin:ORIGINS},
});

const history =[];
const MAX_HISTORY=50;

io.use((socket,next)=>{
  const name=socket.handshake.auth.username?.trim();

  if (!name)return next(new Error('A name is required'));
  if (io.sockets.sockets.size >= 10) return next(new Error('Room is full'));

  const taken = [...io.sockets.sockets.values()].some((s) => s.data.username === name);
  if (taken) return next(new Error('That name is taken'));

  socket.data.username = name;
  next();
});

io.on('connection', (socket) => {
  const user = socket.data.username;
  console.log('connected:', user);

  console.log('sending history, size:', history.length);

  socket.emit('history', history);
  io.emit('system', { text: `${user} joined`, ts: Date.now() });

  socket.on('chat:message', (text) => {
    const clean = String(text ?? '').trim().slice(0, 500);
    if (!clean) return;

    const { allowed, retryAfterMs } = limiter.tryConsume(user);
    if (!allowed) {
      socket.emit('rate_limited', {
        text: `Slow down. Try again in ${Math.ceil(retryAfterMs / 1000)}s.`,
      });
      return;
    }
    if (clean.toLowerCase() === '/clear') {
      history.length = 0;
      io.emit('cleared', { by: user, ts: Date.now() });
      return;
    }

    const msg = { user, text: clean, ts: Date.now() };
    history.push(msg);
    if (history.length > MAX_HISTORY) history.shift();

    io.emit('chat:message', msg);
  });

  socket.on('disconnect', () => {
    console.log('left:', user);
    io.emit('system', { text: `${user} left`, ts: Date.now() });
  });
});

console.log('Socket.IO server running on port', port);