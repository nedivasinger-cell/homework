const app = document.querySelector("#app");
const backLink = document.querySelector("#back-link");
const showUsersButton = document.querySelector("#show-users");
const postsPerPage = 10;

let selectedUser = null;
let posts = [];
let currentPage = 0;

async function fetchJSON(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
}

async function loadUsers() {
  backLink.hidden = true;
  app.textContent = "Loading blogs...";

  try {
    const users = await fetchJSON("https://jsonplaceholder.typicode.com/users");
    renderUsers(users);
  } catch (error) {
    app.textContent = "Could not load blogs.";
    console.error(error);
  }
}

function renderUsers(users) {
  app.innerHTML = users
    .map(
      (user) => `
        <article class="card">
          <h2>${escapeHTML(user.name)}</h2>
          <p>
            Website:
            <a href="https://${escapeHTML(user.website)}" target="_blank" rel="noreferrer">
              ${escapeHTML(user.website)}
            </a>
          </p>
          <p><strong>Company:</strong> ${escapeHTML(user.company.name)}</p>
          <p>${escapeHTML(user.company.catchPhrase)}</p>
          <button type="button" class="view-blog" data-user-id="${user.id}">
            View blog
          </button>
        </article>
      `
    )
    .join("");
}

function escapeHTML(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

app.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) {
    return;
  }

  if (button.classList.contains("view-blog")) {
    loadBlog(Number(button.dataset.userId));
  } else if (button.id === "previous" && currentPage > 0) {
    currentPage -= 1;
    renderPosts();
  } else if (
    button.id === "next" &&
    currentPage < Math.ceil(posts.length / postsPerPage) - 1
  ) {
    currentPage += 1;
    renderPosts();
  }
});

showUsersButton.addEventListener("click", loadUsers);

async function loadBlog(userId) {
  app.textContent = "Loading blog...";
  backLink.hidden = false;

  try {
    const [users, userPosts] = await Promise.all([
      fetchJSON("https://jsonplaceholder.typicode.com/users"),
      fetchJSON(
        `https://jsonplaceholder.typicode.com/posts?userId=${userId}`
      ),
    ]);

    selectedUser = users.find((user) => user.id === userId);
    if (!selectedUser) {
      throw new Error(`User ${userId} was not found.`);
    }

    posts = userPosts;
    currentPage = 0;
    renderBlog();
  } catch (error) {
    app.textContent = "Could not load this blog.";
    console.error(error);
  }
}

function renderBlog() {
  app.innerHTML = `
    <section>
      <h2>${escapeHTML(selectedUser.name)}'s Blog</h2>
      <p>${escapeHTML(selectedUser.company.name)}</p>
      <div id="posts"></div>
      <div class="pagination">
        <button id="previous" type="button">Previous</button>
        <span id="page-info"></span>
        <button id="next" type="button">Next</button>
      </div>
    </section>
  `;

  renderPosts();
}

function renderPosts() {
  const start = currentPage * postsPerPage;
  const visiblePosts = posts.slice(start, start + postsPerPage);
  const totalPages = Math.ceil(posts.length / postsPerPage);

  document.querySelector("#posts").innerHTML = visiblePosts
    .map(
      (post) => `
        <article class="post">
          <h3>${escapeHTML(post.title)}</h3>
          <p>${escapeHTML(post.body)}</p>
        </article>
      `
    )
    .join("");

  document.querySelector("#page-info").textContent =
    totalPages === 0 ? "No posts" : `Page ${currentPage + 1} of ${totalPages}`;
  document.querySelector("#previous").disabled = currentPage === 0;
  document.querySelector("#next").disabled = currentPage >= totalPages - 1;
}

loadUsers();
