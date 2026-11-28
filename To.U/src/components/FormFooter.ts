import styled from 'styled-components';

export const FormFooter = styled.div.attrs<{ 'data-form-footer'?: string }>({ 'data-form-footer': '' })`
  margin-top: auto;
  padding: 32px 0 17px;

  [data-keyboard-open] & {
    min-height: 104px;

    > * {
      position: fixed;
      z-index: 2;
      inset-inline: 0;
      bottom: calc(var(--keyboard-inset, 0px) + 24px);
      width: calc(min(100%, var(--mobile-width)) - 2 * var(--page-inset));
      margin-inline: auto;
    }
  }
`;
