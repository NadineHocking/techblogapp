let token = localStorage.getItem("authToken");
let currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
let categories = [];

function showApp() {
  document.getElementById("auth-container").classList.add("hidden");
  document.getElementById("app-container").classList.remove("hidden");
  document.getElementById("current-username").textContent = currentUser ? currentUser.username : "";
}

function register() {
  const username = document.getElementById("username").value;
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  fetch("http://localhost:3001/api/users", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, email, password }),
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.errors) {
        alert(data.errors[0].message);
      } else if (data.token) {
        token = data.token;
        currentUser = data.userData;
        localStorage.setItem("authToken", token);
        localStorage.setItem("currentUser", JSON.stringify(currentUser));
        showApp();
        loadCategories().then(fetchPosts);
      } else {
        alert(data.message || "Registration failed");
      }
    })
    .catch((error) => console.log(error));
}

function login() {
  const email = document.getElementById("login-email").value;
  const password = document.getElementById("login-password").value;
  fetch("http://localhost:3001/api/users/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.token) {
        token = data.token;
        currentUser = data.userData;
        localStorage.setItem("authToken", token);
        localStorage.setItem("currentUser", JSON.stringify(currentUser));
        showApp();
        loadCategories().then(fetchPosts);
      } else {
        alert(data.message);
      }
    })
    .catch((error) => console.log(error));
}

function logout() {
  fetch("http://localhost:3001/api/users/logout", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  }).then(() => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("currentUser");
    token = null;
    currentUser = null;
    document.getElementById("auth-container").classList.remove("hidden");
    document.getElementById("app-container").classList.add("hidden");
  });
}

function loadCategories() {
  return fetch("http://localhost:3001/api/categories")
    .then((res) => res.json())
    .then((data) => {
      categories = data;

      const filterSelect = document.getElementById("category-filter");
      filterSelect.innerHTML = '<option value="">All categories</option>';
      categories.forEach((cat) => {
        const opt = document.createElement("option");
        opt.value = cat.id;
        opt.textContent = cat.category_name;
        filterSelect.appendChild(opt);
      });

      const postSelect = document.getElementById("post-category");
      postSelect.innerHTML = '<option value="">No category</option>';
      categories.forEach((cat) => {
        const opt = document.createElement("option");
        opt.value = cat.id;
        opt.textContent = cat.category_name;
        postSelect.appendChild(opt);
      });
    });
}

function fetchPosts() {
  const categoryId = document.getElementById("category-filter").value;
  const query = categoryId ? `?category=${categoryId}` : "";

  fetch(`http://localhost:3001/api/posts${query}`)
    .then((res) => res.json())
    .then((posts) => {
      const postsContainer = document.getElementById("posts");
      postsContainer.innerHTML = "";

      if (posts.length === 0) {
        postsContainer.innerHTML = "<p>No posts in this category yet.</p>";
        return;
      }

      posts.forEach((post) => {
        const div = document.createElement("div");
        div.className = "post";
        const isOwner = currentUser && post.userId === currentUser.id;
        const categoryLabel = post.category ? post.category.category_name : "Uncategorized";

        div.innerHTML = `
          <h3>${escapeHtml(post.title)}</h3>
          <p>${escapeHtml(post.content)}</p>
          <small>By: ${escapeHtml(post.user ? post.user.username : "unknown")} in ${escapeHtml(categoryLabel)}
          on ${new Date(post.createdOn).toLocaleString()}</small>
          ${isOwner ? `
            <div class="post-actions">
              <button onclick="startEditPost(${post.id})">Edit</button>
              <button onclick="deletePost(${post.id})">Delete</button>
            </div>` : ""}
        `;
        postsContainer.appendChild(div);
      });
    });
}

function escapeHtml(str) {
  const p = document.createElement("p");
  p.textContent = str;
  return p.innerHTML;
}

function submitPost() {
  const id = document.getElementById("post-id").value;
  const title = document.getElementById("post-title").value;
  const content = document.getElementById("post-content").value;
  const categoryId = document.getElementById("post-category").value || null;

  const url = id
    ? `http://localhost:3001/api/posts/${id}`
    : "http://localhost:3001/api/posts";
  const method = id ? "PUT" : "POST";

  fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ title, content, categoryId }),
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.message && data.message.includes("only")) {
        alert(data.message);
        return;
      }
      resetPostForm();
      fetchPosts();
    });
}

function startEditPost(id) {
  fetch(`http://localhost:3001/api/posts/${id}`)
    .then((res) => res.json())
    .then((post) => {
      document.getElementById("post-id").value = post.id;
      document.getElementById("post-title").value = post.title;
      document.getElementById("post-content").value = post.content;
      document.getElementById("post-category").value = post.categoryId || "";
      document.getElementById("form-heading").textContent = "Edit Post";
      document.getElementById("post-submit-btn").textContent = "Save changes";
      document.getElementById("post-cancel-btn").classList.remove("hidden");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
}

function resetPostForm() {
  document.getElementById("post-id").value = "";
  document.getElementById("post-title").value = "";
  document.getElementById("post-content").value = "";
  document.getElementById("post-category").value = "";
  document.getElementById("form-heading").textContent = "Create a Post";
  document.getElementById("post-submit-btn").textContent = "Submit Post";
  document.getElementById("post-cancel-btn").classList.add("hidden");
}

function deletePost(id) {
  if (!confirm("Delete this post?")) return;
  fetch(`http://localhost:3001/api/posts/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  })
    .then((res) => res.json())
    .then(() => fetchPosts());
}

// If already logged in from a previous session, skip straight to the app
if (token && currentUser) {
  showApp();
  loadCategories().then(fetchPosts);
}