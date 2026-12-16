const mongoose = require("mongoose");
const blockSchema = new mongoose.Schema({
  index: { type: Number, required: true },
  evidenceId: { type: mongoose.Schema.Types.ObjectId, ref: "Evidence" },
  fileHash: String,
  previousHash: String,
  hash: String,
  timestamp: { type: Date, default: Date.now }
});
module.exports = mongoose.model("Block", blockSchema);