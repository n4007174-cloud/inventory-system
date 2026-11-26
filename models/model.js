const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        quantity: { type: Number, default: 0 },
        lowStockLimit: { type: Number, default: 5 },
    },
    { timestamps: true }
);

const transactionSchema = new mongoose.Schema(
    {
        product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
        type: { type: String, enum: ["IN", "OUT"], required: true },
        quantity: { type: Number, required: true },
    },
    { timestamps: true }
);

module.exports = {
    Product: mongoose.model("Product", productSchema),
    Transaction: mongoose.model("Transaction", transactionSchema),
};