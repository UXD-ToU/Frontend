<<<<<<< HEAD

const routes = {
  home: "home.html",
=======
import {
  initFriends,
  initFriendDetail,
  initFriendAdd,
  initFriendSelect
} from "./features/friends.js";
import { initHome } from "./features/home.js";
import {
  initWishlist,
  initWishlistDetail,
  initWishlistGrid,
  initWishDetail,
  initWishLink,
  initWishAdd
} from "./features/wishes.js";

const routes = {
  home: "home.html",
  privacy: "privacy.html",
>>>>>>> fd4cbaf75bd830647472f84bc1b7825a827710e4
  wishlist: "wishlist.html",
  friends: "friends.html",

  "friend-add": "friend-add.html",
  "friend-detail": "friend-detail.html",
  "friend-select": "friend-select.html",

  "wish-add": "wish-add.html",
  "wish-link": "wish-link.html",
  "wish-detail": "wish-detail.html",
<<<<<<< HEAD
  "wishlist-detail": "wishlist-detail.html"
};

// 아직 구현되지 않은 화면
=======
  "wishlist-detail": "wishlist-detail.html",
  "wishlist-grid": "wishlist-grid.html"
};

>>>>>>> fd4cbaf75bd830647472f84bc1b7825a827710e4
const placeholders = {
  community: "커뮤니티 화면 준비 중"
};

<<<<<<< HEAD
=======
// 하위 화면에서 하단 내비게이션에 켜 둘 탭
const navTabs = {
  "wishlist-detail": "wishlist",
  "wishlist-grid": "wishlist",
  "wish-detail": "wishlist"
};

// 화면을 불러온 뒤 실행할 초기화 함수
const pageInits = {
  home: () => initHome(),
  friends: () => initFriends(),
  "friend-detail": () => initFriendDetail(navigate),
  "friend-add": () => initFriendAdd(navigate),
  "friend-select": () => initFriendSelect(navigate),
  wishlist: () => initWishlist(),
  "wishlist-detail": () => initWishlistDetail(),
  "wishlist-grid": () => initWishlistGrid(),
  "wish-detail": () => initWishDetail(navigate),
  "wish-link": () => initWishLink(navigate),
  "wish-add": () => initWishAdd(navigate)
};

>>>>>>> fd4cbaf75bd830647472f84bc1b7825a827710e4
let navigationId = 0;

export async function navigate(page) {
  const content = document.querySelector("#app-content");
<<<<<<< HEAD

=======
>>>>>>> fd4cbaf75bd830647472f84bc1b7825a827710e4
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

<<<<<<< HEAD
      // 빠르게 탭을 전환했을 때 이전 요청 결과 무시
=======
>>>>>>> fd4cbaf75bd830647472f84bc1b7825a827710e4
      if (currentNavigation !== navigationId) return;

      content.innerHTML = html;
    }

<<<<<<< HEAD
    // Navigation ON / OFF
    document.querySelectorAll(".nav-item").forEach(button => {
      const active = button.dataset.page === page;
=======
    // 화면별 헤더/내비게이션 표시용
    document.body.dataset.page = page;

    // 하단 내비게이션 ON/OFF
    const activeTab = navTabs[page] || page;

    document.querySelectorAll(".nav-item").forEach(button => {
      const active = button.dataset.page === activeTab;
>>>>>>> fd4cbaf75bd830647472f84bc1b7825a827710e4

      button.classList.toggle("active", active);

      if (active) {
        button.setAttribute("aria-current", "page");
      } else {
        button.removeAttribute("aria-current");
      }
    });

<<<<<<< HEAD
=======
    // 화면별 데이터 렌더링
    await pageInits[page]?.();

    if (currentNavigation !== navigationId) return;

    window.scrollTo(0, 0);

>>>>>>> fd4cbaf75bd830647472f84bc1b7825a827710e4
  } catch (error) {
    if (currentNavigation !== navigationId) return;

    console.error("화면 전환 오류:", error);

    content.innerHTML = `
      <section class="page-container">
        <p>화면을 불러오지 못했습니다.</p>
      </section>
    `;
  }
<<<<<<< HEAD
}
=======
}
>>>>>>> fd4cbaf75bd830647472f84bc1b7825a827710e4
