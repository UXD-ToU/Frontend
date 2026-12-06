import { useToast } from '../../components/Feedback';
import { useRef, useState, type Dispatch, type FormEvent, type SetStateAction } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { FormFooter } from '../../components/FormFooter';
import { CommunityLoading } from '../../components/CommunityLoading';
import { MobileLayout } from '../../components/MobileLayout';
import { PageHeader } from '../../components/PageHeader';
import { readPhotos } from '../../photos';
import { FieldLine } from '../../styles';
import { communityAsset, type PollDraft, type PostDraft } from './data';

const Publish = styled.button`
  min-height: 34px;
  color: #b33259;
  &:disabled { color: #ff9db6; }
`;

const PublishPoll = styled(Publish)`
  &:disabled { color: #757575; }
`;

const Form = styled.form`
  flex: 1;
  display: flex;
  flex-direction: column;
  margin-top: 26px;
`;

const Title = styled(FieldLine)`
  height: 41px;
  font-size: 20px;
  font-weight: 600;
  letter-spacing: -.03em;
`;

const Body = styled.textarea`
  flex: 1;
  width: 100%;
  min-height: 110px;
  margin-top: 23px;
  border: 0;
  padding: 0;
  background: transparent;
  resize: none;
  font-size: 16px;
  letter-spacing: -.03em;

  &::placeholder { color: var(--muted); font-size: 14px; }
  [data-keyboard-open] & {
    flex: 0 0 clamp(110px, calc(100dvh - var(--keyboard-scroll-space, 0px) - 255px), 360px);
  }
`;

