const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

// Define the Person schema
const UserSchema = new mongoose.Schema({
    name : {
        type : String,
        required : true
    },
    age : {
        type : Number,
        required : true
    },
    email : {
        type : String,
    },
    mobile : {
        type : String,
    },
    address : {
        type : String,
        required : true
    },
    aadharCardNumber : {
        type : Number,
        required : true,
        unique : true
    },
    password : {
        type : String,
        required : true
    },
    role : {
        type : String,
        enum : ['voter', 'admin'],
        default : 'voter'
    },
    isVoted : {
        type : Boolean,
        default : false
    }
});

UserSchema.pre('save', async function () {

    const user = this;// Current person document

    // If password is not modified, skip hashing
    // Example: user updates age or name only
    if (!user.isModified('password')) {
        console.log("pasword is already in hased formate")
    return;
}

    try {
        // Generate a salt (10 rounds)
        // Higher value = more secure but slower
        const salt = await bcrypt.genSalt(10);

        // Hash the plain text password
        const hashedPassword = await bcrypt.hash(this.password, salt);

        // Replace plain password with hashed password
        user.password = hashedPassword;

    } catch (err) {
        console.error('Error while hashing password:', err);

        // Throw error so save operation fails
        throw err;
    }
});

UserSchema.methods.comparePassword = async function(candidatePassword){
    try{

        // use bcrypt to compare the provided password with the hashed password 
        // console.log(typeof((candidatePassword)));
        // console.log(this.password);
        const isMatch = await bcrypt.compare((candidatePassword), this.password);
        return isMatch;

    }catch(err){
        console.log(err);
        throw err;
    }
}

const User = mongoose.model('User', UserSchema);
module.exports = User;