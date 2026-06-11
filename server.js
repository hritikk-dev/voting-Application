const express = require('express');
const app = express();
const db =  require('./db');
require('dotenv').config();
const bodyParser = require('body-parser');
app.use(bodyParser.json()); 
const PORT = process.env.PORT || 3000;  

const User = require('./models/user');
const Candidate = require('./models/candidate');

const {jwtAuthMiddleware} = require('./jwt');


// Import the router files of person 
const  userRoutes = require('./Routes/userRoutes');
const candidateRoutes = require('./Routes/candidateRoutes');

app.use('/user', userRoutes); 
app.use('/',  candidateRoutes);

app.listen(PORT, () =>{
    console.log("listining on port 3000")
})
