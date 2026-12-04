import AsyncSelect from 'react-select/async';
import { useMemo } from 'react';
import type { DadataAddress } from '@/app/types';

type AddressFieldProps = {
    label: string;
    value?: DadataAddress | null;
    onChange?: (value: DadataAddress | null) => void;
    error?: string;
    disabled?: boolean;
};


export function AddressField({ label, value, onChange, error, ...props }: AddressFieldProps) {
    const selectValue = useMemo(() => {
        return value ? { label: value.name, value: value } : null;
    }, [value]);

    const loadOptions = async (inputValue: string) => {
        if (inputValue.length < 1) return []; // Не ищем, пока не ввели 1 символ

        const response = await fetch(`/api/getAddress?query=${encodeURIComponent(inputValue)}`);
        const items = await response.json();
        const data = items?.data;

        // Преобразуем ответ Dadata в формат react-select
        return data.map((item: DadataAddress) => ({
            label: item.name, // Что показываем пользователю
            value: item,       // Что храним (целый объект)
        }));
    };

    const customStyles = {
        control: (base: any, state: any) => ({
            ...base,
            border: state.isFocused ? '2px solid #21A038' : '1px solid #d1d5db',
            //borderRadius: '0.375rem',
            boxShadow: '0px 1px 1px #EEE',
            borderRadius: '7px',
            padding: '2px',
            '&:hover': {
                borderColor: '#21A038',
            },
        })
    };

     return (
        <div className="flex flex-col gap-1">
            <label className="text-gray-600 mb-1 block">{label}</label>
            <div className="relative">
                <AsyncSelect
                    loadOptions={loadOptions}
                    value={selectValue} 
                    onChange={(selected) => onChange?.(selected?.value || null)} // Отдаем только объект Dadata
                    className=''
                    placeholder=""
                    styles={customStyles}
                    isDisabled={props.disabled}
                />
                
                {error && (
                    <div className="absolute bottom-full left-0 z-10 mb-2 px-3 py-2 bg-red-500 text-white text-sm rounded-lg shadow-lg whitespace-nowrap">
                        {error}
                        <div className="absolute top-full left-4 -mt-2 w-3 h-3 bg-red-500 rotate-45"></div>
                    </div>
                )}

            </div>
        </div>
    );
}