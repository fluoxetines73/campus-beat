import { expect, it, jest } from '@jest/globals';
import { act } from 'react';
import { createRoot } from 'test-renderer';

import ArticleEditorScreen from '../src/app/admin/article';
import { useAdminItem } from '../src/lib/admin';

jest.mock('expo-router', () => ({ useLocalSearchParams: () => ({ id: 'article' }) }));
jest.mock('@tanstack/react-query', () => ({ useQueryClient: () => ({}) }));
jest.mock('../src/providers/auth', () => ({ useAuth: () => ({ userId: 'admin' }), useImageHeaders: () => ({}) }));
jest.mock('../src/lib/admin', () => ({ useAdminItem: jest.fn() }));
jest.mock('../src/lib/api', () => ({}));
jest.mock('../src/components/screen', () => ({ StackScreen: 'Screen', colors: {}, spacing: {} }));
jest.mock('../src/components/ui', () => ({ Field: 'Field', ChipRow: 'Chips', Button: 'Button', ErrorState: 'Error' }));

it('keeps local edits across a failed background refresh and recovery', async () => {
  const result = { data: { title: 'Original', updated_at: 'v1' }, isError: false };
  useAdminItem.mockImplementation(() => result);
  const root = createRoot();
  const render = () => act(async () => root.render(<ArticleEditorScreen />));
  const title = () => root.container.queryAll(node => node.props.label === 'Tiêu đề')[0];
  await render();
  await act(async () => title().props.onChangeText('Unsaved draft'));
  result.isError = true;
  await render();
  expect(title()?.props.value).toBe('Unsaved draft');
  result.isError = false;
  await render();
  expect(title().props.value).toBe('Unsaved draft');
  await act(async () => root.unmount());
});
