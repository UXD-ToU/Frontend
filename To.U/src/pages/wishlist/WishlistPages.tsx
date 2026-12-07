import { startTransition, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';
import { ConfirmDialog, useToast } from '../../components/Feedback';
import { FloatingAction } from '../../components/FloatingAction';
import { MobileLayout } from '../../components/MobileLayout';
import { PageHeader } from '../../components/PageHeader';
import { asset, PrimaryButton } from '../../styles';
import { FormFooter } from '../../components/FormFooter';
import { friendAvatar, useFriends } from '../friends/friendData';
import {
  giftPath, selfRecipient, wishlistAsset, wishlistPath, type WishlistGift,
} from './data';
import { PhotoPrinter } from './PhotoPrinter';

const Pink = 'linear-gradient(180deg, #ffe0e7 0%, #fff6f8 46%, #fff 88%)';

const CollectionTitle = styled.h1`
  font-size: 28px;
  line-height: 36px;
  letter-spacing: -.03em;
`;

const Collections = styled.ul`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 15px;
  margin-top: 24px;
`;

const Collection = styled(Link)`
  display: grid;
  gap: 12px;
  padding: 13px;
  background: white;
  box-shadow: 0 1px 6px rgb(0 0 0 / 16%);

  img { width: 100%; aspect-ratio: 1; object-fit: cover; }
  div {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 4px;
    font-size: 18px;
    line-height: 23px;
    font-weight: 600;
  }
  small { color: var(--muted); font-size: 14px; white-space: nowrap; }
  &[data-self] div, &[data-self] small { color: #ff9db6; }
`;

const PersonHeading = styled.span`
  font-size: clamp(17px, 6.11vw, 24px);
  white-space: nowrap;
  strong { color: var(--accent); }
`;

const ViewToggle = styled(Link)`
  display: grid;
  width: 34px;
  height: 34px;
  place-items: center end;

  &[data-grid]::after {
    content: '';
    width: 21px;
    height: 21px;
    border-radius: 6px;
    background: var(--ink);
  }
`;

const Grid = styled.ul`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  row-gap: 12px;
  margin-top: 25px;

  li, a { min-width: 0; display: block; }
  img, .photo-placeholder { width: 100%; aspect-ratio: 1; object-fit: cover; background: var(--gray); }
  p { margin: 8px 4px 3px 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  small { display: block; color: var(--muted); font-size: 14px; }
`;

const Empty = styled.div`
  margin-top: 32px;
  text-align: center;
  color: #aaa;
  font-weight: 500;
  font-size: 16px;
`;

const Info = styled.section`
  margin-top: 30px;
  letter-spacing: -.02em;

  h2 { font-size: 20px; font-weight: 500; margin: 4px 0 12px; }
  strong { display: block; font-weight: 700; }
  strong[data-empty] { color: var(--muted); }
`;

const Memo = styled.p`
  min-height: 117px;
  padding: 12px;
  margin-top: 18px;
  border: 1px solid var(--line);
  border-radius: 17px;
  background: white;
  font-size: 14px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  &[data-empty] { color: var(--muted); }
`;

const Actions = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin-top: 16px;

  > * {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    min-height: 58px;
    border-radius: var(--radius);
    background: var(--gray);
    font-weight: 600;
  }

  span {
    display: grid;
    place-items: center;
    width: 30px;
    height: 30px;
    border-radius: 50%;
    background: var(--line);
  }
`;

const ShopLinks = styled.div`
  margin: 24px 0 32px;
  text-align: center;
  color: var(--muted);
  font-size: 14px;

  > div { display: flex; align-items: center; justify-content: center; gap: 14px; }
  a { min-height: 32px; display: flex; align-items: center; }
  span { width: 1px; height: 12px; background: var(--muted); }
`;

function shoppingKeyword(name: string) {
  const original = name.trim().replace(/\s+/g, ' ');
  // Remove appended product descriptions without changing the saved product name.
  return original.split(/[（(]/, 1)[0].trim() || original;
}

function priceText(price: string) {
  return `${Number(price).toLocaleString('ko-KR')}원`;
}

const PhotoFrame = styled.div`
  position: relative;
  container-type: inline-size;
`;

const GiftedOverlay = styled.div`
  position: absolute;
  inset: 0;
  display: grid;
  align-content: center;
  justify-items: center;
  gap: 7cqw;
  padding: 4px;
  background: rgb(0 0 0 / 32%);
  color: white;
  font-size: clamp(10px, 7.6cqw, 18px);
  font-weight: 600;
  letter-spacing: -.03em;
  text-align: center;
  text-shadow: 0 0 4px rgb(0 0 0 / 25%);
  pointer-events: none;

  &::before {
    content: '';
    display: block;
    width: 35cqw;
    aspect-ratio: 1;
    border-radius: 50%;
    background: white url('${asset('analysis-gift.png')}') center / contain no-repeat;
  }
`;

const giftedLabel = '이미 선물한 제품이에요';

function GiftPhoto({ gift }: { gift: WishlistGift }) {
  const [failedSource, setFailedSource] = useState<string>();
  const source = gift.images[0];
  return (
    <PhotoFrame>
      {source && source !== failedSource
        ? <img src={source} alt="" onError={() => setFailedSource(source)} />
        : <span className="photo-placeholder" aria-label="사진 없음" role="img" />}
      {gift.gifted && <GiftedOverlay>{giftedLabel}</GiftedOverlay>}
    </PhotoFrame>
  );
}

export function WishlistPage({ gifts }: { gifts: WishlistGift[] }) {
  const visible = [selfRecipient, ...useFriends()].filter(({ id, removed }) =>
    !removed,
  );

  return (
    <MobileLayout showNav background={Pink}>
      <CollectionTitle>위시리스트</CollectionTitle>
      <Collections>
        {visible.map(({ id, name, photo }) => {
          const count = gifts.filter((gift) => gift.friendId === id).length;
          return (
            <li key={id}>
              <Collection to={wishlistPath(id)} aria-label={`${name} ${count}개`} data-self={id === 'tou' ? '' : undefined}>
                <img src={id === selfRecipient.id ? asset('home-profile.svg') : friendAvatar({ id, photo })} alt="" />
                <div>{name}<small>{count}개</small></div>
              </Collection>
            </li>
          );
        })}
      </Collections>
    </MobileLayout>
  );
}

export function RecipientWishlistPage({ gifts }: { gifts: WishlistGift[] }) {
  const navigate = useNavigate();
  const { friendId } = useParams();
  const { search, state } = useLocation();
  const recipient = [selfRecipient, ...useFriends()].find(({ id, removed }) => id === friendId && !removed);
  if (!recipient) return <Navigate to="/wishlist" replace />;

  const fromHome = state?.fromHome === true;
  const grid = new URLSearchParams(search).get('view') === 'grid';
  const collection = gifts.filter((gift) => gift.friendId === recipient.id);
  const path = wishlistPath(recipient.id);
  const detailLink = (gift: WishlistGift) => giftPath(gift.id) + (grid ? '?view=grid' : '');

  return (
    <MobileLayout background={grid && collection.length ? '#f7f7f7' : Pink}>
      <PageHeader onBack={() => navigate(fromHome ? '/' : '/wishlist')} title={
        <PersonHeading><strong>{recipient.id === 'tou' ? '나' : recipient.name}</strong>{recipient.id === 'tou' ? '를' : '을'} 위한 위시리스트</PersonHeading>
      } action={
        <ViewToggle to={grid ? path : `${path}?view=grid`} state={state} replace aria-label={grid ? '포토부스 보기' : '격자 보기'}
          data-grid={grid ? '' : undefined}>
          {!grid && <img src={wishlistAsset('grid-icon.svg')} alt="" />}
        </ViewToggle>
      } />
      {grid && collection.length ? (
        <Grid>
          {collection.map((gift) => (
            <li key={gift.id}>
              <Link to={detailLink(gift)} state={state}><GiftPhoto gift={gift} /><p>{gift.name}</p><small>{priceText(gift.price)}</small></Link>
            </li>
          ))}
        </Grid>
      ) : (
        <PhotoPrinter key={recipient.id} animate photos={[...collection].reverse().map((gift) => (
          <Link key={gift.id} to={detailLink(gift)} state={state} aria-label={gift.gifted ? `${gift.name}, ${giftedLabel}` : gift.name}><GiftPhoto gift={gift} /></Link>
        ))} />
      )}
      {collection.length >= 2 && <FloatingAction to={`/tournaments/new/${recipient.id}`} state={{ fromHome, grid }}>
        <img src={asset('community/compose.svg')} alt="" />토너먼트 만들기
      </FloatingAction>}
      {collection.length === 0 && <>
        <Empty>등록된 선물 후보가 없어요</Empty>
        <FormFooter><PrimaryButton onClick={() => navigate('/')}>선물 후보 등록하러 가기</PrimaryButton></FormFooter>
      </>}
    </MobileLayout>
  );
}

export function WishlistGiftPage({ gifts, onDelete }: { gifts: WishlistGift[]; onDelete: (id: string) => void }) {
  const { giftId } = useParams();
  const { search, state } = useLocation();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const notify = useToast();
  const gift = gifts.find(({ id }) => id === giftId);
  if (!gift) return <Navigate to="/wishlist" replace />;
  const keyword = encodeURIComponent(shoppingKeyword(gift.name));
  const back = wishlistPath(gift.friendId) + search;
  const backState = state?.fromHome === true ? { fromHome: true } : undefined;

  return (
    <MobileLayout background={Pink}>
      <PageHeader title="상세 정보" onBack={() => navigate(back, { state: backState })} />
      <PhotoPrinter photos={[<GiftPhoto key={gift.id} gift={gift} />]} />
      <Info>
        <strong data-empty={gift.brand ? undefined : ''}>{gift.brand || '-'}</strong>
        <h2>{gift.name}</h2>
        <p>{priceText(gift.price)}</p>
        <Memo data-empty={gift.memo.trim() ? undefined : ''}>{gift.memo.trim() || '메모가 없습니다'}</Memo>
      </Info>
      <Actions>
        <Link to={`${giftPath(gift.id)}/edit${search}`}>
          <span><img src={asset('profile-pencil.svg')} alt="" /></span>수정하기
        </Link>
        <button type="button" onClick={() => setConfirming(true)}>
          <img src={wishlistAsset('delete-icon.svg')} alt="" />삭제하기
        </button>
      </Actions>
      {confirming && <ConfirmDialog title="이 선물 후보를 삭제할까요?" confirmLabel="삭제하기"
        onCancel={() => setConfirming(false)} onConfirm={() => {
          setConfirming(false);
          startTransition(() => {
            onDelete(gift.id);
            navigate(back, { replace: true, state: backState });
          });
          notify('선물 후보를 삭제했어요.');
        }} />}
      <ShopLinks>
        <p>온라인에서 상품 찾아보기</p>
        <div>
          <a href={`https://www.coupang.com/np/search?q=${keyword}`} target="_blank" rel="noopener noreferrer">
            <img src={wishlistAsset('coupang.svg')} alt="쿠팡" />
          </a>
          <span aria-hidden="true" />
          <a href={`https://search.shopping.naver.com/search/all?query=${keyword}`} target="_blank" rel="noopener noreferrer">
            <img src={wishlistAsset('naver-store.png')} alt="네이버 쇼핑" />
          </a>
        </div>
      </ShopLinks>
    </MobileLayout>
  );
}
