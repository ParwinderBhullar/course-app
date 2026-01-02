require("dotenv").config();
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const { userRouter } = require("./routes/user");
const { adminRouter } = require("./routes/admin");
const { courseRouter } = require("./routes/course");

app.use(express.json());
app.use("/user", userRouter);
app.use("/admin", adminRouter);
app.use("/course", courseRouter);

async function main() {
  await mongoose.connect(
    process.env.MONGODB_URL
  );

  app.listen(3000, () => {
    console.log("Successfully listening on the port 3000");
  });
}

main();
