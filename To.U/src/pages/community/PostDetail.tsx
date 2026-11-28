import { useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { MobileLayout } from '../../components/MobileLayout';
import { PageHeader } from '../../components/PageHeader';
import { FieldLine } from '../../styles';
import { commentTotal, communityAsset, type Poll, type Post } from './data';

const Author = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 26px;

  img { width: 50px; height: 50px; border-radius: 50%; object-fit: cover; }
  strong { display: block; font-weight: 500; }
  small { display: block; margin-top: 6px; color: var(--muted); font-size: 12px; }
`;

const Story = styled.article`
  margin-top: 16px;
  letter-spacing: -.03em;

  h2 { font-size: 20px; line-height: 28px; font-weight: 600; overflow-wrap: anywhere; }
  p { margin-top: 16px; font-size: 14px; line-height: 17px; white-space: pre-wrap; overflow-wrap: anywhere; }
  img { display: block; width: 100%; border-radius: var(--radius); margin-top: 16px; }
`;

const PollBox = styled.section`
  display: grid;
  gap: 8px;
  border-radius: var(--radius);
  padding: 17px 20px 11px;
  margin-top: 20px;
  background: #f0f0f0;
`;

const Option = styled.button`
  min-height: 40px;
  min-width: 0;
  overflow-wrap: anywhere;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 11px;
  border-radius: 8px;
  border: 1px solid transparent;
  background: white;
  text-align: left;
  font-size: 14px;
  &[aria-pressed=true] { border-color: #ffb1c6; }
`;

const VoteButton = styled.button`
  min-height: 40px;
  border-radius: 8px;
  background: #ffb1c6;
  font-size: 14px;
  font-weight: 600;
  &:disabled { background: #fff2fa; color: var(--muted); }
`;

const Result = styled.div<{ $percent: number; $picked: boolean }>`
  min-height: 40px;
  min-width: 0;
  overflow-wrap: anywhere;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 12px;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  border-radius: 8px;
  background: white;
  font-size: 14px;

  &::before {
    content: '';
    position: absolute;
    inset: 0 auto 0 0;
    width: ${({ $percent }) => $percent}%;
    border-radius: 8px;
    background: ${({ $picked }) => $picked ? '#ffb1c6' : '#d4d4d4'};
    z-index: -1;
  }
  small { color: ${({ $picked }) => $picked ? 'var(--ink)' : 'var(--muted)'}; }
`;

const Participants = styled.p`
  display: flex;
  align-items: center;
  gap: 4px;
  color: var(--muted);
  font-size: 12px;
`;

const Toolbar = styled.div`
  display: flex;
  justify-content: space-around;
  gap: 5px;
  padding: 13px 0;
  border-bottom: 1px solid var(--line);

  button { display: flex; align-items: center; gap: 5px; min-height: 21px; color: #888; font-size: 14px; }
  button[aria-pressed=true] { color: #b13259; font-weight: 600; }
`;

const Comments = styled.ul`
  display: grid;
  gap: 16px;
  margin-top: 24px;

  li { display: grid; grid-template-columns: 31px minmax(0, 1fr); gap: 8px; }
  img { width: 31px; height: 31px; border-radius: 50%; object-fit: cover; }
  strong, p { font-size: 14px; font-weight: 500; }
  small { margin-left: 6px; color: var(--muted); font-size: 12px; }
  p { margin-top: 8px; white-space: pre-wrap; overflow-wrap: anywhere; }
`;

const CommentForm = styled.form`
  display: flex;
  margin-top: 15px;
  gap: 8px;

  button { flex: 0 0 auto; padding: 0 12px; border-radius: 8px; background: var(--pink); }
`;

const More = styled.div`
  position: relative;
  display: grid;
  justify-items: end;

  > button { display: grid; width: 32px; height: 34px; place-items: center end; }
  > div {
    position: absolute;
    z-index: 1;
    right: 0;
    top: 36px;
    width: max-content;
    background: white;
    box-shadow: 0 2px 10px #0002;
    border-radius: 8px;
    padding: 10px 14px;
    font-size: 14px;
  }
`;

const Status = styled.p`
  margin-top: 10px;
  font-size: 14px;
  color: #666;
`;

function PollWidget({ poll, onVote }: { poll: Poll; onVote: (choices: number[]) => void }) {
  const [selected, setSelected] = useState<number[]>([]);
  const total = poll.counts.reduce((sum, count) => sum + count, 0);
  const results = poll.voted.length > 0;

  function select(index: number) {
    setSelected((current) => current.includes(index) ? current.filter((choice) => choice !== index)
      : poll.multiple ? [...current, index] : [index]);
  }

  return (
    <PollBox aria-label={results ? '투표 결과' : '투표'}>
      {poll.choices.map((choice, index) => {
        const picked = results ? poll.voted.includes(index) : selected.includes(index);
        const percent = total ? Math.round(poll.counts[index] * 100 / total) : 0;
        return results ? (
          <Result key={index} $percent={percent} $picked={picked}><span>{choice}</span><small>{percent}%</small></Result>
        ) : (
          <Option key={index} type="button" aria-pressed={picked} onClick={() => select(index)}>
            {choice}{picked && <img src={communityAsset('check')} alt="" />}
          </Option>
        );
      })}
      {!results && <VoteButton type="button" disabled={!selected.length} onClick={() => onVote(selected)}>투표하기</VoteButton>}
      <Participants><img src={communityAsset('voters')} alt="" /><span aria-label={`참여자 ${poll.participants}명`}>{poll.participants}</span></Participants>
    </PollBox>
  );
}

export function PostDetail({ post, onVote, onLike, onComment }: {
  post: Post;
  onVote: (choices: number[]) => void;
  onLike: () => void;
  onComment: (text: string) => void;
}) {
  const navigate = useNavigate();
  const input = useRef<HTMLInputElement>(null);
  const [more, setMore] = useState(false);
  const [commenting, setCommenting] = useState(false);
  const [comment, setComment] = useState('');
  const [status, setStatus] = useState('');

  function submitComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!comment.trim()) return;
    onComment(comment.trim());
    setComment('');
    setCommenting(false);
  }

  async function share(copyOnly = false) {
    try {
      if (!copyOnly && navigator.share) {
        await navigator.share({ title: post.title, url: location.href });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(location.href);
        setStatus('게시글 링크를 복사했어요.');
      } else {
        setStatus('주소창에서 게시글 링크를 복사해 주세요.');
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) setStatus('게시글 링크를 공유하지 못했어요.');
    }
    setMore(false);
  }

  return (
    <MobileLayout showNav>
      <PageHeader title="커뮤니티" onBack={() => navigate('/community')} action={
        <More>
          <button type="button" aria-label="게시글 옵션" aria-expanded={more} onClick={() => setMore((open) => !open)}>
            <img src={communityAsset('more')} alt="" />
          </button>
          {more && <div><button type="button" onClick={() => void share(true)}>링크 복사</button></div>}
        </More>
      } />
      <Author><img src={post.avatar} alt="" /><div><strong>{post.author}</strong><small>{post.date}</small></div></Author>
      <Story>
        <h2>{post.title}</h2>
        <p>{post.body}</p>
        {post.photos.map((photo, index) => <img key={index} src={photo} alt={`첨부 사진 ${index + 1}`} />)}
      </Story>
      {post.poll && <PollWidget poll={post.poll} onVote={onVote} />}
      <Toolbar>
        <button type="button" aria-pressed={post.liked} onClick={onLike}><img src={communityAsset('detail-heart')} alt="" />좋아요</button>
        <button type="button" aria-expanded={commenting} onClick={() => {
          setCommenting((open) => !open);
          if (!commenting) requestAnimationFrame(() => input.current?.focus());
        }}><img src={communityAsset('detail-comment')} alt="" />댓글 {commentTotal(post)}</button>
        <button type="button" onClick={() => void share()}><img src={communityAsset('share')} alt="" />공유</button>
      </Toolbar>
      {status && <Status role="status">{status}</Status>}
      {commenting && (
        <CommentForm onSubmit={submitComment}>
          <FieldLine ref={input} value={comment} aria-label="댓글 내용" placeholder="댓글을 입력해 주세요"
            onChange={(event) => setComment(event.target.value)} />
          <button type="submit" disabled={!comment.trim()}>등록</button>
        </CommentForm>
      )}
      <Comments aria-label="댓글 목록">
        {post.comments.map((item) => (
          <li key={item.id}><img src={item.avatar} alt="" /><div><strong>{item.author}</strong><small>{item.date}</small><p>{item.text}</p></div></li>
        ))}
      </Comments>
    </MobileLayout>
  );
}
