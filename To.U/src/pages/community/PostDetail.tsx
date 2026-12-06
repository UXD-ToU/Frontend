import { shareLink } from '../../shareLink';
import { useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { ConfirmDialog, useToast } from '../../components/Feedback';
import { MobileLayout } from '../../components/MobileLayout';
import { PageHeader } from '../../components/PageHeader';
import { commentTotal, communityAsset, communityAvatar, type CommentEntry, type Poll, type Post } from './data';

const Author = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 26px;

  img { width: 50px; height: 50px; border-radius: 50%; border: 1px solid var(--avatar-pink); object-fit: cover; background: var(--gray); }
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
  margin-top: 20px;
  padding: 10px 0;
  border-top: 1px solid var(--line);

  button { display: flex; align-items: center; gap: 5px; min-height: 21px; color: var(--muted); font-size: 14px; }
  button[aria-pressed=true] { color: #d85b82; font-weight: 600; }
  button[aria-pressed] > img { width: 15px; height: 14px; }
  button[aria-pressed=false] > img { filter: grayscale(1) brightness(.72); }
`;

const Comments = styled.ul`
  display: grid;
  gap: 16px;
  margin: 15px 0 20px;

  li > article { display: grid; grid-template-columns: 31px minmax(0, 1fr); gap: 8px; }
  ul { display: grid; gap: 12px; margin: 12px 0 0 39px; }
  img { width: 31px; height: 31px; border-radius: 50%; border: 1px solid var(--avatar-pink); object-fit: cover; background: var(--gray); }
  strong, p { font-size: 14px; font-weight: 500; }
  footer { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 5px; color: #757575; font-size: 12px; }
  time { color: var(--muted); }
  button { text-align: left; }
  button[aria-pressed=true] { color: #b13259; }
  p { margin-top: 8px; white-space: pre-wrap; overflow-wrap: anywhere; }
`;

const CommentForm = styled.form`
  position: fixed;
  z-index: 2;
  inset-inline: 0;
  bottom: calc(var(--keyboard-inset, 0px) + max(30px, env(safe-area-inset-bottom)));
  width: calc(min(100%, var(--mobile-width)) - 2 * var(--page-inset));
  min-height: 40px;
  margin-inline: auto;
  border-radius: 8px;
  background: #f0f0f0;

  [data-keyboard-open] & { bottom: calc(var(--keyboard-inset) + 8px); }

  > div { display: flex; min-height: 40px; }

  input {
    flex: 1;
    min-width: 0;
    padding: 0 0 0 16px;
    border: 0;
    background: transparent;
    font-size: 16px;
  }
  input::placeholder { color: var(--muted); font-size: 14px; }
  button { display: grid; flex: 0 0 40px; place-items: center; }
`;

const ReplyTarget = styled.div`
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-left: 16px;
  border-bottom: 1px solid var(--line);
  font-size: 13px;
  color: #b13259;

  span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  button { font-size: 12px; color: var(--ink); }
`;

const ComposerSpace = styled.div<{ $replying: boolean }>`
  min-height: ${({ $replying }) => $replying ? '96px' : '56px'};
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
    display: grid;
    gap: 4px;
    width: max-content;
    background: white;
    box-shadow: 0 2px 10px #0002;
    border-radius: 8px;
    padding: 6px;
    button { padding: 8px 10px; text-align: left; }
    font-size: 14px;
  }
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

function CommentView({ item, replying, onReply }: {
  item: CommentEntry;
  replying?: boolean;
  onReply?: () => void;
}) {
  return <article>
    <img src={communityAvatar(item.avatar)} alt="" />
    <div>
      <strong>{item.author}</strong>
      <p>{item.text}</p>
      <footer>
        <time>{item.date}</time>
        {onReply && <button type="button" aria-pressed={replying} onClick={onReply}>답글 쓰기</button>}
      </footer>
    </div>
  </article>;
}

export function PostDetail({ post, onVote, onLike, onComment, onEdit, onDelete }: {
  post: Post;
  onVote: (choices: number[]) => void;
  onLike: () => void;
  onComment: (text: string, parentId?: string) => Promise<boolean>;
  onEdit?: () => void;
  onDelete?: () => void;
}) {
  const navigate = useNavigate();
  const input = useRef<HTMLInputElement>(null);
  const [more, setMore] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [comment, setComment] = useState('');
  const [replyText, setReplyText] = useState('');
  const [replyId, setReplyId] = useState<string>();
  const replyTo = post.comments.find(({ id }) => id === replyId);
  const message = replyTo ? replyText : comment;

  function writeReply(id?: string) {
    if (id !== replyId) setReplyText('');
    setReplyId(id);
    input.current?.focus({ preventScroll: true });
  }
  const notify = useToast();

  async function submitComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!message.trim()) return;
    if (!await onComment(message.trim(), replyTo?.id)) return;
    if (replyTo) {
      setReplyId(undefined);
      setReplyText('');
    } else {
      setComment('');
    }
    input.current?.blur();
  }

  async function share() {
    try {
      const result = await shareLink(location.href, post.title);
      if (result === 'copied') notify('게시글 링크를 복사했어요.');
      if (result === 'unavailable') notify('주소창에서 게시글 링크를 복사해 주세요.');
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) notify('게시글 링크를 공유하지 못했어요.', 'alert');
    }
    setMore(false);
  }

  return (
    <MobileLayout>
      <PageHeader title="커뮤니티" onBack={() => navigate('/community')} action={onEdit && onDelete && (
        <More>
          <button type="button" aria-label="게시글 옵션" aria-expanded={more} onClick={() => setMore((open) => !open)}>
            <img src={communityAsset('more')} alt="" />
          </button>
          {more && <div>
            <button type="button" onClick={onEdit}>게시글 수정</button>
            <button type="button" onClick={() => { setMore(false); setConfirming(true); }}>게시글 삭제</button>
          </div>}
        </More>
      )} />
      {confirming && onDelete && <ConfirmDialog light title="이 게시글을 삭제할까요?" confirmLabel="삭제하기"
        onCancel={() => setConfirming(false)} onConfirm={onDelete} />}
      <Author><img src={communityAvatar(post.avatar)} alt="" /><div><strong>{post.author}</strong><small>{post.date}</small></div></Author>
      <Story>
        <h2>{post.title}</h2>
        <p>{post.body}</p>
        {post.photos.map((photo, index) => <img key={index} src={photo} alt={`첨부 사진 ${index + 1}`} />)}
      </Story>
      {post.poll && <PollWidget poll={post.poll} onVote={onVote} />}
      <Toolbar>
        <button type="button" aria-pressed={post.liked} onClick={onLike}><img src={communityAsset('detail-heart')} alt="" />좋아요</button>
        <button type="button" onClick={() => writeReply()}><img src={communityAsset('detail-comment')} alt="" />댓글 {commentTotal(post)}</button>
        <button type="button" onClick={() => void share()}><img src={communityAsset('share')} alt="" />공유</button>
      </Toolbar>
      <Comments aria-label="댓글 목록">
        {post.comments.map((item) => (
          <li key={item.id}>
            <CommentView item={item} replying={replyTo?.id === item.id} onReply={() => writeReply(item.id)} />
            {!!item.replies?.length && <ul aria-label={`${item.author} 님 댓글의 답글`}>
              {item.replies.map((reply) => <li key={reply.id}><CommentView item={reply} /></li>)}
            </ul>}
          </li>
        ))}
      </Comments>
      <ComposerSpace $replying={!!replyTo} aria-hidden="true" />
      <CommentForm onSubmit={submitComment}>
        {replyTo && <ReplyTarget>
          <span aria-live="polite">{replyTo.author} 님에게 답글 쓰는 중</span>
          <button type="button" aria-label="답글 쓰기 취소" onClick={() => writeReply()}>취소</button>
        </ReplyTarget>}
        <div>
          <input ref={input} value={message} aria-label={replyTo ? '답글 내용' : '댓글 내용'}
            placeholder={replyTo ? '답글을 입력해주세요' : '댓글을 입력해주세요'} enterKeyHint="send"
            onChange={(event) => (replyTo ? setReplyText : setComment)(event.target.value)} />
          <button type="submit" aria-label={replyTo ? '답글 등록' : '댓글 등록'} disabled={!message.trim()}>
            <img src={communityAsset('send')} alt="" />
          </button>
        </div>
      </CommentForm>
    </MobileLayout>
  );
}
