import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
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

const Filters = styled.div`
  display: flex;
  gap: 8px;
  margin: 26px 0 20px;

  button {
    padding: 4px 8px;
    border-radius: 99px;
    background: #fff2fa;
    color: #757575;
    font-size: 12px;
    font-weight: 500;
  }
  button[aria-pressed=true] { background: var(--pink); color: var(--ink); }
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

const Dots = styled.div`
  display: flex;
  justify-content: center;
  margin-top: 9px;

  button { width: 12px; height: 19px; display: grid; place-items: center; }
  button::after { content: ''; width: 6px; height: 6px; border-radius: 50%; background: #b8b8b8; }
  button[aria-pressed=true]::after { background: #555; }
`;

const Compose = styled(Link)`
  position: fixed;
  z-index: 2;
  bottom: calc(var(--nav-offset) + 73px);
  left: 50%;
  translate: -50%;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 13px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: white;
  box-shadow: 0 1px 7px rgb(0 0 0 / 12%);
  font-size: 16px;
  font-weight: 600;
  line-height: 22px;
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
        <span aria-label={`좋아요 ${post.likes}`}><img src={communityAsset('heart')} alt="" />{post.likes}</span>
        <span aria-label={`댓글 ${commentTotal(post)}`}><img src={communityAsset('comment')} alt="" />{commentTotal(post)}</span>
      </Stats>
    </Card>
  );
}

export function CommunityFeed({ posts, board, onNew }: { posts: Post[]; board?: 'hot' | 'latest'; onNew: (category: Category) => void }) {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<Category | '전체'>('전체');
  const [slide, setSlide] = useState(0);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [read, setRead] = useState(false);
  const filtered = posts.filter((post) => filter === '전체' || post.category === filter);
  const hot = filtered.filter((post) => post.hot);
  const latest = filtered.filter((post) => post.id !== 'school');
  const hotPost = hot[slide % hot.length];
  const title = board === 'hot' ? 'HOT 게시판' : '최신 게시판';

  return (
    <MobileLayout showNav>
      {board ? <PageHeader title={title} onBack={() => navigate('/community')} /> : (
        <Header>
          <h1>커뮤니티</h1>
          <button type="button" aria-label="알림" aria-expanded={notificationsOpen} onClick={() => {
            setNotificationsOpen((open) => !open);
            setRead(true);
          }}>
            <img src={communityAsset('bell')} alt="" />
            {!read && <img src={communityAsset('badge')} alt="" />}
          </button>
        </Header>
      )}
      {notificationsOpen && <Status role="status">새 알림이 없어요.</Status>}
      <Filters aria-label="게시글 분류">
        {(['전체', '친구', '연인'] as const).map((category) => (
          <button type="button" key={category} aria-pressed={filter === category}
            onClick={() => { setFilter(category); setSlide(0); }}>{category}</button>
        ))}
      </Filters>
      {board ? (
        <List>{(board === 'hot' ? hot : latest).map((post) => <PostCard key={post.id} post={post} hot={board === 'hot'} />)}</List>
      ) : (
        <>
          <Section>
            <SectionTitle><Link to="/community/hot">HOT 게시판<img src={asset('next.svg')} alt="" /></Link></SectionTitle>
            {hotPost ? (
              <>
                <PostCard post={hotPost} hot />
                <Dots aria-label="인기 게시글">
                  {hot.map((post, index) => <button key={post.id} type="button" aria-label={`인기 게시글 ${index + 1}`}
                    aria-pressed={index === slide} onClick={() => setSlide(index)} />)}
                </Dots>
              </>
            ) : <Status>인기 게시글이 없어요.</Status>}
          </Section>
          <Section>
            <SectionTitle><Link to="/community/latest">최신 게시판<img src={asset('next.svg')} alt="" /></Link></SectionTitle>
            <List>{latest.map((post) => <PostCard key={post.id} post={post} />)}</List>
          </Section>
        </>
      )}
      <Compose to="/community/new" onClick={() => onNew(filter === '연인' ? '연인' : '친구')}>
        <img src={communityAsset('compose')} alt="" />글쓰기
      </Compose>
    </MobileLayout>
  );
}
