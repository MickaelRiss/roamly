// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SignupForm } from '@/components/auth/SignupForm';

// ─── Mocks ───────────────────────────────────────────────────────────────────

const mockPush = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, refresh: vi.fn() }),
}));

const mockSignUp = vi.fn();
vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({ auth: { signUp: mockSignUp } }),
}));

// ─── Helpers ─────────────────────────────────────────────────────────────────

async function fillForm() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText(/first name/i), 'Jane');
  await user.type(screen.getByLabelText(/last name/i), 'Doe');
  await user.type(screen.getByLabelText(/email/i), 'jane@example.com');
  await user.type(screen.getByLabelText(/password/i), 'password123');
  return user;
}

// ─── Tests ───────────────────────────────────────────────────────────────────

beforeEach(() => {
  vi.clearAllMocks();
});

describe('SignupForm', () => {
  it('renders all form fields and the submit button', () => {
    render(<SignupForm />);

    expect(screen.getByLabelText(/first name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/last name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument();
  });

  it('shows the error message returned by Supabase when signup fails', async () => {
    mockSignUp.mockResolvedValue({ error: { message: 'Email already in use' }, data: {} });

    render(<SignupForm />);
    const user = await fillForm();
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByText('Email already in use')).toBeInTheDocument();
  });

  it('calls signUp with email, password, and first/last name as metadata', async () => {
    mockSignUp.mockResolvedValue({ error: null, data: { user: { id: 'user-1' } } });

    render(<SignupForm />);
    const user = await fillForm();
    await user.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(mockSignUp).toHaveBeenCalledWith({
        email: 'jane@example.com',
        password: 'password123',
        // Name stored as metadata — profile is created server-side after email confirmation
        options: { data: { firstName: 'Jane', lastName: 'Doe' } },
      });
    });
  });

  it('redirects to /login?message=check-email after a successful signup', async () => {
    mockSignUp.mockResolvedValue({ error: null, data: { user: { id: 'user-1' } } });

    render(<SignupForm />);
    const user = await fillForm();
    await user.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/login?message=check-email');
    });
  });
});
