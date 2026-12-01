export function readPhotos(files: FileList | readonly File[], capacity: number): Promise<string[]> {
  const selected = Array.from(files);
  if (selected.length > capacity) throw new Error('사진은 최대 5장까지 등록할 수 있어요.');
  if (selected.some((file) => !file.type.startsWith('image/'))) {
    throw new Error('이미지 파일을 선택해 주세요.');
  }

  return Promise.all(selected.map((file) => new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('사진을 불러오지 못했어요.'));
    reader.readAsDataURL(file);
  })));
}
