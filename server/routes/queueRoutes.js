const express = require("express");
const router = express.Router();
const Queue = require("../models/Queue");

const DUPLICATE_MESSAGE =
  "An appointment for this doctor type already exists at this time";
const MINUTE = 60 * 1000;

router.get("/", async (req, res) => {
  try {
    const queues = await Queue.find();
    res.json(queues);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/", async (req, res) => {
  const { type, queueDate, price, isAvailable } = req.body || {};
  const queue = new Queue({ type, queueDate, price, isAvailable });

  try {
    await queue.validate();

    if (queue.queueDate <= new Date()) {
      return res
        .status(400)
        .json({ message: "The appointment must be in the future" });
    }

    // Searches the whole minute, to also match older records saved with seconds
    const start = queue.queueDate;
    const existing = await Queue.exists({
      type: queue.type,
      queueDate: { $gte: start, $lt: new Date(start.getTime() + MINUTE) },
    });
    if (existing) {
      return res.status(409).json({ message: DUPLICATE_MESSAGE });
    }

    const newQueue = await queue.save();
    res.status(201).json(newQueue);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: DUPLICATE_MESSAGE });
    }
    const status = error.name === "ValidationError" ? 400 : 500;
    res.status(status).json({ message: error.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const queue = await Queue.findById(req.params.id);
    if (!queue) {
      return res.status(404).json({ message: "Appointment not found" });
    }
    queue.isAvailable = !queue.isAvailable;

    const updatedQueue = await queue.save();
    res.json(updatedQueue);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const queue = await Queue.findById(req.params.id);
    if (!queue) {
      return res.status(404).json({ message: "Appointment not found" });
    }
    await queue.deleteOne();
    res.json({ message: "Appointment deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
