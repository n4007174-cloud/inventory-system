
const API = "/api";
const $ = (id) => document.getElementById(id);
let products = [];

// escape text before putting it into HTML
const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

async function api(path, options = {}) {
    const res = await fetch(API + path, {
        headers: { "Content-Type": "application/json" },
        ...options,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Something went wrong");
    return data;
}

function toast(text, isError = false) {
    const el = document.createElement("div");
    el.className = "toast" + (isError ? " error" : "");
    el.textContent = text;
    $("toasts").appendChild(el);
    setTimeout(() => el.remove(), 3500);
}

function renderStats() {
    $("statProducts").textContent = products.length;
    $("statUnits").textContent = products.reduce((sum, p) => sum + p.quantity, 0);
    $("statLow").textContent = products.filter((p) => p.quantity <= p.lowStockLimit).length;
}

function renderProducts() {
    const term = $("search").value.trim().toLowerCase();
    const rows = products.filter((p) => p.name.toLowerCase().includes(term));

    $("products").innerHTML = rows.length
        ? rows
            .map((p) => {
                const low = p.quantity <= p.lowStockLimit;
                return `<tr data-id="${p._id}">
            <td class="name">${esc(p.name)}</td>
            <td>${p.quantity}</td>
            <td>${p.lowStockLimit}</td>
            <td><span class="pill ${low ? "pill-low" : "pill-ok"}">${low ? "Low stock" : "In stock"}</span></td>
            <td class="actions">
              <input type="number" min="1" value="1" class="qty" />
              <button class="btn in" data-action="IN">+ In</button>
              <button class="btn out" data-action="OUT">- Out</button>
              <button class="btn danger" data-action="DELETE">Delete</button>
            </td>
          </tr>`;
            })
            .join("")
        : `<tr><td colspan="5" class="empty">No products found</td></tr>`;
}

async function loadProducts() {
    products = await api("/products");
    renderStats();
    renderProducts();
}

async function loadTransactions() {
    const list = await api("/transactions");
    $("transactions").innerHTML = list.length
        ? list
            .map(
                (t) => `<tr>
            <td>${new Date(t.createdAt).toLocaleString()}</td>
            <td>${t.product ? esc(t.product.name) : "(deleted product)"}</td>
            <td><span class="pill ${t.type === "IN" ? "pill-in" : "pill-out"}">${t.type}</span></td>
            <td>${t.quantity}</td>
          </tr>`
            )
            .join("")
        : `<tr><td colspan="4" class="empty">No transactions yet</td></tr>`;
}

function refresh() {
    loadProducts().catch((e) => toast(e.message, true));
    loadTransactions().catch((e) => toast(e.message, true));
}

// Buttons inside the products table (In / Out / Delete)
$("products").addEventListener("click", async (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;

    const row = btn.closest("tr");
    const id = row.dataset.id;
    const action = btn.dataset.action;

    try {
        if (action === "DELETE") {
            if (!confirm("Delete this product?")) return;
            await api(`/products/${id}`, { method: "DELETE" });
            toast("Product deleted");
        } else {
            const quantity = Number(row.querySelector(".qty").value);
            const data = await api(`/products/${id}/stock`, {
                method: "POST",
                body: JSON.stringify({ type: action, quantity }),
            });
            toast(data.alert || `Stock ${action === "IN" ? "added" : "removed"}`, !!data.alert);
        }
        refresh();
    } catch (err) {
        toast(err.message, true);
    }
});

$("search").addEventListener("input", renderProducts);

$("productForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
        await api("/products", {
            method: "POST",
            body: JSON.stringify({
                name: $("name").value,
                quantity: Number($("quantity").value),
                lowStockLimit: Number($("limit").value),
            }),
        });
        e.target.reset();
        $("quantity").value = 0;
        $("limit").value = 5;
        toast("Product added");
        refresh();
    } catch (err) {
        toast(err.message, true);
    }
});

refresh();