const {Router} = require('express');
const { UserModel, PurchaseModel, CourseModel } = require('../db');
const jwt = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET_USER;
const bcrypt = require("bcrypt");
const {z} = require('zod');
const {userauth} = require('../middlewares/userauth');

const userRouter = Router();

userRouter.post("/signup" , async(req,res)=>{
    const signupSchema = z.object({
        firstName : z.string(),
        lastName : z.string(),
        email : z.string().email("Not a correct email"),
        password: z
              .string()
              .min(8)
              .max(20)
              .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
              .regex(/[a-z]/, "Password must contain at least one lowercase letter"),
    })
    const result = signupSchema.safeParse(req.body);
    if(!result.success){
        res.json({
            message : "some error in your inputs" ,
            error : result.error.message
        });
        return;
    }
    const firstName = req.body.firstName;
    const lastName = req.body.lastName;
    const email = req.body.email;
    const password = req.body.password;

    const hashedPassword = await bcrypt.hash(password , 5);

    await UserModel.create ({
        firstName : firstName,
        lastName : lastName,
        email: email,
        password: hashedPassword,

    });

    res.json({
        message : "signed up successfully"
    });

});

userRouter.post("/signin" , async(req,res)=>{
    const email = req.body.email;
    const password = req.body.password;

    const response = await UserModel.findOne({
        email : email,
    })

    const match = await bcrypt.compare(password , response.password);
    if(response && match){
        const token = jwt.sign({
            id : response._id.toString(),
        }, JWT_SECRET);

        res.json({
            token
        });

    }else{
        res.status(403).json({
            message : "incorrect credentials",
        });
    }
});

userRouter.get("/purchases" ,userauth, async(req,res)=>{
    const userId = req.userId;
    const courses = await PurchaseModel.find({
        userId : userId
    });

    let purchasedcourseids = [];
    for(let i = 0; i<courses.length;i++){
        purchasedcourseids.push(courses[i].courseId);
    };

    const coursesData = await CourseModel.find({
        _id: { $in: purchasedcourseids }
    });
    console.log(userId);
    res.json({
        message : "here are your purcahses",
        coursesData
    })
});

module.exports={
    userRouter : userRouter
};