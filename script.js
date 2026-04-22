// ===== SIMPLE "ADMIN LOGIN" =====
const PASSWORD = "Please poop on me"; // change this

function checkPassword() {
  const input = document.getElementById("password").value;
  const msg = document.getElementById("loginMsg");

  if (input === PASSWORD) {
    document.getElementById("upload").classList.remove("hidden");
    document.getElementById("vault").classList.remove("hidden");
    document.getElementById("loginBox").classList.add("hidden");
    loadMods();
  } else {
    msg.textContent = "Wrong password, peasant.";
  }
}

// ===== INDEXEDDB STORAGE =====
let db;

const request = indexedDB.open("ModVault", 1);

request.onupgradeneeded = function(e) {
  db = e.target.result;
  db.createObjectStore("mods", { keyPath: "id" });
};

request.onsuccess = function(e) {
  db = e.target.result;
};

// ===== UPLOAD MOD =====
function uploadMod() {
  const file = document.getElementById("fileInput").files[0];
  if (!file) return alert("Select a .zip file");

  const reader = new FileReader();

  reader.onload = function(e) {
    const mod = {
      id: Date.now(),
      name: file.name,
      data: e.target.result
    };

    const tx = db.transaction("mods", "readwrite");
    tx.objectStore("mods").add(mod);

    tx.oncomplete = () => {
      loadMods();
      alert("Mod stored in vault!");
    };
  };

  reader.readAsArrayBuffer(file);
}

// ===== LOAD MODS =====
function loadMods() {
  const list = document.getElementById("modList");
  list.innerHTML = "";

  const tx = db.transaction("mods", "readonly");
  const store = tx.objectStore("mods");

  store.openCursor().onsuccess = function(e) {
    const cursor = e.target.result;

    if (cursor) {
      const mod = cursor.value;

      const div = document.createElement("div");
      div.className = "mod-item";

      const blob = new Blob([mod.data], { type: "application/zip" });
      const url = URL.createObjectURL(blob);

      div.innerHTML = `
        <p>⚔ ${mod.name}</p>
        <a href="${url}" download="${mod.name}">
          <button>Download</button>
        </a>
      `;

      list.appendChild(div);

      cursor.continue();
    }
  };
}