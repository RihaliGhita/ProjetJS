

const form = document.getElementById("registerForm");
const passwordInput = document.getElementById("password");
const displayBtn = document.getElementById("displayPassword");
displayBtn.addEventListener("click",()=> {
    if(passwordInput.type==="password"){//si le type est password on le change en text pour afficher le mot de passe
        passwordInput.type="text";
        displayBtn.textContent="🚫";
    }else{//sinon on le change en password pour masquer le mot de passe
        passwordInput.type="password";
        displayBtn.textContent="👁";
    }
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const firstName = document.getElementById("firstName").value.trim();
  const lastName = document.getElementById("lastName").value.trim();
  const email = document.getElementById("email").value.trim();
  const role = document.getElementById("role").value;
  const password = document.getElementById("password").value;
  const confirmPassword = document.getElementById("confirmPassword").value;
  const numberPhone=document.getElementById("numPhone").value;
  const result = document.getElementById("result");
  //  Vérifications simples
  if (!firstName || !lastName || !email || !password || !numberPhone) {
    alert("Veuillez remplir tous les champs");
    return;
  }
  if (password.length < 8) {
    alert("Le mot de passe doit contenir au moins 8 caractères");
    return;
  }
  if (password !== confirmPassword) {
    alert("Les mots de passe ne correspondent pas");
    return;
  }
  const userData = {
        firstName,
        lastName,
        email,
      phone: numberPhone,
        role, // On envoie le rôle ici
        password
    };
  // Envoi au backend
  try {
    const response = await fetch("http://localhost:3000/users/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      credentials: "include", // pour les sessions
      body: JSON.stringify(userData )// On envoie tout l'objet userData
    });

    const data = await response.json();
    if (response.ok) {
                result.textContent="Inscription Successful";
                result.style.color="green";
                localStorage.setItem("currentUser", JSON.stringify(data.user));
                localStorage.setItem("userId", data.user.id);
                window.location.href="/BookStore_Frontend/src/view/auth.html";
        }else{
           result.textContent="Inscription Failed";
           result.style.color="red";
       }
  
 }catch (error) {
    console.error(error);
    alert("Erreur serveur");
  }
});
