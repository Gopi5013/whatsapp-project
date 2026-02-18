import React,{useState,useEffect} from "react";
import {io} from "socket.io-client";
import "./App.css";

const socket = io("http://localhost:5000");

function App(){

const [page,setPage]=useState("login");
const [username,setUsername]=useState("");
const [password,setPassword]=useState("");

const [name,setName]=useState("");
const [message,setMessage]=useState("");
const [chat,setChat]=useState([]);

const signup=async()=>{
  const res = await fetch("http://localhost:5000/signup",{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({username,password})
  });

  const data=await res.json();
  alert(data.msg);
};

const login=async()=>{
  const res = await fetch("http://localhost:5000/login",{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({username,password})
  });

  const data=await res.json();
  alert(data.msg);

  if(data.token){
    setName(data.username);
    socket.emit("join",data.username);
    setPage("chat");
  }
};

const sendMessage=()=>{
  if(message==="") return;

  socket.emit("send_message",{
    user:name,
    message
  });

  setMessage("");
};

useEffect(()=>{

  // load old messages
  socket.on("load_messages",(msgs)=>{
    setChat(msgs.map(m=>({
      user:m.username,
      message:m.message
    })));
  });

  socket.on("receive_message",(data)=>{
    setChat(prev=>[...prev,data]);
  });

},[]);



// 🔵 LOGIN PAGE
if(page==="login"){
  return(
    <div className="join">
      <h2>Login / Signup</h2>

      <input placeholder="username"
      onChange={e=>setUsername(e.target.value)}/>

      <input type="password" placeholder="password"
      onChange={e=>setPassword(e.target.value)}/>

      <button onClick={login}>Login</button>
      <button onClick={signup}>Signup</button>
    </div>
  );
}


// 🔵 CHAT PAGE
return(
<div className="container">
  <div className="chat">
    <div className="messages">
      {chat.map((c,i)=>(
        <div key={i}>
          <b>{c.user}</b>: {c.message}
        </div>
      ))}
    </div>

    <div className="inputBox">
      <input value={message}
      onChange={e=>setMessage(e.target.value)}
      placeholder="Type message"/>

      <button onClick={sendMessage}>Send</button>
    </div>
  </div>
</div>
);
}

export default App;
