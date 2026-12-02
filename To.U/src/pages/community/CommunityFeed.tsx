import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { useToast } from '../../components/Feedback';
import { FloatingAction } from '../../components/FloatingAction';
import { MobileLayout } from '../../components/MobileLayout';
import { PageHeader } from '../../components/PageHeader';
import { asset } from '../../styles';
import { commentTotal, communityAsset, postPath, type Category, type Post } from './data';

const Header = styled.header`
  min-height: 34px;
  display: flex;
  align-items: center;
  justify-content: space-between;

  h1 { font-size: 28px; letter-spacing: -.03em; }
  button { position: relative; width: 32px; height: 34px; display: grid; place-items: center end; }
  button > img + img { position: absolute; top: 6px; right: 0; }
`;

const Filters = styled.div<{ $board: boolean }>`
  display: flex;
  gap: 8px;
  margin: 26px 0 ${({ $board }) => $board ? 0 : '20px'};

  button {
    padding: 0 8px;
    line-height: 23px;
    letter-spacing: -.03em;
    border-radius: 99px;
    background: #fff2fa;
    color: #757575;
    font-size: 12px;
    font-weight: 500;
  }
  button[aria-pressed=true] { background: var(--pink); color: var(--ink); font-weight: 600; }
`;

const Section = styled.section`
  & + & { margin-top: 35px; }
`;

const SectionTitle = styled.h2`
  font-size: 20px;
  line-height: 28px;
  letter-spacing: -.03em;
  margin-bottom: 12px;

  a { display: flex; align-items: center; justify-content: space-between; }
`;

const Card = styled(Link)<{ $hot: boolean }>`
  display: block;
  min-width: 0;
  border-radius: 16px;
  padding: 14px 18px;
  min-height: 136px;
  background: ${({ $hot }) => $hot ? '#fff2fa' : '#f3f3f3'};

  small { display: block; color: var(--muted); font-size: 12px; margin-bottom: 8px; }
  h3 { font-size: 16px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  p { margin-top: 8px; overflow-wrap: anywhere; font-size: 14px; line-height: 17px; letter-spacing: -.03em; white-space: pre-line; }
`;

const Stats = styled.div`
  [data-liked=true] { color: #b13259; }
  [data-liked=true] img { width: 11px; height: 10px; }
  display: flex;
  gap: 12px;
  margin-top: 10px;
  font-size: 12px;

  span { display: inline-flex; align-items: center; gap: 3px; }
`;

const Option = styled.span`
  display: flex;
  align-items: center;
  min-height: 40px;
  margin-top: 8px;
  padding-inline: 10px;
  border-radius: 8px;
  background: white;
  font-size: 12px;
`;

