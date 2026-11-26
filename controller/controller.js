const { Product, Transaction } = require("../models/model");

// Add a product
exports.addProduct = async (req, res) => {
    try {
        const product = await Product.create(req.body);
        res.status(201).json(product);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

// Get all products
exports.getProducts = async (req, res) => {
    const products = await Product.find();
    res.json(products);
};

// Delete a product
exports.deleteProduct = async (req, res) => {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: "Product deleted" });
};

// Stock in / out
exports.updateStock = async (req, res) => {
    try {
        const { type, quantity } = req.body;
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ error: "Product not found" });

        if (type === "IN") {
            product.quantity += quantity;
        } else if (type === "OUT") {
            if (product.quantity < quantity) {
                return res.status(400).json({ error: "Not enough stock" });
            }
            product.quantity -= quantity;
        } else {
            return res.status(400).json({ error: "type must be IN or OUT" });
        }

        await product.save();
        await Transaction.create({ product: product._id, type, quantity });

        // Low-stock alert
        let alert = null;
        if (product.quantity <= product.lowStockLimit) {
            alert = `LOW STOCK: ${product.name} has only ${product.quantity} left`;
        }

        res.json({ product, alert });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Get all low-stock products
exports.getLowStock = async (req, res) => {
    const products = await Product.find({
        $expr: { $lte: ["$quantity", "$lowStockLimit"] },
    });
    res.json(products);
};

// Get transaction history
exports.getTransactions = async (req, res) => {
    const list = await Transaction.find().populate("product", "name").sort({ createdAt: -1 });
    res.json(list);
};