// Vérification de session utilisateur
const currentUser = JSON.parse(localStorage.getItem("currentUser"));
if (!currentUser) {
	window.location.href = "/BookStore_Frontend/src/view/auth.html";
}

// ... Logique du panier à ajouter ici ...