const List = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 24px;
`;

const BoardList = styled.div`
  > a {
    padding: 24px 0;
    min-height: 154px;
    border-radius: 0;
    background: transparent;
  }

  > a:first-child { min-height: 141px; padding-bottom: 12px; }
  > a + a { border-top: 1px solid var(--line); }
  > a small { margin-bottom: 6px; letter-spacing: -.03em; }
  > a h3 { line-height: 1.4; letter-spacing: -.03em; }
  > a p {
    margin-top: 2px;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow: hidden;
  }
  ${Option} { background: #f3f3f3; }
`;

const Hero = styled.div<{ $swipeable: boolean }>`
  overflow: hidden;
  border-radius: 16px;
  touch-action: ${({ $swipeable }) => $swipeable ? 'pan-y' : 'auto'};
  &[data-swipeable] {
    user-select: none;
    a { cursor: grab; }
    &[data-dragging] a { cursor: grabbing; }
  }
`;

const heroGap = 12;
const settleDuration = 180;

const HeroTrack = styled.div<{ $offset: number; $swipeable: boolean; $settling: boolean }>`
  display: flex;
  gap: ${heroGap}px;
  transform: ${({ $offset, $swipeable }) => $swipeable
    ? `translateX(calc(-100% - ${heroGap}px + ${$offset}px))`
    : 'none'};

  > div { flex: 0 0 100%; min-width: 0; }
  a:focus-visible { outline-offset: -3px; }

  @media (prefers-reduced-motion: no-preference) {
    transition: ${({ $settling }) => $settling ? `transform ${settleDuration}ms ease-out` : 'none'};
  }
`;

const Dots = styled.div`
  display: flex;
  justify-content: center;
  margin-top: 9px;

  button { width: 12px; height: 19px; display: grid; place-items: center; }
  button::after { content: ''; width: 6px; height: 6px; border-radius: 50%; background: #b8b8b8; }
  button[aria-pressed=true]::after { background: #555; }
`;

const Status = styled.p`
  margin: 8px 0;
  font-size: 14px;
  color: #666;
`;

function PostCard({ post, hot = false }: { post: Post; hot?: boolean }) {
  const lines = post.body.split('\n');
  const excerpt = lines.slice(0, 2).filter(Boolean).join('\n') + (lines.length > 2 ? '\n...' : '');

  return (
    <Card to={postPath(post.id)} $hot={hot}>
      <small>{post.category} · {post.age}</small>
      <h3>{post.title}</h3>
      <p>{excerpt}</p>
      {!hot && post.poll?.choices.slice(0, 2).map((option, index) => <Option key={index}>{option}</Option>)}
      <Stats>
        <span data-liked={post.liked} aria-label={`좋아요 ${post.likes}${post.liked ? ', 내가 좋아요 누름' : ''}`}>
          <img src={communityAsset(post.liked ? 'detail-heart' : 'heart')} alt="" />{post.likes}
        </span>
        <span aria-label={`댓글 ${commentTotal(post)}`}><img src={communityAsset('comment')} alt="" />{commentTotal(post)}</span>
      </Stats>
    </Card>
  );
}

function HotHero({ posts, slide, onSlide }: {
  posts: Post[];
  slide: number;
  onSlide: (index: number) => void;
}) {
  const gesture = useRef<{ id: number; x: number; y: number; dragging: boolean } | null>(null);
  const suppressClick = useRef(false);
  const [offset, setOffset] = useState(0);
  const [settling, setSettling] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const swipeable = posts.length > 1;
  const slideIndex = (step: number) => (slide + step + posts.length) % posts.length;

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function resetTrack() {
    window.clearTimeout(timer.current);
    setOffset(0);
    setSettling(false);
  }

  function start(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || settling) return;
    suppressClick.current = false;
    if (swipeable) gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, dragging: false };
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const active = gesture.current;
    if (!active || active.id !== event.pointerId) return;
    const dx = event.clientX - active.x;
    if (!active.dragging) {
      const dy = Math.abs(event.clientY - active.y);
      if (dy >= 8 && dy > Math.abs(dx)) {
        gesture.current = null;
        return;
      }
      if (Math.abs(dx) < 8) return;
      active.dragging = true;
      suppressClick.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    const width = event.currentTarget.clientWidth + heroGap;
    setOffset(Math.max(-width, Math.min(width, dx)));
  }

  function finish(event: PointerEvent<HTMLDivElement>) {
    const active = gesture.current;
    if (!active || active.id !== event.pointerId) return;
    gesture.current = null;
    if (!active.dragging) return;
    const dx = event.clientX - active.x;
    const step = event.type === 'pointerup' && Math.abs(dx) >= 40 ? (dx < 0 ? 1 : -1) : 0;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      resetTrack();
      if (step) onSlide(slideIndex(step));
      return;
    }
    setSettling(true);
    setOffset(-step * (event.currentTarget.clientWidth + heroGap));
    timer.current = window.setTimeout(() => {
      resetTrack();
      if (step) onSlide(slideIndex(step));
    }, settleDuration);
  }

  if (!posts.length) return <Status>인기 게시글이 없어요.</Status>;

  return <>
    <Hero $swipeable={swipeable} data-swipeable={swipeable || undefined} data-dragging={gesture.current?.dragging || undefined}
      onPointerDown={start} onPointerMove={move} onPointerUp={finish} onPointerCancel={finish}
      onLostPointerCapture={(event) => {
        if (event.target === event.currentTarget) finish(event);
      }}
      onPointerLeave={(event) => {
        if (!gesture.current?.dragging) finish(event);
      }}
      onDragStart={(event) => event.preventDefault()}
      onClickCapture={(event) => {
        if (event.detail > 0 && (suppressClick.current || settling)) event.preventDefault();
        suppressClick.current = false;
      }}>
      <HeroTrack $offset={offset} $swipeable={swipeable} $settling={settling}>
        {swipeable && <div inert aria-hidden="true"><PostCard post={posts[slideIndex(-1)]} hot /></div>}
        <div><PostCard post={posts[slide]} hot /></div>
        {swipeable && <div inert aria-hidden="true"><PostCard post={posts[slideIndex(1)]} hot /></div>}
      </HeroTrack>
    </Hero>
    <Dots aria-label="인기 게시글">
      {posts.map((post, index) => <button key={post.id} type="button" aria-label={`인기 게시글 ${index + 1}`}
        aria-pressed={index === slide} onClick={() => {
          resetTrack();
          onSlide(index);
        }} />)}
    </Dots>
  </>;
}

export function CommunityFeed({ posts, board, onNew }: { posts: Post[]; board?: 'hot' | 'latest'; onNew: (category: Category) => void }) {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<Category | '전체'>('전체');
  const [slide, setSlide] = useState(0);
  const notify = useToast();
  const filtered = posts.filter((post) => filter === '전체' || post.category === filter);
  const hot = filtered.filter((post) => post.hot);
  const latest = filtered.filter((post) => post.id !== 'school');

  const title = board === 'hot' ? 'HOT 게시판' : '최신 게시판';

  return (
    <MobileLayout showNav>
      {board ? <PageHeader title={title} onBack={() => navigate('/community')} /> : (
        <Header>
          <h1>커뮤니티</h1>
          <button type="button" aria-label="알림" onClick={() => notify('새 알림이 없어요.')}>
            <img src={communityAsset('bell')} alt="" />
          </button>
        </Header>
      )}
      <Filters $board={Boolean(board)} aria-label="게시글 분류">
        {(['전체', '친구', '연인'] as const).map((category) => (
          <button type="button" key={category} aria-pressed={filter === category}
            onClick={() => { setFilter(category); setSlide(0); }}>{category}</button>
        ))}
      </Filters>
      {board ? (
        <BoardList>{(board === 'hot' ? hot : latest).map((post) => <PostCard key={post.id} post={post} hot={board === 'hot'} />)}</BoardList>
      ) : (
        <>
          <Section>
            <SectionTitle><Link to="/community/hot">HOT 게시판<img src={asset('next.svg')} alt="" /></Link></SectionTitle>
            <HotHero key={filter} posts={hot} slide={hot.length ? slide % hot.length : 0} onSlide={setSlide} />
          </Section>
          <Section>
            <SectionTitle><Link to="/community/latest">최신 게시판<img src={asset('next.svg')} alt="" /></Link></SectionTitle>
            <List>{latest.map((post) => <PostCard key={post.id} post={post} />)}</List>
          </Section>
        </>
      )}
      <FloatingAction to="/community/new" onClick={() => onNew(filter === '연인' ? '연인' : '친구')}>
        <img src={communityAsset('compose')} alt="" />글쓰기
      </FloatingAction>
    </MobileLayout>
  );
}
