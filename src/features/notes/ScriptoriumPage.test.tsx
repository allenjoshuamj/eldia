import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ScriptoriumPage } from '@/features/notes/ScriptoriumPage';

describe('ScriptoriumPage', () => {
  it('defaults visibility to private and validates required title', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <ScriptoriumPage />
      </MemoryRouter>,
    );

    const privateRadio = screen.getByRole('radio', { name: /private/i });
    const publicRadio = screen.getByRole('radio', { name: /public/i });
    expect(privateRadio).toBeChecked();
    expect(publicRadio).not.toBeChecked();

    await user.type(screen.getByLabelText(/manuscript body/i), 'Draft notes');
    await user.click(screen.getByRole('button', { name: /preserve manuscript/i }));

    expect(screen.getByText('Enter a manuscript title.')).toBeInTheDocument();
    expect(screen.getByLabelText(/manuscript body/i)).toHaveValue('Draft notes');
  });
});

