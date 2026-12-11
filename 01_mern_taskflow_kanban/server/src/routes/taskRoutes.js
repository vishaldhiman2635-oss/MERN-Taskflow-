import express from "express";
import Task from "../models/Task.js";
import Board from "../models/Board.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();
router.use(protect);

async function ensureBoardAccess(boardId, userId) {
  return Board.findOne({
    _id: boardId,
    $or: [{ owner: userId }, { members: userId }],
  });
}

router.post("/", async (req, res, next) => {
  try {
    const { boardId, title, description, column, priority, tags, dueDate } = req.body;
    const board = await ensureBoardAccess(boardId, req.user._id);
    if (!board) return res.status(403).json({ message: "Board access denied" });

    const count = await Task.countDocuments({ board: boardId, column: column || "Todo" });
    const task = await Task.create({
      board: boardId,
      title,
      description,
      column: column || "Todo",
      position: count,
      priority: priority || "medium",
      tags: Array.isArray(tags) ? tags : [],
      dueDate: dueDate || null,
    });
    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
});

router.patch("/:id/move", async (req, res, next) => {
  try {
    const { column, position } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const board = await ensureBoardAccess(task.board, req.user._id);
    if (!board) return res.status(403).json({ message: "Board access denied" });

    task.column = column ?? task.column;
    task.position = typeof position === "number" ? position : task.position;
    await task.save();
    res.json(task);
  } catch (err) {
    next(err);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    const board = await ensureBoardAccess(task.board, req.user._id);
    if (!board) return res.status(403).json({ message: "Board access denied" });

    const fields = ["title", "description", "priority", "tags", "dueDate", "column"];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) task[f] = req.body[f];
    });
    await task.save();
    res.json(task);
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    const board = await ensureBoardAccess(task.board, req.user._id);
    if (!board) return res.status(403).json({ message: "Board access denied" });
    await task.deleteOne();
    res.json({ message: "Task deleted" });
  } catch (err) {
    next(err);
  }
});

export default router;
