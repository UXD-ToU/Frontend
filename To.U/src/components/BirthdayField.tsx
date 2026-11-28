import styled from 'styled-components';
import { asset, FieldLine } from '../styles';

const Wrapper = styled.div`
  position: relative;

  > span, > img { position: absolute; pointer-events: none; }
  > span { left: 0; bottom: 6px; color: var(--muted); }
  > img { right: 1px; bottom: 7px; }
  &:focus-within > span { display: none; }
`;

const DateInput = styled(FieldLine)<{ $empty: boolean }>`
  color: ${({ $empty }) => $empty ? 'transparent' : 'inherit'};
  padding-right: 26px;
  text-align: left;
  &::-webkit-date-and-time-value { text-align: left; }
  &:focus { color: inherit; }
  &::-webkit-calendar-picker-indicator {
    position: absolute;
    right: 0;
    bottom: 4px;
    width: 22px;
    height: 26px;
    padding: 0;
    opacity: 0;
    cursor: pointer;
  }
`;

export function BirthdayField({ id, value, onChange, placeholder, autoComplete }: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  autoComplete?: string;
}) {
  return (
    <Wrapper>
      <DateInput id={id} type="date" autoComplete={autoComplete} required $empty={!value}
        value={value} onChange={(event) => onChange(event.target.value)} />
      {!value && <span aria-hidden="true">{placeholder}</span>}
      <img src={asset('profile-calendar.svg')} alt="" />
    </Wrapper>
  );
}
