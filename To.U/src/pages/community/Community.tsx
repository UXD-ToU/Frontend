import { useState, type Dispatch, type SetStateAction } from 'react';
import { Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { asset } from '../../styles';
import { CommunityComposer, PollEditor } from './CommunityComposer';
import { CommunityFeed } from './CommunityFeed';
import { formatDate, newDraft, postPath, type Category, type Post } from './data';
import { PostDetail } from './PostDetail';

function DetailRoute({ posts, update, author, avatar }: {
  posts: Post[];
  update: (id: string, transform: (post: Post) => Post) => void;
  author: string;
  avatar: string;
}) {
  const { postId } = useParams();
  const post = posts.find(({ id }) => id === postId);
  if (!post) return <Navigate to="/community" replace />;

  return (
    <PostDetail key={post.id} post={post}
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
      poll: draft.poll && { ...draft.poll, counts: draft.poll.choices.map(() => 0), participants: 0, voted: [] },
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
      <Route path="posts/:postId" element={<DetailRoute posts={posts} update={updatePost} author={author} avatar={avatar} />} />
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
