import { useSearchParams } from 'next/navigation';
import { usePopup } from '@/app/components/PopupContext';
import { sendSign } from '@/app/lib/api';
import type { AcceptType, ShowToast } from '@/app/types';

export function useSign(showToast: ShowToast) {
    const { popupOpen } = usePopup();
    const searchParams = useSearchParams();
    const key = searchParams.get('key');

    const sign = (type: AcceptType, signData: unknown | null) => {
        if (!type || !key) {
            showToast('Ссылка недействительна!', 'error');
            return;
        }

        sendSign(key, type, signData).then((data) => {
            if (data.success) {
                showToast('СМС отправлена', 'success');
                popupOpen(type);
            } else {
                showToast('Ошибка отправки СМС', 'error');
            }
        });
    };

    return { sign };
}