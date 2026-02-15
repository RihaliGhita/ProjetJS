import { getAllBooks, searchBooks } from '../Services/BookService.js';
import { createOrder } from "./order.js";

/************************************
 * 1. SÉLECTEURS DOM
 ************************************/
const booksGrid = document.getElementById("booksGrid");

const cartBtn = document.getElementById("cartBtn");
const cartSidebar = document.getElementById("cartSidebar");
const cartOverlay = document.getElementById("cartOverlay");
const cartClose = document.getElementById("cartClose");

const cartItemsDiv = document.getElementById("cartItems");
const cartTotalSpan = document.getElementById("cartTotal");
const cartCountSpan = document.getElementById("cartCount");

const newsletterForm = document.getElementById("newsletterForm");
const emailInput = document.getElementById("mail");

const searchInput = document.getElementById("searchInput");
const searchBtn = document.querySelector(".search-btn");

const CommanderBtn = document.getElementById("commanderBtn");
const addCartBtn = document.getElementById("modalAddCart");

/************************************
 * GESTION DES RÔLES ET AUTH
 ************************************/
function checkAccess() {
    const role = localStorage.getItem("userRole");
    const adminLink = document.getElementById("adminLink");
    const logoutBtn = document.getElementById("logoutBtn");

    // Si l'utilisateur est admin, on montre le lien
    if (role === 'admin') {
        if (adminLink) adminLink.style.display = 'block';
    }

    // Gestion du bouton déconnexion
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.clear(); // Vide le panier, le rôle et l'ID
            window.location.href = "auth.html";
        });
    }
}



/************************************
 * 2. VARIABLES GLOBALES
 ************************************/
let books = [];
let cart = JSON.parse(localStorage.getItem("cart")) || [];

/************************************
 * 3. INITIALISATION
 ************************************/
async function init() {
  checkAccess(); // <--- Vérification du rôle ici
  books = await getAllBooks();
  renderBooks();
  renderCart();
}

init();

/************************************
 * 4. AFFICHAGE DES LIVRES
 ************************************/
function displayBooks(bookList) {
  booksGrid.innerHTML = "";

  bookList.forEach(book => {
    const card = document.createElement("div");
    card.className = "book-card";
     const imageUrl = `http://localhost:3000/uploads/covers/${book.cover}`;
    card.innerHTML = `
      <img src="${imageUrl}" alt="${book.title} ">
      <h3>${book.title}</h3>
      <p>${book.author}</p>
      <p><strong>${book.price} MAD</strong></p>
      <button class="btn btn-primary">Ajouter au panier</button>
    `;

    card.querySelector("button")
      .addEventListener("click", () => addToCart(book));

    booksGrid.appendChild(card);
  });
}

function renderBooks() {
  displayBooks(books);
}

/************************************
 * 5. LOGIQUE PANIER
 ************************************/
async function addToCart(book) {
  const userId = localStorage.getItem("userId");

  if (!userId) {
    window.location.href = "auth.html";
    return;
  }
   const existing = cart.find(item => item.id === book.id); 
   if (existing) { 
    existing.quantity++;

    }
    else { 
      cart.push({ ...book, quantity: 1 });
     }
  try {
    const res = await fetch("http://localhost:3000/cart/add", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        userId: parseInt(userId),
        bookId: book.id
      })
    });

    if (!res.ok) {
      throw new Error("Erreur ajout panier");
    }

    alert("Livre ajouté au panier ✅");

  } catch (error) {
    console.error(error);
    alert("Erreur lors de l'ajout au panier");
  }
  saveCart(); renderCart();
}
function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
  renderCart();
}

function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}



/************************************
 * 6. AFFICHAGE PANIER
 ************************************/
