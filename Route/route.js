const router = require("express").Router();
const c = require("../controller/controller");

router.post("/products", c.addProduct);
router.get("/products", c.getProducts);
router.get("/products/low-stock", c.getLowStock);
router.delete("/products/:id", c.deleteProduct);
router.post("/products/:id/stock", c.updateStock);
router.get("/transactions", c.getTransactions);

module.exports = router;