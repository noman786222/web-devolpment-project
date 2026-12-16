const mongoose = require("mongoose");
const evidenceSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  fileName: String,
  filePath: String,
  fileHash: { type: String, required: true },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  status: { type: String, default: "Verified" }
}, { timestamps: true });
module.exports = mongoose.model("Evidence", evidenceSchema);