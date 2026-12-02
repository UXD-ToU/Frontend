import { useState, type Dispatch, type SetStateAction } from 'react';
import { Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { asset } from '../../styles';
import { CommunityComposer, PollEditor } from './CommunityComposer';
import { CommunityFeed } from './CommunityFeed';
import { formatDate, newDraft, postPath, type Category, type PollDraft, type Post, type PostDraft } from './data';
import { PostDetail } from './PostDetail';

// Published posts have local UUIDs. Seed posts use fixed IDs.
function isOwnPost(post: Post) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(post.id);
}

function createPoll(draft?: PollDraft): Post['poll'] {
  return draft && { ...draft, counts: draft.choices.map(() => 0), participants: 0, voted: [] };
}

function DetailRoute({ posts, update, remove, author, avatar }: {
  posts: Post[];
  update: (id: string, transform: (post: Post) => Post) => void;
  remove: (id: string) => void;
  author: string;
  avatar: string;
}) {
  const { postId } = useParams();
  const navigate = useNavigate();
  const post = posts.find(({ id }) => id === postId);
  if (!post) return <Navigate to="/community" replace />;

  return (
    <PostDetail key={post.id} post={post}
      onEdit={isOwnPost(post) ? () => navigate(postPath(post.id) + '/edit') : undefined}
      onDelete={isOwnPost(post) ? () => {
        remove(post.id);
        navigate('/community', { replace: true });
      } : undefined}
      onLike={() => update(post.id, (current) => ({
        ...current,
        liked: !current.liked,
        likes: current.likes + (current.liked ? -1 : 1),
      }))}
      onComment={(text, parentId) => {
        const comment = { id: crypto.randomUUID(), author, avatar, date: formatDate(new Date()), text };
        update(post.id, (current) => ({
          ...current,
          comments: parentId
            ? current.comments.map((parent) => parent.id === parentId
              ? { ...parent, replies: [...(parent.replies ?? []), comment] }
              : parent)
            : [...current.comments, comment],
        }));
      }}
      onVote={(choices) => update(post.id, (current) => {
        const poll = current.poll;
        if (!poll || poll.voted.length || !choices.length) return current;
        return {
          ...current,
          poll: {
            ...poll,
            voted: choices,
            counts: poll.counts.map((count, index) => count + Number(choices.includes(index))),
            participants: poll.participants + 1,
          },
        };
      })} />
  );
}

function EditPost({ post, onSave }: { post: Post; onSave: (draft: PostDraft) => void }) {
  const navigate = useNavigate();
  const [draft, setDraft] = useState<PostDraft>(() => ({
    category: post.category, title: post.title, body: post.body, photos: post.photos,
    poll: post.poll && { choices: post.poll.choices, multiple: post.poll.multiple },
  }));
  const path = postPath(post.id);
  const editPath = path + '/edit';
  const goBack = () => navigate(path, { replace: true });

  return <Routes>
    <Route index element={<CommunityComposer editing draft={draft} setDraft={setDraft}
      pollPath={editPath + '/poll'} onClose={goBack} onPublish={() => {
        onSave(draft);
        goBack();
      }} />} />
    <Route path="poll" element={<PollEditor initial={draft.poll} onClose={() => navigate(editPath, { replace: true })}
      onSave={(poll) => {
        setDraft((current) => ({ ...current, poll }));
        navigate(editPath, { replace: true });
      }} />} />
    <Route path="*" element={<Navigate to={editPath} replace />} />
  </Routes>;
}

function EditPostRoute({ posts, update }: {
  posts: Post[];
  update: (id: string, transform: (post: Post) => Post) => void;
}) {
  const { postId } = useParams();
  const post = posts.find(({ id }) => id === postId);
  if (!post) return <Navigate to="/community" replace />;
  if (!isOwnPost(post)) return <Navigate to={postPath(post.id)} replace />;

  return <EditPost key={post.id} post={post} onSave={(draft) => update(post.id, (current) => {
    const pollUnchanged = current.poll && draft.poll && current.poll.multiple === draft.poll.multiple
      && current.poll.choices.length === draft.poll.choices.length
      && current.poll.choices.every((choice, index) => draft.poll?.choices[index] === choice);
    return {
      ...current, ...draft, title: draft.title.trim(), body: draft.body.trim(),
      poll: pollUnchanged ? current.poll : createPoll(draft.poll),
    };
  })} />;
}

export function Community({ posts, setPosts, nickname, photo }: {
  posts: Post[];
  setPosts: Dispatch<SetStateAction<Post[]>>;
  nickname: string;
  photo: string;
}) {
  const navigate = useNavigate();
  const [draft, setDraft] = useState(newDraft);
  const author = nickname || '경디';
  const avatar = photo || asset('home-profile.svg');

  function updatePost(id: string, transform: (post: Post) => Post) {
    setPosts((current) => current.map((post) => post.id === id ? transform(post) : post));
  }

  function beginPost(category: Category) {
    setDraft(newDraft(category));
  }

  function closeComposer() {
    setDraft(newDraft());
    navigate('/community', { replace: true });
  }

  function publish() {
    const id = crypto.randomUUID();
    const post: Post = {
      ...draft,
      id,
      title: draft.title.trim(),
      body: draft.body.trim(),
      author,
      avatar,
      date: formatDate(new Date()),
      age: '방금',
      likes: 0,
      liked: false,
      comments: [],
      poll: createPoll(draft.poll),
    };
    setPosts((current) => [post, ...current]);
    setDraft(newDraft());
    navigate(postPath(id), { replace: true });
  }

  return (
    <Routes>
      <Route index element={<CommunityFeed posts={posts} onNew={beginPost} />} />
      <Route path="hot" element={<CommunityFeed posts={posts} board="hot" onNew={beginPost} />} />
      <Route path="latest" element={<CommunityFeed posts={posts} board="latest" onNew={beginPost} />} />
      <Route path="posts/:postId" element={<DetailRoute posts={posts} update={updatePost} author={author} avatar={avatar}
        remove={(id) => setPosts((current) => current.filter((post) => post.id !== id || !isOwnPost(post)))} />} />
      <Route path="posts/:postId/edit/*" element={<EditPostRoute posts={posts} update={updatePost} />} />
      <Route path="new" element={
        <CommunityComposer draft={draft} setDraft={setDraft} onClose={closeComposer} onPublish={publish} />
      } />
      <Route path="new/poll" element={<PollEditor initial={draft.poll} onClose={() => navigate('/community/new', { replace: true })}
        onSave={(poll) => {
          setDraft((current) => ({ ...current, poll }));
          navigate('/community/new', { replace: true });
        }} />} />
      <Route path="*" element={<Navigate to="/community" replace />} />
    </Routes>
  );
}
