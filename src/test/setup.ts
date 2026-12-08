import '@testing-library/jest-dom/vitest';
import { afterAll, afterEach, beforeAll, beforeEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import { server } from './server';
import { mockMotion } from './site';

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
// happy-dom reports no-preference, so GSAP entrances ran in every test. GSAP reads a transform
// by moving a node with no layout to <html> and back, which drops focus from an input inside it.
// Tests that want motion call mockMotion(false).
beforeEach(() => mockMotion(true));
afterEach(() => {
  cleanup();
  server.resetHandlers();
});
afterAll(() => server.close());
