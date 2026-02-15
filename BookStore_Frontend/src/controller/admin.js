const form = document.getElementById('addBookForm');
const booksListContainer = document.getElementById('adminBooksList');
let isEditing = false;
let currentEditId = null;

// Sécurité : Vérifier le rôle
if (localStorage.getItem("userRole") !== "admin") {
    window.location.href = "Dashboard.html";
}

// --- CHARGEMENT (READ) ---
async function loadBooks() {
    try {
        const response = await fetch('http://localhost:3000/books');
        const books = await response.json();
        displayBooks(books);
    } catch (error) {
        console.error("Erreur chargement:", error);
    }
}

function displayBooks(books) {
    booksListContainer.innerHTML = "";
    books.forEach(book => {
        const div = document.createElement('div');
        div.className = "admin-book-item";
        div.innerHTML = `
            <img src="http://localhost:3000/uploads/covers/${book.cover}" width="50">
            <span><strong>${book.title}</strong> - ${book.author}</span>
            <div class="actions">
                <button class="btn-edit" onclick="prepareEdit(${JSON.stringify(book).replace(/"/g, '&quot;')})">✏️</button>
                <button class="btn-delete" onclick="deleteBook(${book.id})">🗑️</button>
            </div>
        `;
        booksListContainer.appendChild(div);
    });
}

// --- SUPPRESSION (DELETE) ---
window.deleteBook = async (id) => {
    if (!confirm("Supprimer ce livre définitivement ?")) return;

    try {
        const response = await fetch(`http://localhost:3000/books/${id}`, { method: 'DELETE' });
        if (response.ok) {
            loadBooks();
        }
    } catch (error) {
        alert("Erreur suppression");
    }
};

// --- PRÉPARER MODIFICATION (UPDATE - Step 1) ---
window.prepareEdit = (book) => {
    isEditing = true;
    currentEditId = book.id;
    
    document.getElementById('title').value = book.title;
    document.getElementById('author').value = book.author;
    document.getElementById('price').value = book.price;
    document.getElementById('category').value = book.category;
    document.getElementById('description').value = book.description || "";
    
    // On rend les fichiers optionnels lors de la modif
    document.getElementById('cover').required = false;
    document.getElementById('pdf').required = false;
    
    document.querySelector('.btn-submit').innerText = "Update le livre";
    window.scrollTo(0, 0);
};

// --- CRÉATION / MISE À JOUR (CREATE / UPDATE - Step 2) ---
form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append('title', document.getElementById('title').value);
    formData.append('author', document.getElementById('author').value);
    formData.append('price', document.getElementById('price').value);
    formData.append('category', document.getElementById('category').value);
    formData.append('description', document.getElementById('description').value);
    
    const coverFile = document.getElementById('cover').files[0];
    const pdfFile = document.getElementById('pdf').files[0];
    
    if (coverFile) formData.append('cover', coverFile);
    if (pdfFile) formData.append('pdf', pdfFile);

    const url = isEditing 
        ? `http://localhost:3000/books/${currentEditId}` 
        : 'http://localhost:3000/books/upload';
    
    const method = isEditing ? 'PATCH' : 'POST';

    try {
        const response = await fetch(url, { method, body: formData });

        if (response.ok) {
            alert(isEditing ? "Mis à jour !" : "Ajouté !");
            resetForm();
            loadBooks();
        }
    } catch (error) {
        console.error("Erreur:", error);
    }
});

function resetForm() {
    form.reset();
    isEditing = false;
    currentEditId = null;
    document.querySelector('.btn-submit').innerText = "✅ Enregistrer et Publier";
    document.getElementById('cover').required = true;
    document.getElementById('pdf').required = true;
}

// Lancer au chargement
loadBooks();