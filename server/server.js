const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const db = require("./db");

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server,{
  cors:{origin:"*"}
});

const SECRET="chatappsecret";


// 🔵 SIGNUP
app.post("/signup", async(req,res)=>{
  const {username,password}=req.body;

  const hash = await bcrypt.hash(password,10);

  try{
    await db.query(
      "INSERT INTO users(username,password) VALUES($1,$2)",
      [username,hash]
    );
    res.json({msg:"Signup success"});
  }catch{
    res.json({msg:"User already exists"});
  }
});


// 🔵 LOGIN
app.post("/login", async(req,res)=>{
  const {username,password}=req.body;

  const result = await db.query(
    "SELECT * FROM users WHERE username=$1",
    [username]
  );

  if(result.rows.length===0)
    return res.json({msg:"User not found"});

  const user=result.rows[0];

  const valid = await bcrypt.compare(password,user.password);
  if(!valid) return res.json({msg:"Wrong password"});

  const token = jwt.sign({username},SECRET);
  res.json({msg:"Login success",token,username});
});


// SOCKET CHAT
io.on("connection", async(socket)=>{

  // 🔵 send old messages when user connects
  const result = await db.query(
    "SELECT * FROM messages ORDER BY id ASC"
  );

  socket.emit("load_messages", result.rows);

  socket.on("join",(name)=>{
    socket.username=name;
  });

  socket.on("send_message", async(data)=>{

    // save message in DB
    await db.query(
      "INSERT INTO messages(username,message) VALUES($1,$2)",
      [data.user, data.message]
    );

    io.emit("receive_message",data);
  });

});


const PORT = process.env.PORT || 5000;
server.listen(PORT, ()=> console.log("Server running"));

