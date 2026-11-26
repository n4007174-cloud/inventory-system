const express = require("express");
const routes = require("./Route/route");

const app = express();
app.use(express.json());

app.get("/", (req, res) => res.send("Inventory API running"));
app.use("/api", routes);

module.exports = app;