
const API = "/api/products";

async function loadProducts() {
    try {
        const response = await fetch(API);
        const products = await response.json();

        const list = document.getElementById("productList");
        list.innerHTML = "";

        products.forEach(product => {
            list.innerHTML += `
                <tr>
                    <td>${product.id}</td>
                    <td>${escapeHTML(product.name)}</td>
                    <td>¥${product.price}</td>
                    <td>${escapeHTML(product.description || "")}</td>
                    <td>
                        <button class="edit"
                            onclick="editProduct(${product.id})">
                            Edit
                        </button>
                        <button class="delete"
                            onclick="deleteProduct(${product.id})">
                            Delete
                        </button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        showMessage("Cannot connect to server.", true);
    }
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

async function saveProduct() {
    const id = document.getElementById("productId").value;

    const product = {
        name: document.getElementById("name").value.trim(),
        price: Number(document.getElementById("price").value),
        description: document.getElementById("description").value,
        imageUrl: document.getElementById("imageUrl").value
    };

    if (!product.name || product.price < 0 ||
        document.getElementById("price").value === "") {
        showMessage("Enter a valid name and price.", true);
        return;
    }

    try {
        const response = await fetch(id ? `${API}/${id}` : API, {
            method: id ? "PUT" : "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(product)
        });

        if (!response.ok) {
            throw new Error("Save failed");
        }

        showMessage(id ? "Product updated!" : "Product saved!");
        resetForm();
        loadProducts();

    } catch (error) {
        showMessage(error.message, true);
    }
}

async function editProduct(id) {
    const response = await fetch(API);
    const products = await response.json();

    const product = products.find(p => p.id === id);

    if (!product) return;

    document.getElementById("productId").value = product.id;
    document.getElementById("name").value = product.name;
    document.getElementById("price").value = product.price;
    document.getElementById("description").value = product.description || "";
    document.getElementById("imageUrl").value = product.imageUrl || "";

    document.getElementById("formTitle").textContent = "Edit Product";
    document.getElementById("cancel").hidden = false;
}

async function deleteProduct(id) {
    if (!confirm("Are you sure you want to delete?")) return;

    try {
        const response = await fetch(`${API}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) throw new Error("Delete failed");

        showMessage("Product deleted!");
        loadProducts();

    } catch (error) {
        showMessage(error.message, true);
    }
}

function resetForm() {
    document.getElementById("productId").value = "";
    document.getElementById("name").value = "";
    document.getElementById("price").value = "";
    document.getElementById("description").value = "";
    document.getElementById("imageUrl").value = "";

    document.getElementById("formTitle").textContent = "Add New Product";
    document.getElementById("cancel").hidden = true;
}

function showMessage(message, error = false) {
    const box = document.getElementById("message");
    box.textContent = message;
    box.style.color = error ? "red" : "green";
}

loadProducts();
