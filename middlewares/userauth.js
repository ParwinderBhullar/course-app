const jwt = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET_USER;

function userauth(req,res,next){
    const token = req.headers.token;
    const response = jwt.verify(token, JWT_SECRET);

    if(response){
        req.userId = response.id;
        console.log("successflly embedded the userid inside req object");
        
        next();
    }

    else {
    res.status(403).json({
      message: "Incorrect creds",
    });
  }
}

module.exports = ({
    userauth
})

