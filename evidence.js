const express = require("express");
const multer = require("multer");
const crypto = require("crypto");
const fs = require("fs");
const jwt = require("jsonwebtoken");
const Evidence = require("../models/Evidence");
const Block = require("../models/Block");
const router = express.Router();

const storage = multer.diskStorage({
  destination: "uploads",
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname)
});
const upload = multer({ storage });

function auth(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Login karo pehle" });
  req.user = jwt.verify(token, process.env.JWT_SECRET);
  next();
}

function getFileHash(filePath) {
  const fileBuffer = fs.readFileSync(filePath);
  return crypto.createHash("sha256").update(fileBuffer).digest("hex");
}

router.post("/upload", auth, upload.single("file"), async (req, res) => {
  const fileHash = getFileHash(req.file.path);
  const evidence = await Evidence.create({
    title: req.body.title,
    description: req.body.description,
    fileName: req.file.filename,
    filePath: req.file.path,
    fileHash,
    uploadedBy: req.user.id
  });

  const lastBlock = await Block.findOne().sort({ index: -1 });
  const previousHash = lastBlock ? lastBlock.hash : "GENESIS";
  const index = lastBlock ? lastBlock.index + 1 : 0;
  const hash = crypto.createHash("sha256").update(index + fileHash + previousHash + Date.now()).digest("hex");

  await Block.create({ index, evidenceId: evidence._id, fileHash, previousHash, hash });
  res.json({ message: "Evidence Blockchain me lock ho gaya", evidence, hash });
});

router.get("/", auth, async (req, res) => {
  const list = await Evidence.find({ uploadedBy: req.user.id }).sort({ createdAt: -1 });
  res.json(list);
});

router.get("/verify/:id", auth, async (req, res) => {
  const evidence = await Evidence.findById(req.params.id);
  if (!evidence) return res.status(404).json({ message: "Evidence nahi mili" });
  const currentHash = getFileHash(evidence.filePath);
  const isValid = currentHash === evidence.fileHash;
  res.json({
    title: evidence.title,
    originalHash: evidence.fileHash,
    currentHash,
    status: isValid ? "VERIFIED - Ye saboot bilkul asli hai" : "TAMPERED - Ye saboot change ho gaya hai!",
    time: evidence.createdAt
  });
});

router.get("/chain", auth, async (req, res) => {
  const chain = await Block.find().sort({ index: 1 });
  res.json(chain);
});

router.get("/admin/all", auth, async (req, res) => {
  if (req.user.role !== "admin") return res.status(403).json({ message: "Sirf Admin dekh sakta hai" });
  const all = await Evidence.find().populate("uploadedBy", "name email").sort({ createdAt: -1 });
  res.json(all);
});

module.exports = router;