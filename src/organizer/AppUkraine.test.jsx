import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { OrganizerProvider } from './lib/OrganizerProvider';
import { memoryStorage } from './lib/storage';
import { emptyData } from './lib/backup';
import App from './App';

beforeEach(() => vi.spyOn(window, 'scrollTo').mockImplementation(() => {}));
afterEach(() => vi.restoreAllMocks());

describe('opening the organizer', () => {
  it('puts "v Ukrajině" in place of "na Ukrajině" in the saved exam topics (positive)', async () => {
    const topic = { id: 't1', number: 1, title: 'Moje rodina', text: 'Moji rodiče žijí na Ukrajině.\nČasto jezdím na Ukrajinu.', practisedOn: [], createdAt: 0 };
    const storage = memoryStorage({ data: { ...emptyData(), examTopics: [topic] }, settings: { lastExportAt: Date.now() / 1000, examSeeded: true } });
    render(<OrganizerProvider storage={storage} today={20261230}><App /></OrganizerProvider>);
    await screen.findByRole('heading', { name: 'Today' });
    await waitFor(async () => expect((await storage.get('data')).examTopics[0].text).toBe('Moji rodiče žijí v Ukrajině.\nČasto jezdím do Ukrajiny.'));
  });
});
