const { Client } = require("pg");

const db = new Client({
  host:"localhost",
  user:"postgres",
  password:"problem",   // change to your password
  database:"whatsapp",
  port:5432
});

db.connect()
.then(()=>console.log("PostgreSQL connected"))
.catch(err=>console.log(err));

module.exports = db;
