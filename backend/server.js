const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const taskRoutes = require("./routes/taskRoutes");

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect("mongodb://mail2adityadav_db_user:admin123@ac-oro4tbs-shard-00-00.bq01uas.mongodb.net:27017,ac-oro4tbs-shard-00-01.bq01uas.mongodb.net:27017,ac-oro4tbs-shard-00-02.bq01uas.mongodb.net:27017/?ssl=true&replicaSet=atlas-zibu29-shard-0&authSource=admin&appName=to-do")
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

app.use("/api/tasks", taskRoutes);

const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});