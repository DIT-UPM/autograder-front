// SPDX-License-Identifier: AGPL-3.0-or-later
import { describe, expect, it } from 'vitest';
import { createUseCases } from '../../src/application/useCases';
import { assignment, fakeGateways } from './fakes';

describe('use cases', () => {
  it('previews a sync as a dry run, and applies it for real', async () => {
    const g = fakeGateways();
    const uc = createUseCases(g);
    await uc.previewSync('org', { classroom: null, removeMissing: false });
    await uc.applySync('org', { classroom: null, removeMissing: false });
    expect(g.assignments.sync).toHaveBeenNthCalledWith(
      1,
      'org',
      expect.objectContaining({ dryRun: true }),
    );
    expect(g.assignments.sync).toHaveBeenNthCalledWith(
      2,
      'org',
      expect.objectContaining({ dryRun: false }),
    );
  });

  it('never sends hidden tests that fail the local check', async () => {
    const g = fakeGateways();
    const uc = createUseCases(g);
    await expect(
      uc.saveHiddenTests(assignment, '[{"name": "x", "type": "python", "run": "x"}]'),
    ).rejects.toMatchObject({ code: 'invalid_hidden_tests' });
    expect(g.assignments.setHiddenTests).not.toHaveBeenCalled();
  });

  it('sends valid hidden tests as parsed JSON', async () => {
    const g = fakeGateways();
    await createUseCases(g).saveHiddenTests(
      assignment,
      '[{"name": "x", "type": "io", "run": "x"}]',
    );
    expect(g.assignments.setHiddenTests).toHaveBeenCalledWith(assignment, [
      { name: 'x', type: 'io', run: 'x' },
    ]);
  });

  it('refuses a grading request for an empty list of students', async () => {
    const g = fakeGateways();
    await expect(
      createUseCases(g).grade(assignment, { students: [], until: null, force: false }),
    ).rejects.toMatchObject({ code: 'no_students' });
    expect(g.assignments.grade).not.toHaveBeenCalled();
  });

  it('checks the watch interval against the limits of the service', async () => {
    const uc = createUseCases(fakeGateways());
    await expect(
      uc.setWatch(assignment, { enabled: true, intervalSeconds: 10 }),
    ).rejects.toMatchObject({
      code: 'invalid_interval',
    });
    await expect(
      uc.setWatch(assignment, { enabled: true, intervalSeconds: 60 }),
    ).resolves.toBeDefined();
  });

  it('defaults the template ref to main', async () => {
    const g = fakeGateways();
    await createUseCases(g).saveAssignment(assignment, { ...assignment, ref: ' ' });
    expect(g.assignments.save).toHaveBeenCalledWith(
      assignment,
      expect.objectContaining({ ref: 'main' }),
    );
  });
});
