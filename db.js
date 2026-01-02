const mongoose = require('mongoose');

const Schema = mongoose.Schema;
const objectId = Schema.Types.ObjectId;



const UserSchema = new Schema({
    firstName : String,
    lastName : String,
    password : String,
    email : {
        type : String,
        unique : true
    }
});

const AdminSchema = new Schema({
    firstName : String,
    lastName : String,
    password : String,
    email : {
        type : String,
        unique : true
    }
});

const CourseSchema = new Schema({
    title : String,
    description : String,
    price : Number,
    imageUrl : String,
    creatorId : {
        type : objectId,
        ref : "admin"
    }
});

const PurchaseSchema = new Schema ({
    courseId : {
        type : objectId,
        ref : "course"
    },
    userId : {
        type : objectId,
        ref : "user"
    }
});


const UserModel = mongoose.model('user' , UserSchema);
const AdminModel = mongoose.model('admin' , AdminSchema);
const CourseModel = mongoose.model ('course' , CourseSchema);
const PurchaseModel = mongoose.model('purchase' , PurchaseSchema);

module.exports = {
    UserModel,
    PurchaseModel,
    AdminModel,
    CourseModel
};