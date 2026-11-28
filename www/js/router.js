
const routes = {
  home: "home.html",
  wishlist: "wishlist.html",
  friends: "friends.html",

  "friend-add": "friend-add.html",
  "friend-detail": "friend-detail.html",
  "friend-select": "friend-select.html",

  "wish-add": "wish-add.html",
  "wish-link": "wish-link.html",
  "wish-detail": "wish-detail.html",
  "wishlist-detail": "wishlist-detail.html"
};

// 아직 구현되지 않은 화면
const placeholders = {
  community: "커뮤니티 화면 준비 중"
};

let navigationId = 0;

export async function navigate(page) {
  const content = document.querySelector("#app-content");

  if (!content) return;

  const currentNavigation = ++navigationId;

  try {
    if (Object.hasOwn(placeholders, page)) {
      content.innerHTML = `
        <section class="page-container">
          <h1>${placeholders[page]}</h1>
        </section>
      `;
    } else {
      const file = routes[page];

      if (!file) {
        console.warn(`등록되지 않은 페이지: ${page}`);
        return;
      }

      const response = await fetch(`./pages/${file}`);

      if (!response.ok) {
        throw new Error(`페이지 로드 실패: ${file}`);
      }

      const html = await response.text();

      // 빠르게 탭을 전환했을 때 이전 요청 결과 무시
      if (currentNavigation !== navigationId) return;

      content.innerHTML = html;
    }

    // Navigation ON / OFF
    document.querySelectorAll(".nav-item").forEach(button => {
      const active = button.dataset.page === page;

      button.classList.toggle("active", active);

      if (active) {
        button.setAttribute("aria-current", "page");
      } else {
        button.removeAttribute("aria-current");
      }
    });

  } catch (error) {
    if (currentNavigation !== navigationId) return;

    console.error("화면 전환 오류:", error);

    content.innerHTML = `
      <section class="page-container">
        <p>화면을 불러오지 못했습니다.</p>
      </section>
    `;
  }
}
