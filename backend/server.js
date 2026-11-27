require('dotenv').config()
const express=require('express');
const cors=require('cors');
const Server=require('socket.io')
const app=express();
app.use(express.json())
app.use(cors({
    origin: 'http://localhost:5173'
}))

const io=new Server(8080,{
    cors:{origin:"http://localhost:5173"}
})

io.on('connection',(socket)=>{
    console.log('connected:',socket.id);
    socket.on('disconnect',() => console.log('left:', socket.id));
})
io.use((socket, next) => {
  if (io.sockets.sockets.size > 2) return next(new Error('Room is full'));
  next();
});

app.listen(3000,()=>{
    console.log('Server is running on port 3000');
})