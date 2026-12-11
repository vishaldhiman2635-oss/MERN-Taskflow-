import express from "express";
import Board from "../models/Board.js";
import Task from "../models/Task.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();
router.use(protect);

router.get("/", async (req, res, next) => {
  try {
    const boards = await Board.find({
      $or: [{ owner: req.user._id }, { members: req.user._id }],
    }).sort({ updatedAt: -1 });
    res.json(boards);
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { title, description, columns } = req.body;
    if (!title) return res.status(400).json({ message: "Board title is required" });
    const board = await Board.create({
      title,
      description,
      owner: req.user._id,
      members: [req.user._id],
      ...(Array.isArray(columns) && columns.length ? { columns } : {}),
    });
    res.status(201).json(board);
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const board = await Board.findOne({
      _id: req.params.id,
      $or: [{ owner: req.user._id }, { members: req.user._id }],
    }).populate("members", "name email");
    if (!board) return res.status(404).json({ message: "Board not found" });
    const tasks = await Task.find({ board: board._id }).sort({ position: 1, createdAt: 1 });
    res.json({ board, tasks });
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const board = await Board.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
    if (!board) return res.status(404).json({ message: "Board not found or unauthorized" });
    await Task.deleteMany({ board: board._id });
    res.json({ message: "Board deleted" });
  } catch (err) {
    next(err);
  }
});

export default router;
