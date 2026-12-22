
"use strict";

const token = localStorage.getItem("neuro_token");

if (!token) {
  window.location.href = "/";
}

const $ = id => document.getElementById(id);

let currentConversation = null;
let sending = false;

const headers = {
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`
};

async function api(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { ...headers, ...(options.headers || {}) }
  });

  const data = await response.json().catch(() => ({}));

  if (response.status === 401) {
    localStorage.removeItem("neuro_token");
    localStorage.removeItem("neuro_user");
    window.location.href = "/";
    throw new Error("Sessão expirada.");
  }

  if (!response.ok) {
    throw new Error(data.error || "Erro na comunicação.");
  }

  return data;
}

function addMessage(role, content) {
  $("welcome").classList.add("hidden");

  const item = document.createElement("div");
  item.className = `message ${role}`;

  const avatar = document.createElement("div");
  avatar.className = "message-avatar";
  avatar.textContent = role === "assistant" ? "N" : "EU";

  const body = document.createElement("div");
  body.className = "message-content";
  body.textContent = content;

  item.append(avatar, body);
  $("messages").appendChild(item);

  window.scrollTo({
    top: document.body.scrollHeight,
    behavior: "smooth"
  });

  return body;
}

async function loadConversations() {
  const conversations = await api("/api/conversations");
  $("conversationList").replaceChildren();

  conversations.forEach(conversation => {
    const button = document.createElement("button");
    button.className = "conversation-item";
    button.textContent = conversation.title;
    button.addEventListener("click", () => openConversation(conversation.id));
    $("conversationList").appendChild(button);
  });
}

async function createConversation() {
  const conversation = await api("/api/conversations", {
    method: "POST",
    body: JSON.stringify({})
  });

  currentConversation = conversation.id;
  $("messages").replaceChildren();
  $("welcome").classList.remove("hidden");

  await loadConversations();
}

async function openConversation(id) {
  currentConversation = id;
  $("messages").replaceChildren();

  const messages = await api(`/api/conversations/${id}/messages`);

  if (!messages.length) {
    $("welcome").classList.remove("hidden");
  } else {
    $("welcome").classList.add("hidden");
    messages.forEach(message => addMessage(message.role, message.content));
  }

  document.querySelectorAll(".conversation-item").forEach(button => {
    button.classList.remove("active");
  });

  $("sidebar").classList.remove("open");
}

async function sendMessage(text) {
  if (sending || !text.trim()) return;

  sending = true;
  $("sendBtn").disabled = true;

  try {
    if (!currentConversation) {
      await createConversation();
    }

    addMessage("user", text);
    $("messageInput").value = "";

    const loading = addMessage("assistant", "A pensar...");

    const data = await api("/api/chat", {
      method: "POST",
      body: JSON.stringify({
        conversationId: currentConversation,
        message: text
      })
    });

    loading.textContent = data.answer;
    await loadConversations();
  } catch (error) {
    addMessage("assistant", `Não foi possível concluir: ${error.message}`);
  } finally {
    sending = false;
    $("sendBtn").disabled = false;
  }
}

$("sendBtn").addEventListener("click", () => {
  sendMessage($("messageInput").value);
});

$("messageInput").addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage($("messageInput").value);
  }
});

$("newChatBtn").addEventListener("click", createConversation);

$("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("neuro_token");
  localStorage.removeItem("neuro_user");
  window.location.href = "/";
});

$("menuBtn").addEventListener("click", () => {
  $("sidebar").classList.toggle("open");
});

$("toolsBtn").addEventListener("click", () => {
  $("toolPanel").classList.toggle("hidden");
});

$("searchBtn").addEventListener("click", async () => {
  const query = $("searchInput").value.trim();
  if (!query) return;

  $("toolResults").textContent = "A pesquisar...";

  try {
    const data = await api("/api/search", {
      method: "POST",
      body: JSON.stringify({ query })
    });

    $("toolResults").replaceChildren();

    if (!data.results.length) {
      $("toolResults").textContent = "Não foram encontrados resultados.";
      return;
    }

    data.results.forEach(result => {
      const item = document.createElement("div");
      item.className = "result-item";

      const link = document.createElement("a");
      link.href = result.link;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = result.title;

      const description = document.createElement("p");
      description.textContent = result.snippet;

      item.append(link, description);
      $("toolResults").appendChild(item);
    });
  } catch (error) {
    $("toolResults").textContent = error.message;
  }
});

$("analyzeBtn").addEventListener("click", async () => {
  const url = $("urlInput").value.trim();
  if (!url) return;

  $("toolResults").textContent = "A analisar a página...";

  try {
    const page = await api("/api/analyze-url", {
      method: "POST",
      body: JSON.stringify({ url })
    });

    $("toolResults").replaceChildren();

    const title = document.createElement("h3");
    title.textContent = page.title;

    const description = document.createElement("p");
    description.textContent = page.description;

    const content = document.createElement("p");
    content.textContent = page.content;

    const save = document.createElement("button");
    save.className = "secondary-btn";
    save.textContent = "Enviar conteúdo para revisão";

    save.addEventListener("click", async () => {
      try {
        const result = await api("/api/knowledge", {
          method: "POST",
          body: JSON.stringify({
            title: page.title,
            content: page.content,
            sourceUrl: page.url
          })
        });

        save.textContent = result.message;
        save.disabled = true;
      } catch (error) {
        save.textContent = error.message;
      }
    });

    $("toolResults").append(title, description, content, save);
  } catch (error) {
    $("toolResults").textContent = error.message;
  }
});

document.querySelectorAll("[data-prompt]").forEach(button => {
  button.addEventListener("click", () => {
    sendMessage(button.dataset.prompt);
  });
});

async function initialize() {
  try {
    const user = await api("/api/me");
    $("userName").textContent = user.name;
    await loadConversations();
  } catch (error) {
    console.error(error);
  }
}

initialize();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(console.error);
  });
}