function renderCart() {
  cartItemsDiv.innerHTML = "";

  let total = 0;
  let count = 0;

  cart.forEach(item => {
    total += item.price * item.quantity;
    count += item.quantity;

    const div = document.createElement("div");
    div.className = "cart-item";
    const imageUrl = `http://localhost:3000/uploads/covers/${item.cover}`;
    div.innerHTML = `
      <img src="${imageUrl}" alt="${item.title}">
      <div class="cart-item-info">
        <h4>${item.title}</h4>
        <p>${item.price} MAD x ${item.quantity}</p>
      </div>
      <button class="remove-btn">✕</button>
    `;

    div.querySelector("button")
      .addEventListener("click", () => removeFromCart(item.id));

    cartItemsDiv.appendChild(div);
  });

  cartTotalSpan.textContent = total.toFixed(2) + " MAD";
  cartCountSpan.textContent = count;
}

/************************************
 * 7. PANIER SIDEBAR
 ************************************/
cartBtn.addEventListener("click", () => {
  cartSidebar.classList.add("open");
  cartOverlay.classList.add("active");
});

cartClose.addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

function closeCart() {
  cartSidebar.classList.remove("open");
  cartOverlay.classList.remove("active");
}

/************************************
 * 8. FILTRE PAR CATÉGORIE
 ************************************/
const categoryCard = document.querySelectorAll(".category-card");

categoryCard.forEach(btn => {
  btn.addEventListener("click", handleFilter);
});

function handleFilter(event) {
  const category = event.currentTarget.dataset.category;

  if (category === "all") {
    renderBooks();
  } else {
    const filtered = books.filter(b => b.category === category);
    displayBooks(filtered);
  }
}



/************************************
 * 10. RECHERCHE
 ************************************/
searchBtn.addEventListener("click", searchBook);

searchInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") searchBook();
});

function searchBook() {
  const query = searchInput.value.trim().toLowerCase();
  if (!query) return;

  const result = books.filter(book =>
    book.title.toLowerCase().includes(query) ||
    book.author.toLowerCase().includes(query)
  );

  displayBooks(result);
}

/************************************
 * 11. COMMANDER
 ************************************/


CommanderBtn.addEventListener("click", handleCommander);
async function handleCommander(event) {
    event.preventDefault();
    const userId = localStorage.getItem("userId");
    if (!userId) {
        window.location.href = "auth.html";
        return;
    }
    try {
        const res = await fetch(`http://localhost:3000/cart/${userId}`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json"
            }
        });
        // ✅ vérifier réponse serveur
        if (!res.ok) {
            throw new Error("Impossible de récupérer le panier");
        }
        // ✅ lire la réponse en texte
        const text = await res.text();
        if (!text) {
            alert("Votre panier est vide 🛒");
            return;
        }
        // ✅ parser seulement si texte existe
        const cart = JSON.parse(text);
        console.log("Panier reçu du backend :", cart);
        // ✅ vérifier contenu panier
        if (!cart || !cart.items || cart.items.length === 0) {
            alert("Votre panier est vide");
            return;
        }
        // ✅ création commande
       const orderResponse = await fetch( "http://localhost:3000/orders/create",{
           method: "POST",
          headers: {
            "Content-Type": "application/json"
            },
          body: JSON.stringify({userId: parseInt(userId)})
    } );
        if (!orderResponse.ok) {
            throw new Error("Erreur lors de la création de la commande");
        }

        const orderData = await orderResponse.json();

        // ✅ sauvegarder orderId
        localStorage.setItem("orderId", orderData.orderId);

        // ✅ redirection paiement
        window.location.href = "payment.html";

    } catch (error) {
        console.error("Erreur :", error);
        alert("Une erreur est survenue lors de la commande.");
    }
}



/************************************
 * 12. AJOUT PANIER (MODAL)
 ************************************/
addCartBtn.addEventListener("click", handleAddToCart);

async function handleAddToCart() {
  const userId = localStorage.getItem("userId");

  if (!userId) {
    alert("Veuillez vous connecter");
    window.location.href = "login.html";
    return;
  }

  const bookId = addCartBtn.dataset.bookId;

  try {
    const res = await fetch( `http://localhost:3000/cart/add/${userId}/${bookId}`,
      { method: "POST" }
    );

    if (!res.ok) 
      throw new Error();
    alert("Livre ajouté au panier 🛒");

  } catch {
    alert("Erreur serveur");
  }
}
