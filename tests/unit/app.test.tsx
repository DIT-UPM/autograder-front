// SPDX-License-Identifier: AGPL-3.0-or-later
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ServiceError } from '../../src/domain/errors';
import { LANGUAGE_STORAGE_KEY } from '../../src/i18n';
import { assignment, fakeGateways, job, unauthorized } from './fakes';
import { renderApp } from './renderApp';

const ASSIGNMENT_PATH = '/organizations/example-org/classrooms/group-a/assignments/lab-1';

describe('session', () => {
  it('sends to the login page without a session, and back to the page asked for after logging in', async () => {
    const g = fakeGateways({ session: { current: vi.fn().mockRejectedValue(unauthorized()) } });
    const { router } = renderApp(g, '/jobs');
    const secret = await screen.findByLabelText('Administrator secret');
    await userEvent.type(secret, 'the-secret');
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }));
    expect(g.session.login).toHaveBeenCalledWith('the-secret');
    await screen.findByRole('heading', { name: 'Grading jobs' });
    expect(router.state.location.pathname).toBe('/jobs');
  });

  it('shows the wait after too many failed logins, translated', async () => {
    const g = fakeGateways({
      session: {
        current: vi.fn().mockRejectedValue(unauthorized()),
        login: vi
          .fn()
          .mockRejectedValue(
            new ServiceError('too_many_attempts', 'too many failed logins', { retry_after: 42 }),
          ),
      },
    });
    renderApp(g, '/login', 'es');
    await userEvent.type(await screen.findByLabelText('Secreto de administración'), 'x');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Demasiados intentos fallidos. Vuelve a intentarlo dentro de 42 segundos.',
    );
  });

  it('goes back to the login page when the session expires', async () => {
    const g = fakeGateways();
    const { router } = renderApp(g, '/organizations');
    await screen.findByRole('heading', { name: 'Organizations' });
    vi.mocked(g.session.current).mockRejectedValue(unauthorized());
    await userEvent.click(screen.getByRole('button', { name: 'Log out' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/login'));
    expect(g.session.logout).toHaveBeenCalled();
  });
});

describe('language', () => {
  it('switches every visible string and remembers the choice', async () => {
    localStorage.removeItem(LANGUAGE_STORAGE_KEY);
    const { i18n } = renderApp(fakeGateways(), '/organizations');
    await screen.findByRole('heading', { name: 'Organizations' });
    expect(await screen.findByText('Token works')).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText('Language'), 'es');
    expect(await screen.findByRole('heading', { name: 'Organizaciones' })).toBeInTheDocument();
    expect(screen.getByText('El token funciona')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cerrar sesión' })).toBeInTheDocument();
    expect(screen.queryByText('Token works')).not.toBeInTheDocument();
    expect(i18n.language).toBe('es');
    expect(document.documentElement.lang).toBe('es');
  });
});

describe('errors', () => {
  it('are translated by code, with their params', async () => {
    const g = fakeGateways({
      assignments: {
        get: vi.fn().mockRejectedValue(
          new ServiceError('organization_not_found', 'organization nope is not served here', {
            organization: 'nope',
          }),
        ),
      },
    });
    renderApp(g, '/organizations/nope/classrooms/c/assignments/a', 'es');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Este despliegue no atiende la organización nope.',
    );
  });

  it("fall back to the service's English message for an unknown code", async () => {
    const g = fakeGateways({
      jobs: {
        get: vi.fn().mockRejectedValue(new ServiceError('brand_new_code', 'something new broke')),
      },
    });
    renderApp(g, '/jobs/x', 'es');
    expect(await screen.findByRole('alert')).toHaveTextContent('something new broke');
  });
});

