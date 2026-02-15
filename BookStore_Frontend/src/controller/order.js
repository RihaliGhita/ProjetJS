
export async function createOrder(userId, cardNumber) {
  const response = await fetch("http://localhost:3000/orders/checkout", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      userId,
      cardNumber,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Erreur commande");
  }

  // sauvegarder orderId
  localStorage.setItem("orderId", data.orderId);

  return data;
}
