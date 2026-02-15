
const checkoutForm = document.getElementById("checkoutForm");

checkoutForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const cardType = document.getElementById("cardType").value;
  const cardNumber = document.getElementById("cardNumber").value;
  const expiry = document.getElementById("expiry").value;
  const cvv = document.getElementById("cvv").value;

  if (!cardType || !cardNumber || !expiry || !cvv) {
    alert("Veuillez remplir tous les champs");
    return;
  } 
   const orderId = localStorage.getItem("orderId");
    const userId = localStorage.getItem("userId");
 


  if (!orderId) {
    alert("Commande introuvable ❌");
    return;
  }

  try {
    const response = await fetch("http://localhost:3000/payment", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        orderId: Number(orderId),
        cardType,
        cardNumber,
      }),
    });

    if (response.ok) {
      alert("Paiement réussi ✅");
      // 🔹 Nettoyage après paiement
      localStorage.removeItem("cart");
      localStorage.removeItem("orderId");
      // 🔹 Redirection vers la bibliothèque (PDF)
      window.location.href = "library.html";
    } else {
      alert("Erreur paiement");
    }

  } catch (error) {
    console.error(error);
    alert("Erreur serveur");
  }
});
