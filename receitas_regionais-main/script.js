const secLogin = document.getElementById("secLogin");
const secUsuarios = document.getElementById("secUsuarios");
const secReceitas = document.getElementById("secReceitas");
const secRecuperar = document.getElementById("secRecuperar");
const secPerfil = document.getElementById("secPerfil");

const btnLogin = document.getElementById("btnLogin");
const btnUsuarios = document.getElementById("btnUsuarios");
const btnReceitas = document.getElementById("btnReceitas");
const btnPerfil = document.getElementById("btnPerfil");
const usuarioAtivoSpan = document.getElementById("usuarioAtivo");

let usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];
let receitas = JSON.parse(localStorage.getItem("receitas")) || [];
let usuarioLogado = JSON.parse(localStorage.getItem("usuarioLogado")) || null;

function mostrar(secao) {
  [secLogin, secUsuarios, secReceitas, secRecuperar, secPerfil].forEach(s => s.classList.add("hidden"));
  if (secao) secao.classList.remove("hidden");
}

btnLogin.addEventListener("click", () => mostrar(secLogin));
btnUsuarios.addEventListener("click", () => mostrar(secUsuarios));
btnReceitas.addEventListener("click", () => {
  if (!usuarioLogado) return alert("Faça login para gerenciar receitas!");
  mostrar(secReceitas);
});
btnPerfil.addEventListener("click", () => {
  if (!usuarioLogado) return alert("Você precisa estar logado!");
  mostrar(secPerfil);
  mostrarPerfil();
});

function atualizarUsuarioAtivo() {
  usuarioAtivoSpan.textContent = usuarioLogado ? `👤 ${usuarioLogado.nome}` : "";
}
atualizarUsuarioAtivo();

document.getElementById("formUsuario").addEventListener("submit", e => {
  e.preventDefault();
  const nome = document.getElementById("nomeUsuario").value;
  const email = document.getElementById("emailUsuario").value;
  const senha = document.getElementById("senhaUsuario").value;

  if (usuarios.some(u => u.email === email)) {
    alert("Email já cadastrado!");
    return;
  }

  usuarios.push({ nome, email, senha });
  localStorage.setItem("usuarios", JSON.stringify(usuarios));
  alert("Usuário cadastrado com sucesso!");
  e.target.reset();
  mostrar(secLogin);
});

document.getElementById("formLogin").addEventListener("submit", e => {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value;
  const senha = document.getElementById("loginSenha").value;

  const usuario = usuarios.find(u => u.email === email && u.senha === senha);
  if (!usuario) {
    alert("Email ou senha incorretos!");
    return;
  }

  usuarioLogado = usuario;
  localStorage.setItem("usuarioLogado", JSON.stringify(usuarioLogado));
  atualizarUsuarioAtivo();
  alert(`Bem-vindo, ${usuario.nome}!`);
  mostrar(secReceitas);
});

document.getElementById("linkEsqueceu").addEventListener("click", e => {
  e.preventDefault();
  mostrar(secRecuperar);
});

document.getElementById("formRecuperar").addEventListener("submit", e => {
  e.preventDefault();
  const email = document.getElementById("emailRecuperar").value;
  const usuario = usuarios.find(u => u.email === email);
  const msg = document.getElementById("msgRecuperar");

  if (!usuario) {
    msg.textContent = "Email não encontrado.";
    msg.style.color = "red";
  } else {
    msg.textContent = `Um link de recuperação foi enviado para ${email} (simulação).`;
    msg.style.color = "green";
  }
});

const formReceita = document.getElementById("formReceita");
const listaReceitas = document.getElementById("listaReceitas");
let editIndex = null;

function atualizarReceitas() {
  listaReceitas.innerHTML = "";
  receitas.forEach((r, i) => {
    const div = document.createElement("div");
    div.className = "receita";

    div.innerHTML = `
      ${r.foto ? `<img src="${r.foto}" alt="Foto da receita" class="foto-receita">` : ""}
      <h4>${r.titulo}</h4>
      <strong>Autor:</strong> ${r.autor}<br>
      <strong>Ingredientes:</strong>
      <ul>${r.ingredientes.map(i => `<li>${i}</li>`).join("")}</ul>
      <strong>Modo de Preparo:</strong>
      <ol>${r.preparo.map(p => `<li>${p}</li>`).join("")}</ol>
      <p><strong>Tags:</strong> ${r.tags}</p>
      ${usuarioLogado && usuarioLogado.email === r.emailAutor ? `
        <button class="editar" data-id="${i}">Editar</button>
        <button class="excluir" data-id="${i}">Excluir</button>
      ` : ""}
    `;
    listaReceitas.appendChild(div);
  });
}
atualizarReceitas();

function lerImagem(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

formReceita.addEventListener("submit", async (e) => {
  e.preventDefault();
  const titulo = document.getElementById("tituloReceita").value;
  const ingredientes = document.getElementById("ingredientes").value.split("\n");
  const preparo = document.getElementById("preparo").value.split("\n");
  const tags = document.getElementById("tags").value;
  const fotoInput = document.getElementById("fotoReceita");

  if (!usuarioLogado) return alert("Faça login para cadastrar uma receita!");

  let fotoBase64 = "";
  if (fotoInput.files.length > 0) {
    fotoBase64 = await lerImagem(fotoInput.files[0]);
  }

  const nova = {
    titulo,
    ingredientes,
    preparo,
    tags,
    foto: fotoBase64,
    autor: usuarioLogado.nome,
    emailAutor: usuarioLogado.email
  };

  if (editIndex !== null) {
    receitas[editIndex] = nova;
    editIndex = null;
  } else {
    receitas.push(nova);
  }

  localStorage.setItem("receitas", JSON.stringify(receitas));
  formReceita.reset();
  atualizarReceitas();
});

listaReceitas.addEventListener("click", e => {
  const id = e.target.dataset.id;
  if (e.target.classList.contains("editar")) {
    const r = receitas[id];
    document.getElementById("tituloReceita").value = r.titulo;
    document.getElementById("ingredientes").value = r.ingredientes.join("\n");
    document.getElementById("preparo").value = r.preparo.join("\n");
    document.getElementById("tags").value = r.tags;
    editIndex = id;
  }
  if (e.target.classList.contains("excluir")) {
    receitas.splice(id, 1);
    localStorage.setItem("receitas", JSON.stringify(receitas));
    atualizarReceitas();
  }
});

function mostrarPerfil() {
  const perfilInfo = document.getElementById("perfilInfo");
  const minhasReceitas = document.getElementById("minhasReceitas");

  perfilInfo.innerHTML = `
    <p><strong>Nome:</strong> ${usuarioLogado.nome}</p>
    <p><strong>Email:</strong> ${usuarioLogado.email}</p>
  `;

  const receitasDoUsuario = receitas.filter(r => r.emailAutor === usuarioLogado.email);
  minhasReceitas.innerHTML = receitasDoUsuario.length
    ? receitasDoUsuario.map(r => `
      <div class="receita">
        ${r.foto ? `<img src="${r.foto}" alt="Foto da receita" class="foto-receita">` : ""}
        <h4>${r.titulo}</h4>
        <ul>${r.ingredientes.map(i => `<li>${i}</li>`).join("")}</ul>
        <p><strong>Tags:</strong> ${r.tags}</p>
      </div>
    `).join("")
    : "<p>Nenhuma receita cadastrada ainda.</p>";
}
