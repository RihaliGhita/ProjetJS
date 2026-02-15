const API_URL = "http://localhost:3000";

/************************************
 * RÉCUPÉRER TOUS LES LIVRES
 ************************************/
async function getAllBooks() {
  const response = await fetch( "http://localhost:3000/books", {
    method: "GET",
    headers: {
      "Content-Type": "application/json"
    }
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Erreur lors du chargement des livres");
  }

  return data; // tableau de livres
}

/************************************
 * RECHERCHER DES LIVRES
 ************************************/
 async function searchBooks(keyword) {
  const response = await fetch(`${API_URL}/books/search/query?q=${keyword}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json"
      }
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Erreur de recherche");
  }

  return data;
}
async function getBookById(id) {
  const res = await fetch(`${API_URL}/books/${id}`);
  return res.json();
}

export{getAllBooks,getBookById,searchBooks}
