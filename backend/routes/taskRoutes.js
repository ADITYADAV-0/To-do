const express = require("express");
const router = express.Router();

const Task = require("../models/Task");


// GET all tasks
router.get("/", async (req, res) => {
    const tasks = await Task.find();
    res.json(tasks);
});


// ADD task
router.post("/", async (req, res) => {
    const { name, description } = req.body;

    const newTask = new Task({
        name,
        description
    });

    await newTask.save();

    res.json(newTask);
});


// DELETE task
router.delete("/:id", async (req, res) => {
    await Task.findByIdAndDelete(req.params.id);

    res.json({ message: "Task deleted" });
});


// UPDATE completed status
router.put("/:id", async (req, res) => {
    const task = await Task.findById(req.params.id);

    task.completed = !task.completed;

    await task.save();

    res.json(task);
});

module.exports = router;