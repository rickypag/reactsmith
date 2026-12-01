import { describe, expect, it } from 'vitest';
import { createProject } from '../../../../../test/helpers.js';
import { detectRouter } from '../detect-router.js';

function project(deps: Record<string, string>) {
  return createProject({ 'package.json': JSON.stringify({ dependencies: deps }) });
}

describe('detectRouter', () => {
  it('finds React Router 7', async () => {
    expect(await detectRouter(await project({ 'react-router': '^7.9.0' }))).toEqual({
      status: 'found',
      router: { library: 'react-router', version: 7, mode: 'data' },
    });
  });

  it('reports missing and unsupported versions', async () => {
    expect(await detectRouter(await project({ react: '^19.0.0' }))).toEqual({ status: 'missing' });
    expect(await detectRouter(await project({ 'react-router-dom': '^6.0.0' }))).toMatchObject({ status: 'unsupported' });
  });
});
