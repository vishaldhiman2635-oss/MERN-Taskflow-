import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    board: { type: mongoose.Schema.Types.ObjectId, ref: "Board", required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    column: { type: String, default: "Todo", index: true },
    position: { type: Number, default: 0 },
    priority: { type: String, enum: ["low", "medium", "high", "urgent"], default: "medium" },
    tags: [{ type: String, trim: true }],
    assignee: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    dueDate: { type: Date, default: null },
  },
  { timestamps: true }
);

taskSchema.index({ board: 1, column: 1, position: 1 });

export default mongoose.model("Task", taskSchema);
