const mysql = require("mysql2");
const { faker } = require('@faker-js/faker');
const express = require("express");
const path = require("path");
const app = express();
const { v4: uuidv4 } = require('uuid');
const methodOverride = require("method-override");
app.use(methodOverride("_method"));
app.use(express.urlencoded({extended: true}));
app.set("view engine","ejs");
app.set("views", path.join(__dirname,"views"));
const port = 8080;

const connection = mysql.createConnection({
    host: "localhost",
    user: "root",
    database: "delta_app",
    password: "kishor6@kkk"
});

function createRandomUser() {
    return [
      faker.string.uuid(),
      faker.internet.username(), // before version 9.1.0, use userName()
      faker.internet.email(),
      faker.internet.password()
    ];
  }   

// let q = "insert into user values ?";
// let val = [];
// for( let i=1; i<=100; i++)
// {
//     val.push(createRandomUser());
//     // console.log(createRandomUser());
// }

// try{
// connection.query(q,[val], (err, result) =>{
//     if(err) throw err;
//     console.log(result);
// });
// } catch(err){

//     console.log("hello kktiger");
//     console.log(err);
// };
// connection.end();

//home page  
app.get("/", (req, res)=>{
    // res.send("its working priya");
    let q = `select count(*) from user`;
    try{
        connection.query(q,(err, result)=>{
            if(err) throw err;
            console.log(result[0]['count(*)']);
            let val = result[0]['count(*)'];
            res.render("home.ejs" ,{ val });
        });
    }
    catch(err)
    {
        console.log(err);
    }
});

app.get("/user", (req, res)=>{
    let q = `select * from user`;
    try{
        connection.query(q, (err , users) =>{
            if(err) throw err;
            res.render("showdata.ejs",{users});
        });
       }
    catch(err)
    {
        console.log(err);
        res.send("error to read data");
    }
});

app.get("/user/:id/edit", (req,res) =>{
    let {id} = req.params;
    let q= `select * from user where id='${id}'`;
    try{
        connection.query(q, (err , result) =>{
            if(err) throw err;
            let user = result[0];
            res.render("edit.ejs", {user});
        });
       }
    catch(err)
    {
        console.log(err);
        res.send("error to read data");
    }

   
});   

//actual edit
app.patch("/user/:id",(req,res) =>{
    let {id}= req.params;
    let { password: formpassword, username: newusername}= req.body;
    let q = `select * from user where id ='${id}'`;
    try{
        connection.query(q,(err, result)=> {
            if(err) throw err;
            let user = result[0];
            // res.send(user);
            if(formpassword != user.password){
                res.send("password is incorrect");
            }
            else{
                let q2 = `update user set username ='${newusername}' where id = '${id}'`;
                connection.query(q2, (err, result)=>{
                    if(err) throw err;
                    res.redirect("/user");
                })
            }
        })
    }
    catch{
        console.log(err);
        res.send("something gone wrong");
    }

});

app.get("/user/:id/delete",(req,res)=>{
    let {id} = req.params;
    let q = `select * from user where id ='${id}'`;
    try{
    connection.query(q, (err, result)=>{
        if(err) throw err;
        let user = result[0];
        res.render("deleteuser.ejs", {user});
        // console.log(result);
        // res.send(result);
    });
    }
    catch(err)
    {
        console.log(err);
        res.send("something went wrong");
    }
});

app.delete("/user/:id",(req,res)=>{
    let {id} = req.params;
    let{username : uname ,password: pword} = req.body;
    let q = `select * from user where id ='${id}'`;
    // res.send(uname);
    try{
    connection.query(q,(err, result)=>
    {
        if(err) throw err;
        let user = result[0];
        // res.send(use
        if(uname != user.username && pword != user.password)
        {
            res.send("invalid credentials");
        }
        else{
            let q2 = `delete from user where id ='${id}'`;
            connection.query(q2, (err, result)=>{
                if(err) throw err;
                res.redirect("/users");
            })
        }
    })
    }
    catch(err)
    {
        console.log(err);
        res.send("something went wrong");
    }
});

app.get("/user/insert",(req, res)=>{
    res.render("insertuser.ejs");
});

app.post("/user/adduser",(req,res)=>
{
    let {username, email, password} = req.body;
    let id = uuidv4();
    // let id = 123;
    let q = `insert into user (id, username, email, password) values ('${id}','${username}','${email}','${password}')`;
    try{
        connection.query(q,(err, result)=>{
            if(err) throw err;
            // res.redirect("/users");
            res.send("new user added sucessfully");
        })
    }
    catch(err)
    {
        console.log(err);
        res.send("error to add data")
    }
});

app.listen(port , ()=>{
    console.log(`server is running on port ${port}`);
})