describe('organizations', () => {
  it('lists them with the state of their tokens, and their classrooms', async () => {
    renderApp(fakeGateways(), '/organizations');
    const ok = await screen.findByRole('region', { name: 'example-org' });
    expect(within(ok).getByText('Token works')).toBeInTheDocument();
    expect(await within(ok).findByRole('link', { name: 'group-a' })).toHaveAttribute(
      'href',
      '/organizations/example-org/classrooms/group-a',
    );
    const broken = screen.getByRole('region', { name: 'broken-org' });
    expect(within(broken).getByText('Token fails')).toBeInTheDocument();
    expect(within(broken).getByText('bad credentials')).toBeInTheDocument();
  });
});

describe('sync', () => {
  it('shows a dry run first and applies only when asked', async () => {
    const preview = [
      {
        classroom: 'group-a',
        assignment: 'lab-2',
        action: 'added',
        reason: '',
        template: 'o/t',
        warnings: [],
      },
      {
        classroom: 'group-a',
        assignment: 'lab-1',
        action: 'unchanged',
        reason: '',
        template: 'o/t',
        warnings: [],
      },
    ];
    const g = fakeGateways({
      assignments: {
        sync: vi
          .fn()
          .mockImplementation(async (_, o) => (o.dryRun ? preview : preview.slice(0, 1))),
      },
    });
    renderApp(g, '/organizations/example-org/classrooms/group-a');
    await userEvent.click(await screen.findByRole('button', { name: 'See the changes' }));
    expect(await screen.findByText('Changes (nothing applied yet)')).toBeInTheDocument();
    expect(g.assignments.sync).toHaveBeenCalledTimes(1);
    expect(g.assignments.sync).toHaveBeenLastCalledWith('example-org', {
      classroom: 'group-a',
      removeMissing: false,
      dryRun: true,
    });
    await userEvent.click(screen.getByRole('button', { name: 'Apply 1 change' }));
    expect(await screen.findByText('Sync applied.')).toBeInTheDocument();
    expect(g.assignments.sync).toHaveBeenLastCalledWith(
      'example-org',
      expect.objectContaining({ dryRun: false }),
    );
  });
});

