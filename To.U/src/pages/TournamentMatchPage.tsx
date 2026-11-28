import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { useToast } from '../components/Feedback';
import { FormFooter } from '../components/FormFooter';
import { MobileLayout } from '../components/MobileLayout';
import { PageHeader } from '../components/PageHeader';
import { PrimaryButton } from '../styles';
import { communityAsset } from './community/data';
import { initialWishlistGifts, type WishlistGift } from './wishlist/data';

const finalistIds = ['yujin-mp3', 'yujin-fleece'];
const finalists = finalistIds.map((id) => initialWishlistGifts.find((gift) => gift.id === id))
  .filter((gift): gift is WishlistGift => gift !== undefined);

const Prompt = styled.h2`
  margin-top: 78px;
  text-align: center;
  font-size: 18px;
  font-weight: 600;
  letter-spacing: -.03em;

  strong { color: #ff9db6; font-weight: inherit; }
`;

const Round = styled.p`
  align-self: center;
  margin-top: 36px;
  padding: 2px 9px;
  border-radius: 999px;
  background: var(--pink);
`;

const Pair = styled.div`
  position: relative;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin-top: 40px;
`;

const Vs = styled.span`
  position: absolute;
  top: calc((100% - 88px));
  left: 50%;
  translate: -50% -50%;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #ffb1c6;
  font-size: 14px;
  pointer-events: none;
`;

const Card = styled.div`
  overflow: hidden;
  width: 100%;
  border-radius: var(--radius);
  background: var(--gray);
  text-align: center;

  &[aria-pressed=true], &[data-winner] { background: var(--pink); }
  &[aria-pressed=true] { outline: 2px solid #ffb1c6; outline-offset: -2px; }
  img { width: 100%; aspect-ratio: 1; object-fit: cover; }
  span {
    display: grid;
    min-height: 88px;
    place-items: center;
    padding: 8px 12px;
    overflow-wrap: anywhere;
    font-weight: 500;
    letter-spacing: -.03em;
  }
  &[data-winner] {
    align-self: center;
    width: min(232px, 100%);
    margin-top: 27px;
  }
  &[data-winner] span { min-height: 104px; }
`;

const Footer = styled(FormFooter)`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;

  > button:first-child { background: var(--line); }
`;

export function TournamentMatchPage() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const notify = useToast();
  const [selected, setSelected] = useState<WishlistGift>();
  const [winner, setWinner] = useState<WishlistGift>();
  const back = () => navigate(state?.fromHome === true ? '/' : '/tournaments');

  async function shareResult(gift: WishlistGift) {
    const text = `유진을 위한 토너먼트 결과 · ${gift.name}`;
    try {
      if (navigator.share) {
        await navigator.share({ text });
      } else {
        await navigator.clipboard.writeText(text);
        notify('토너먼트 결과를 복사했어요.');
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) notify('결과를 공유하지 못했어요.', 'alert');
    }
  }

  return (
    <MobileLayout>
      <PageHeader title="토너먼트" onBack={winner ? () => setWinner(undefined) : back} />
      {winner ? (
        <>
          <Prompt><strong>최종 선물</strong>이 결정되었어요</Prompt>
          <Card data-winner><img src={winner.images[0]} alt="" /><span>{winner.name}</span></Card>
          <FormFooter>
            <PrimaryButton onClick={() => void shareResult(winner)}>
              <img src={communityAsset('share')} alt="" />결과 공유하기
            </PrimaryButton>
          </FormFooter>
        </>
      ) : (
        <>
          <Prompt>내가 <strong>받고 싶은 선물</strong>을 선택해주세요</Prompt>
          <Round>결승</Round>
          <Pair>
            {finalists.map((gift) => (
              <Card as="button" type="button" key={gift.id} aria-pressed={selected?.id === gift.id}
                onClick={() => setSelected(gift)}>
                <img src={gift.images[0]} alt="" /><span>{gift.name}</span>
              </Card>
            ))}
            <Vs aria-hidden="true">VS</Vs>
          </Pair>
          <Footer>
            <PrimaryButton onClick={back}>뒤로 가기</PrimaryButton>
            <PrimaryButton disabled={!selected} onClick={() => setWinner(selected)}>다음으로</PrimaryButton>
          </Footer>
        </>
      )}
    </MobileLayout>
  );
}
