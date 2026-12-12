import { expect, it, jest } from '@jest/globals';
import { act } from 'react';
import { createRoot } from 'test-renderer';

import AddMediaScreen from '../src/app/admin/media';
import { addMedia, previewMedia } from '../src/lib/admin';

jest.mock('expo-router', () => ({ useLocalSearchParams: () => ({}), router: { back: jest.fn() } }));
jest.mock('@tanstack/react-query', () => ({ useQueryClient: () => ({ invalidateQueries: jest.fn() }) }));
jest.mock('../src/providers/auth', () => ({ useAuth: () => ({ userId: 'admin' }) }));
jest.mock('../src/lib/admin', () => ({ previewMedia: jest.fn(), addMedia: jest.fn() }));
jest.mock('../src/lib/api', () => ({}));
jest.mock('../src/components/screen', () => ({ StackScreen: 'Screen', colors: {}, spacing: {}, radius: 1 }));
jest.mock('../src/components/ui', () => ({ Field: 'Field', ChipRow: 'Chips', Button: 'Button', Artwork: 'Artwork' }));

it('discards a preview completed after the URL changes and adds the newly previewed URL', async () => {
  const root = createRoot();
  await act(async () => root.render(<AddMediaScreen />));
  const field = label => root.container.queryAll(node => node.props.label === label)[0];
  const enter = url => act(async () => field('URL nguồn').props.onChangeText(url));
  const press = label => act(async () => field(label).props.onPress());
  const result = { kind: 'video', title: 'Video', media: { provider: 'youtube' } };
  let resolveFirst;
  previewMedia.mockImplementationOnce(() => new Promise(resolve => { resolveFirst = resolve; }));
  await enter('https://a.test');
  await press('Xem trước');
  await enter('https://b.test');
  await act(async () => resolveFirst(result));
  expect(field('Thêm vào danh mục')).toBeUndefined();
  previewMedia.mockResolvedValueOnce(result);
  addMedia.mockResolvedValueOnce(result);
  await press('Xem trước');
  await press('Thêm vào danh mục');
  expect(addMedia).toHaveBeenCalledWith('https://b.test');
  await act(async () => root.unmount());
});
