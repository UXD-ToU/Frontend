/** 이름 뒤에 목적격 조사(을/를)를 붙입니다. 한글 받침 유무로 판단합니다. */
export function withObjectParticle(word: string) {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  const hasBatchim = code >= 0 && code <= 11171 && code % 28 !== 0;
  return `${word}${hasBatchim ? '을' : '를'}`;
}