describe('assignment page', () => {
  it('blocks saving hidden tests of type python, and explains why', async () => {
    const g = fakeGateways();
    renderApp(g, ASSIGNMENT_PATH);
    const editor = await screen.findByLabelText('Hidden tests (JSON)');
    await userEvent.clear(editor);
    await userEvent.click(editor);
    await userEvent.paste('[{"name": "sneaky", "type": "python", "run": "test_x.py"}]');
    expect(
      await screen.findByText('"sneaky": hidden tests cannot be of type python.'),
    ).toBeInTheDocument();
    const section = screen.getByRole('region', { name: 'Hidden tests' });
    expect(within(section).getByRole('button', { name: 'Save' })).toBeDisabled();
  });

  it('saves valid hidden tests', async () => {
    const g = fakeGateways();
    renderApp(g, ASSIGNMENT_PATH);
    const editor = await screen.findByLabelText('Hidden tests (JSON)');
    await userEvent.clear(editor);
    await userEvent.click(editor);
    await userEvent.paste('[{"name": "h", "type": "io", "run": "python main.py", "points": 3}]');
    const section = screen.getByRole('region', { name: 'Hidden tests' });
    await userEvent.click(within(section).getByRole('button', { name: 'Save' }));
    await waitFor(() =>
      expect(g.assignments.setHiddenTests).toHaveBeenCalledWith(
        { organization: 'example-org', classroom: 'group-a', assignment: 'lab-1' },
        [{ name: 'h', type: 'io', run: 'python main.py', points: 3 }],
      ),
    );
  });

  it('grades some students, forced, and links to their jobs', async () => {
    const g = fakeGateways({
      assignments: {
        students: vi.fn().mockResolvedValue([
          { user: 'alice', repo: 'example-org/lab-1-alice', pushedAt: null },
          { user: 'bob', repo: 'example-org/lab-1-bob', pushedAt: null },
        ]),
      },
    });
    renderApp(g, ASSIGNMENT_PATH);
    const section = await screen.findByRole('region', { name: 'Grade' });
    await userEvent.click(within(section).getByLabelText('Some students'));
    await userEvent.click(
      within(section).getByRole('button', { name: 'Choose from the list of students' }),
    );
    await userEvent.click(await within(section).findByRole('checkbox', { name: 'bob' }));
    await userEvent.type(within(section).getByLabelText(/GitHub users/), 'carol');
    await userEvent.click(within(section).getByLabelText(/Grade again/));
    await userEvent.click(within(section).getByRole('button', { name: 'Grade' }));
    await waitFor(() =>
      expect(g.assignments.grade).toHaveBeenCalledWith(
        { organization: 'example-org', classroom: 'group-a', assignment: 'lab-1' },
        { students: ['bob', 'carol'], until: null, force: true },
      ),
    );
    expect(await within(section).findByRole('link', { name: 'See the jobs' })).toHaveAttribute(
      'href',
      '/jobs?organization=example-org&classroom=group-a&assignment=lab-1',
    );
  });

  it('turns push watching on with an interval', async () => {
    const g = fakeGateways();
    renderApp(g, ASSIGNMENT_PATH);
    const section = await screen.findByRole('region', { name: 'Push watching' });
    await userEvent.click(within(section).getByLabelText('Watch pushes'));
    const interval = within(section).getByLabelText(/Check every/);
    await userEvent.clear(interval);
    await userEvent.type(interval, '300');
    await userEvent.click(within(section).getByRole('button', { name: 'Save' }));
    await waitFor(() =>
      expect(g.assignments.setWatch).toHaveBeenCalledWith(
        expect.objectContaining({ assignment: 'lab-1' }),
        {
          enabled: true,
          intervalSeconds: 300,
        },
      ),
    );
  });

  it('stops grading the assignment after confirming', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const g = fakeGateways();
    const { router } = renderApp(g, ASSIGNMENT_PATH);
    await userEvent.click(
      await screen.findByRole('button', { name: 'Stop grading this assignment' }),
    );
    await waitFor(() =>
      expect(router.state.location.pathname).toBe('/organizations/example-org/classrooms/group-a'),
    );
    expect(g.assignments.remove).toHaveBeenCalledWith({
      organization: assignment.organization,
      classroom: assignment.classroom,
      assignment: assignment.assignment,
    });
  });
});

describe('jobs', () => {
  it('filters through the URL', async () => {
    const g = fakeGateways();
    renderApp(g, '/jobs?user=student-one&status=done');
    expect(await screen.findByRole('cell', { name: 'student-one' })).toBeInTheDocument();
    expect(g.jobs.list).toHaveBeenCalledWith({ user: 'student-one', status: 'done', limit: 100 });
  });

  it('shows the result of each test', async () => {
    renderApp(fakeGateways(), `/jobs/${job.id}`);
    expect(await screen.findByRole('cell', { name: 'adds two numbers' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'wrong output' })).toBeInTheDocument();
    expect(screen.getByText('Graded')).toBeInTheDocument();
  });
});

describe('scores', () => {
  it('writes the pending scores now and reports each result', async () => {
    const g = fakeGateways({
      scores: {
        save: vi
          .fn()
          .mockResolvedValue([
            { organization: 'o', classroom: 'c', assignment: 'a', user: 'alice', result: 'kept' },
          ]),
      },
    });
    renderApp(g, '/scores');
    await userEvent.click(
      await screen.findByRole('button', { name: 'Write the pending scores now' }),
    );
    expect(await screen.findByText('Kept: a teacher entered it by hand')).toBeInTheDocument();
  });
});

describe('status', () => {
  it('shows the health of the service and its version', async () => {
    renderApp(fakeGateways(), '/status');
    expect(await screen.findByText('Working')).toBeInTheDocument();
    expect(await screen.findByText('auto-grader 0.2.0')).toBeInTheDocument();
  });
});
