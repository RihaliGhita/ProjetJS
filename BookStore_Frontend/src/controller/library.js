async function initLibrary() {
    const grid = document.getElementById('libraryGrid');
    try {
        const response = await fetch(`http://localhost:3000/library/biblio`, {
            method: "GET",
            credentials: "include" // Envoie les cookies de session
        });

        if (response.status === 401) {
            console.warn("Session expirée");
            window.location.href = "auth.html";
            return;
        }

        const data = await response.json();
        grid.innerHTML = "";

        // Si data est la library, les items sont dans data.items
        const items = data.items || [];

        if (items.length === 0) {
            grid.innerHTML = "<p class='empty-msg'>Vous n'avez pas encore acheté de livres.</p>";
            return;
        }

        items.forEach(item => {
            const book = item.book;
            grid.innerHTML += `
                <div class="book-card">
                    <img src="http://localhost:3000/uploads/covers/${book.cover}" alt="${book.title}">
                    <div class="book-details">
                        <h3>${book.title}</h3>
                        <p>${book.author}</p>
                        <button onclick="downloadPdf(${book.id})" class="btn-download">
                            📥 Télécharger PDF
                        </button>
                    </div>
                </div>
            `;
        });
    } catch (error) {
        console.error("Erreur de chargement de la bibliothèque:", error);
    }
}

// Fonction pour télécharger le PDF en gardant la session
function downloadPdf(bookId) {
    // On ouvre simplement l'URL dans un nouvel onglet
    // Le navigateur enverra automatiquement les cookies de session
    window.open(`http://localhost:3000/library/download/${bookId}`, '_blank');
}

initLibrary();