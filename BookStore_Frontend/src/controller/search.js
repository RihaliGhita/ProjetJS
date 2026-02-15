
import { searchBooks } from '../services/book.service.js';

// Vérification de session utilisateur
const currentUser = JSON.parse(localStorage.getItem("currentUser"));
if (!currentUser) {
  window.location.href = "/BookStore_Frontend/src/view/auth.html";
}

// Récupération du mot-clé depuis l'URL
const params = new URLSearchParams(window.location.search);
const keyword = params.get('q');

const container = document.getElementById('resultsGrid');

let cart = JSON.parse(localStorage.getItem("cart")) || [];

// Fonction pour ajouter au panier
function addToCart(book) {
  const existing = cart.find(item => item.id === book.id);

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ ...book, quantity: 1 });
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  alert(`✅ "${book.title}" a été ajouté au panier`);
}

// Charger les résultats
async function loadSearch() {
  const books = await searchBooks(keyword);

  document.getElementById('searchKeyword').textContent = keyword;

  if (books.length === 0) {
    container.innerHTML = '<p>Aucun livre trouvé</p>';
    return;
  }

  container.innerHTML = ""; // vider le container avant d'ajouter

  books.forEach(book => {
    const card = document.createElement('div');
    card.className = "book-card";
    card.innerHTML = `
      <img src="/BookStore_Frontend/assets/${book.cover}" alt="${book.title}">
      <h3>${book.title}</h3>
      <p>${book.author}</p>
      <p><strong>${book.price} €</strong></p>
      <button class="btn btn-primary">Ajouter au panier</button>
    `;

    card.querySelector('button').addEventListener('click', () => addToCart(book));
    container.appendChild(card);
  });
}

loadSearch();

