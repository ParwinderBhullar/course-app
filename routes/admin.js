const {Router} = require('express');
const {z} = require('zod');
const { AdminModel, CourseModel } = require('../db');
const jwt = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET_ADMIN;
const bcrypt = require("bcrypt");
const {adminauth} = require('../middlewares/adminauth');

const adminRouter = Router();

adminRouter.post("/signup" , async function(req,res){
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

    await AdminModel.create ({
        firstName : firstName,
        lastName : lastName,
        email: email,
        password: hashedPassword,

    });

    res.json({
        message : "signed up successfully"
    });

});

adminRouter.post("/signin" , async function(req,res){
    const email = req.body.email;
    const password = req.body.password;

    const response = await AdminModel.findOne({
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

adminRouter.post("/course" ,adminauth, async(req,res)=>{
    // const courseSchema = z.object({
    //     title : z.string(),
    //     description : z.string(),
    //     price : z.number()
    // })
    const adminId = req.userId;
    const {title , description , price , imageUrl} = req.body;

    const course = await CourseModel.create({
        title : title,
        description : description,
        price : price,
        imageUrl : imageUrl,
        creatorId : adminId
    });

    res.json({
        message : "Course created syccessfully",
        courseId:course._id
    })
});

adminRouter.put("/course" ,adminauth, async(req,res)=>{
    const adminId = req.userId;
    const {title , description , price , imageUrl ,courseId} = req.body;
    const course = await CourseModel.updateOne({
        _id:courseId,
        creatorId : adminId
    },{
        title : title,
        description : description,
        price : price,
        imageUrl : imageUrl,
    });

    res.json({
        message : "Course Upadted",
        courseId : course._id
    });
});


adminRouter.get("/course/bulk" ,adminauth , async(req,res)=>{
    const adminId = req.userId;
    const courses = await CourseModel.find({
        creatorId : adminId
    });

    res.json({
        message : "your courses",
        courses
    })
})

module.exports = {
    adminRouter : adminRouter
};