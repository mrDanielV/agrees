import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Personal } from '@/app/components/Personal';
import { PopupProvider } from '@/app/components/PopupContext';
import type { Settings } from '@/app/types';
import { vi, describe, it, expect, beforeEach } from 'vitest';

// useSign внутри дёргает useSearchParams из next/navigation — мокаем,
// чтобы ключ был валидный и sign() не уходил в ветку "Ссылка недействительна!"
vi.mock('next/navigation', () => ({
  useSearchParams: () => ({
    get: vi.fn().mockReturnValue('demo'),
  }),
}));

// sendSign бьёт fetch — в jsdom его нет; мокаем, чтобы не было реальных запросов
// и чтобы onToast('success') / popupOpen вызывались предсказуемо.
vi.mock('../lib/api', () => ({
  sendSign: vi.fn().mockResolvedValue({ success: true }),
}));

function renderPersonal(props: Partial<React.ComponentProps<typeof Personal>> = {}) {
  return render(
    <PopupProvider>
      <Personal
        onToast={vi.fn()}
        isSigned={false}
        initData={{} as Settings}
        {...props}
      />
    </PopupProvider>,
  );
}

describe('Personal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('показывает ошибки валидации при submit пустой формы', async () => {
    const user = userEvent.setup();
    renderPersonal();

    await user.click(screen.getByRole('button', { name: /подписать/i }));

    // RHF обновляет formState асинхронно → waitFor обязателен
    await waitFor(() => {
      expect(screen.getAllByText('Минимум 2 буквы')).toHaveLength(2); // Фамилия + Имя
    });
  });

  it('скрывает ошибку поля после ввода валидного значения и blur', async () => {
    const user = userEvent.setup();
    renderPersonal();

    // 1. Сабмит — появляются ошибки (2 шт: Фамилия, Имя)
    await user.click(screen.getByRole('button', { name: /подписать/i }));
    await waitFor(() => {
      expect(screen.getAllByText('Минимум 2 буквы')).toHaveLength(2);
    });

    // 2. Вводим валидную фамилию и уводим фокус (mode: 'onTouched' — валидация на blur)
    const lastNameInput = screen.getByPlaceholderText('Фамилия');
    await user.type(lastNameInput, 'Иванов');
    await user.tab();

    // 3. Фамилия перестала быть ошибочной — осталась одна ошибка (Имя)
    await waitFor(() => {
      expect(screen.getAllByText('Минимум 2 буквы')).toHaveLength(1);
    });
  });

  it('блокирует кнопку, если isSigned = true', () => {
    renderPersonal({ isSigned: true });

    // При disabled SubmitBtn рендерит текст "Подписано"
    const button = screen.getByRole('button', { name: /подписан/i });
    expect(button).toBeDisabled();
  });
});