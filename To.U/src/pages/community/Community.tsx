import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { useToast } from '../../components/Feedback';
import { CommunityLoading } from '../../components/CommunityLoading';
import { MobileLayout } from '../../components/MobileLayout';
import { CommunityComposer, PollEditor } from './CommunityComposer';
import { CommunityFeed } from './CommunityFeed';
import { newDraft, postPath, type Category, type Post, type PostDraft } from './data';
import { PostDetail } from './PostDetail';
import { addComment, createPost, deletePost, editPost, getPosts, likePost, votePost } from './api';

type Run = (message: string, action: () => Promise<unknown>, after?: () => void) => Promise<boolean>;

function DetailRoute({ posts, run }: { posts: Post[]; run: Run }) {
  const { postId } = useParams();
  const navigate = useNavigate();
  const post = posts.find(p => p.id === postId);
  if (!post) return <Navigate to="/community" replace />;
  return <PostDetail key={post.id} post={post}
    onEdit={post.own ? () => navigate(postPath(post.id) + '/edit') : undefined}
    onDelete={post.own ? () => { void run('게시글을 삭제하는 중이에요.', () => deletePost(post.id), () => navigate('/community', { replace: true })); } : undefined}
    onLike={() => { void run('좋아요를 반영하는 중이에요.', () => likePost(post.id, !post.liked)); }}
    onComment={(text, parentId) => run(parentId ? '답글을 등록하는 중이에요.' : '댓글을 등록하는 중이에요.', () => addComment(post.id, text, parentId))}
    onVote={(choices) => { void run('투표를 반영하는 중이에요.', () => votePost(post.id, choices)); }} />;
}

function EditPost({ post, run, busy }: { post: Post; run: Run; busy: boolean }) {
  const navigate = useNavigate();
  const [draft, setDraft] = useState<PostDraft>(() => ({
    category: post.category, title: post.title, body: post.body, photos: post.photos,
    poll: post.poll && { choices: post.poll.choices, multiple: post.poll.multiple },
  }));
  const path = postPath(post.id);
  const editPath = path + '/edit';
  const goBack = () => navigate(path, { replace: true });
  return <Routes>
    <Route index element={<CommunityComposer editing draft={draft} setDraft={setDraft} submitting={busy}
      pollPath={editPath + '/poll'} onClose={goBack} onPublish={() => { void run('게시글을 수정하는 중이에요.', () => editPost(post.id, draft), goBack); }} />} />
    <Route path="poll" element={<PollEditor initial={draft.poll} onClose={() => navigate(editPath, { replace: true })}
      onSave={(poll) => { setDraft(current => ({ ...current, poll })); navigate(editPath, { replace: true }); }} />} />
    <Route path="*" element={<Navigate to={editPath} replace />} />
  </Routes>;
}
function EditPostRoute({ posts, run, busy }: { posts: Post[]; run: Run; busy: boolean }) {
  const { postId } = useParams();
  const post = posts.find(p => p.id === postId);
  if (!post) return <Navigate to="/community" replace />;
  if (!post.own) return <Navigate to={postPath(post.id)} replace />;
  return <EditPost key={post.id} post={post} run={run} busy={busy} />;
}

export function Community() {
  const navigate = useNavigate();
  const notify = useToast();
  const [draft, setDraft] = useState(newDraft);
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState<string | null>(null);
  const busy = loadingMessage !== null;
  const locked = useRef(false);
  const version = useRef(0);
  const refresh = useCallback(async () => {
    const current = ++version.current;
    const rows = await getPosts();
    if (current === version.current) { setPosts(rows); setFailed(false); }
  }, []);
  const reload = useCallback(() => { void refresh().catch(() => setFailed(true)); }, [refresh]);
  useEffect(() => {
    reload();
    const tick = () => { if (!locked.current && document.visibilityState === 'visible') reload(); };
    const timer = window.setInterval(tick, 15000);
    window.addEventListener('focus', tick);
    return () => { ++version.current; window.clearInterval(timer); window.removeEventListener('focus', tick); };
  }, [reload]);

  const run: Run = async (message, action, after) => {
    if (locked.current) return false;
    locked.current = true;
    setLoadingMessage(message);
    ++version.current;
    try {
      await action();
      try { await refresh(); } catch { setFailed(true); notify('저장은 완료했지만 목록을 갱신하지 못했어요. 다시 불러와 주세요.', 'alert'); }
      after?.();
      return true;
    } catch (error) {
      notify(error instanceof Error ? error.message : '요청에 실패했어요.', 'alert');
      return false;
    } finally { locked.current = false; setLoadingMessage(null); }
  };

  function beginPost(category: Category) { setDraft(newDraft(category)); }
  function closeComposer() { setDraft(newDraft()); navigate('/community', { replace: true }); }
  function publish() {
    let id = '';
    void run('게시글을 등록하는 중이에요.', async () => { id = (await createPost(draft)).id; }, () => {
      setDraft(newDraft()); navigate(postPath(id), { replace: true });
    });
  }

  if (!posts) return <MobileLayout showNav>{failed ? <p role="status">게시글을 불러오지 못했어요.</p> : <CommunityLoading message="게시글을 불러오는 중이에요." />}
    {failed && <button type="button" onClick={reload}>다시 시도</button>}</MobileLayout>;
  return <>
    {failed && <p role="status">목록을 갱신하지 못했어요. <button type="button" onClick={reload}>다시 시도</button></p>}
    <div inert={busy} style={{ visibility: busy ? 'hidden' : undefined }}>
    <Routes>
      <Route index element={<CommunityFeed posts={posts} onNew={beginPost} />} />
      <Route path="hot" element={<CommunityFeed posts={posts} board="hot" onNew={beginPost} />} />
      <Route path="latest" element={<CommunityFeed posts={posts} board="latest" onNew={beginPost} />} />
      <Route path="posts/:postId" element={<DetailRoute posts={posts} run={run} />} />
      <Route path="posts/:postId/edit/*" element={<EditPostRoute posts={posts} run={run} busy={busy} />} />
      <Route path="new" element={<CommunityComposer draft={draft} setDraft={setDraft} submitting={busy} onClose={closeComposer} onPublish={publish} />} />
      <Route path="new/poll" element={<PollEditor initial={draft.poll} onClose={() => navigate('/community/new', { replace: true })}
        onSave={(poll) => { setDraft(current => ({ ...current, poll })); navigate('/community/new', { replace: true }); }} />} />
      <Route path="*" element={<Navigate to="/community" replace />} />
    </Routes>
    </div>
    {loadingMessage && <CommunityLoading overlay message={loadingMessage} />}
  </>;
}
