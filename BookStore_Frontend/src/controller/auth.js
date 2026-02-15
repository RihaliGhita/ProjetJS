const form = document.getElementById('loginForm');
const passwordInput = document.getElementById('password');
const displayBtn = document.getElementById('displayPassword');
displayBtn.addEventListener("click",()=> {
    if(passwordInput.type==="password"){//si le type est password on le change en text pour afficher le mot de passe
        passwordInput.type="text";
        displayBtn.textContent="🚫";
    }else{//sinon on le change en password pour masquer le mot de passe
        passwordInput.type="password";
        displayBtn.textContent="👁";
    }
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  // ✅ récupérer ici
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;

  try {
    const response = await fetch('http://localhost:3000/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
      credentials: 'include', // Très important pour les cookies de session
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Erreur login");
    }
    // ... après le login réussi
    const user = data.user;
    localStorage.setItem("userId", user.id);
    localStorage.setItem("userRole", user.role); // On stocke 'admin' ou 'user'

    if (user.role === 'admin') {
       window.location.href = 'Dashboard.html'; // L'admin va aussi au dashboard, mais verra plus d'options
    } else {
        window.location.href = 'Dashboard.html';
      }
   
    alert('Connexion réussie !');
   
  } catch (err) {
    alert(err.message);
  }
});
