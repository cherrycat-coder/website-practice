/* ============ 1. 모바일 메뉴 토글 ============ */
const hamburger = document.getElementById('hamburger');
const gnb = document.getElementById('gnb');
hamburger.addEventListener('click', () => gnb.classList.toggle('open'));
gnb.addEventListener('click', e => {
  if (e.target.tagName === 'A') gnb.classList.remove('open');
});

/* ============ 2. 헤더 스크롤 효과 ============ */
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 20);
});

/* ============ 3. 통계 카운트업 ============ */
function animateCount(el) {
  const target = +el.dataset.count;
  const dur = 1400;
  const start = performance.now();
  function tick(now) {
    const p = Math.min((now - start) / dur, 1);
    const ease = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.floor(ease * target).toLocaleString();
    if (p < 1) requestAnimationFrame(tick);
    else el.textContent = target.toLocaleString();
  }
  requestAnimationFrame(tick);
}

const statObserver = new IntersectionObserver((entries, obs) => {
  entries.forEach(en => {
    if (en.isIntersecting) {
      animateCount(en.target);
      obs.unobserve(en.target);
    }
  });
}, { threshold: 0.6 });
document.querySelectorAll('[data-count]').forEach(el => statObserver.observe(el));

/* ============ 4. 상담문의 게시판 데이터 ============ */
const categories = ['연애상담 문의', '심리상담 문의', '재회상담 문의', '예약/결제 문의'];
const titles = [
  '연애 상담 예약 관련 문의드립니다',
  '재회 코칭 진행 방식이 궁금해요',
  '비대면 상담도 가능한가요?',
  '심리상담 회기 비용 문의',
  '주말 예약 가능한 시간대 있나요',
  '커플 상담은 두 명 모두 참여해야 하나요',
  '상담 후기 작성하면 혜택이 있나요',
  '강박 상담 전문 선생님이 계신가요',
  '첫 상담 전에 준비할 것이 있을까요',
];

// 9 x 12 = 108개의 더미 게시물 생성
const posts = [];
for (let i = 0; i < 108; i++) {
  posts.push({
    no: 3255 - i,
    cat: categories[i % categories.length],
    title: titles[i % titles.length],
    cmt: Math.floor(Math.random() * 4),
    locked: Math.random() < 0.2,
  });
}

const PER_PAGE = 9;
const boardBody = document.getElementById('board-body');
const pagination = document.getElementById('pagination');
let currentPage = 1;

function renderBoard(page) {
  currentPage = page;
  const slice = posts.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  boardBody.innerHTML = slice.map(p => `
    <tr>
      <td class="board__no">${p.no}</td>
      <td class="board__cat"><span class="board__cat-tag">${p.cat}</span></td>
      <td class="board__subject">
        <a href="#">${p.locked ? '🔒 ' : ''}${p.title}</a>
        ${p.cmt ? `<span class="board__cmt">(${p.cmt})</span>` : ''}
      </td>
    </tr>
  `).join('');
}

function renderPagination() {
  const totalPages = Math.ceil(posts.length / PER_PAGE);
  const maxBtns = 10;
  let html = '';
  for (let i = 1; i <= Math.min(totalPages, maxBtns); i++) {
    html += `<button class="${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
  }
  pagination.innerHTML = html;
  pagination.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      renderBoard(+btn.dataset.page);
      renderPagination();
      document.getElementById('board').scrollIntoView({ behavior: 'smooth' });
    });
  });
}

renderBoard(1);
renderPagination();

/* ============ 5. 플로팅 버튼 → 맨 위로 ============ */
document.getElementById('toTop').addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ============ 6. 섹션 fade-in ============ */
const fadeObserver = new IntersectionObserver((entries) => {
  entries.forEach(en => {
    if (en.isIntersecting) {
      en.target.style.opacity = 1;
      en.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.section, .brand, .stats').forEach(sec => {
  sec.style.opacity = 0;
  sec.style.transform = 'translateY(24px)';
  sec.style.transition = 'opacity .6s ease, transform .6s ease';
  fadeObserver.observe(sec);
});
