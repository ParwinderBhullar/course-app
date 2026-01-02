const {Router} = require('express');
const {userauth} = require('../middlewares/userauth');
const { PurchaseModel, CourseModel } = require('../db');

const courseRouter = Router();

courseRouter.post("/purchase" ,userauth , async (req,res)=>{
    const {courseId} = req.body;
    const userId = req.userId;
    console.log(userId);
    
    await PurchaseModel.create ({
        courseId,
        userId
    });
    res.json({
        message : "you successfully bought the course"
    })
});

courseRouter.get("/preview" ,async (req,res)=>{
    const allCourses = await CourseModel.find();

    res.json({
        message : "All courses are listed below",
        courses : allCourses
    });
});

module.exports={
    courseRouter : courseRouter
};