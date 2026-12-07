const express = require("express");
const router = express.Router();
const lb = require("../services/loadBalancer");

router.get("/", (req, res) => res.json(lb.getState()));
router.post("/simulate", (req, res) => { lb.simulate(Number(req.body.count) || 50); res.json(lb.getState()); });
router.post("/algorithm", (req, res) => { lb.setAlgorithm(req.body.algorithm); res.json(lb.getState()); });
router.post("/toggle", (req, res) => { lb.toggle(req.body.id); res.json(lb.getState()); });
router.post("/reset", (req, res) => { lb.reset(); res.json(lb.getState()); });

module.exports = router;