const Attachments = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 12px;
  &:empty { display: none; }

  button { position: relative; }
  img { width: 64px; height: 64px; object-fit: cover; border-radius: 8px; }
  button span { position: absolute; right: 3px; top: 3px; width: 20px; border-radius: 50%; background: white; }
  p { width: 100%; color: #666; font-size: 14px; }
`;

const ComposerFooter = styled(FormFooter)`
  padding: 12px 0 10px;
  [data-keyboard-open] & {
    min-height: 46px;
    > * { bottom: calc(var(--keyboard-inset, 0px) + 12px); }
  }
`;

const Tools = styled.div`
  display: flex;
  gap: 9px;
  align-items: center;

  button { display: grid; place-items: center; min-width: 24px; min-height: 24px; }
`;

const Options = styled.div`
  display: grid;
  gap: 12px;

  input { height: 35px; }
  input::placeholder { font-size: 14px; }
`;

const Add = styled.button`
  min-height: 40px;
  margin-top: 24px;
  background: var(--gray);
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
`;

const PollFooter = styled(FormFooter)`
  padding-bottom: 3px;
  [data-keyboard-open] & {
    min-height: 60px;
    > * { bottom: calc(var(--keyboard-inset, 0px) + 16px); }
  }
`;

const Multiple = styled.label`
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
  font-weight: 600;
`;

const Switch = styled.input`
  appearance: none;
  width: 42px;
  height: 25px;
  margin: 0;
  padding: 2px;
  border-radius: 999px;
  background: var(--line);
  cursor: pointer;
  display: flex;

  &::after { content: ''; width: 21px; height: 21px; border-radius: 50%; background: white; }
  &:checked { justify-content: flex-end; background: #ffb1c6; }
`;

export function CommunityComposer({ draft, setDraft, onClose, onPublish, pollPath = '/community/new/poll', editing = false, submitting = false }: {
  draft: PostDraft;
  setDraft: Dispatch<SetStateAction<PostDraft>>;
  onClose: () => void;
  onPublish: () => void;
  pollPath?: string;
  editing?: boolean;
  submitting?: boolean;
}) {
  const navigate = useNavigate();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const notify = useToast();
  const ready = Boolean(draft.title.trim() && draft.body.trim()) && !busy && !submitting;

  async function addPhotos(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    try {
      const photos = await readPhotos(files, 5 - draft.photos.length);
      setDraft((current) => ({ ...current, photos: [...current.photos, ...photos] }));
    } catch (cause) {
      notify(cause instanceof Error ? cause.message : '사진을 불러오지 못했어요.', 'alert');
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (ready) onPublish();
  }

  return (
    <MobileLayout>
      {busy && <CommunityLoading overlay message="사진을 불러오는 중이에요." />}
      <div inert={busy} style={{ display: 'contents', visibility: busy ? 'hidden' : undefined }}>
      <PageHeader close title={editing ? "게시글 수정" : "글쓰기"} onBack={onClose} action={
        <Publish type="submit" form="community-post" disabled={!ready}>{editing ? "저장" : "등록"}</Publish>
      } />
      <Form id="community-post" onSubmit={submit}>
        <Title aria-label="제목" placeholder="제목을 입력해주세요" value={draft.title}
          onChange={(event) => setDraft({ ...draft, title: event.target.value })} />
        <Body aria-label="게시글 내용" value={draft.body}
          placeholder={'어떤 선물 고민을 나누고 싶나요?\n\n예) 친구 생일 선물로 뭐가 좋을까요?\n예) 요즘 가장 마음에 드는 아이템은?'}
          onChange={(event) => setDraft({ ...draft, body: event.target.value })} />
        <Attachments>
          {draft.photos.map((photo, index) => (
            <button key={index} type="button" disabled={busy || submitting} aria-label={`첨부 사진 ${index + 1} 삭제`}
              onClick={() => setDraft({ ...draft, photos: draft.photos.filter((_, position) => position !== index) })}>
              <img src={photo} alt="" /><span aria-hidden="true">×</span>
            </button>
          ))}
          {draft.poll && <p>투표 · {draft.poll.choices.join(' / ')}</p>}
        </Attachments>
        <input ref={input} type="file" hidden multiple accept="image/*" onChange={(event) => {
          void addPhotos(event.currentTarget.files);
          event.currentTarget.value = '';
        }} />
        <ComposerFooter>
          <Tools>
            <button type="button" aria-label="사진 첨부" disabled={busy || submitting || draft.photos.length >= 5}
              onClick={() => input.current?.click()}><img src={communityAsset('photo')} alt="" /></button>
            <button type="button" aria-label={draft.poll ? '투표 수정' : '투표 만들기'} disabled={busy}
              onClick={() => navigate(pollPath)}><img src={communityAsset('poll-icon')} alt="" /></button>
          </Tools>
        </ComposerFooter>
      </Form>
      </div>
    </MobileLayout>
  );
}

export function PollEditor({ initial, onSave, onClose }: {
  initial?: PollDraft;
  onSave: (poll: PollDraft) => void;
  onClose: () => void;
}) {
  const [options, setOptions] = useState(initial?.choices ?? ['', '']);
  const [multiple, setMultiple] = useState(initial?.multiple ?? true);
  const choices = options.map((choice) => choice.trim()).filter(Boolean);
  const ready = choices.length >= 2 && choices.length <= 10 && choices.every(choice => choice.length <= 200) && new Set(choices).size === choices.length;

  return (
    <MobileLayout>
      <PageHeader close title="투표 만들기" onBack={onClose} action={
        <PublishPoll type="submit" form="community-poll" disabled={!ready}>등록</PublishPoll>
      } />
      <Form id="community-poll" onSubmit={(event) => {
        event.preventDefault();
        if (ready) onSave({ choices, multiple });
      }}>
        <Options>
          {options.map((value, index) => (
            <FieldLine key={index} aria-label={`선택지 ${index + 1}`} placeholder="선택지를 입력해 주세요"
              value={value} onChange={(event) => setOptions((current) =>
                current.map((option, position) => position === index ? event.target.value : option))} />
          ))}
        </Options>
        <Add type="button" disabled={options.length >= 10} onClick={() => setOptions((current) => [...current, ''])}>+ 선택지 추가</Add>
        <PollFooter>
          <Multiple>
            복수 선택 허용
            <Switch type="checkbox" role="switch" checked={multiple} onChange={(event) => setMultiple(event.target.checked)} />
          </Multiple>
        </PollFooter>
      </Form>
    </MobileLayout>
  );
}
