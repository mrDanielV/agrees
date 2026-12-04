import {SubmitBtn} from '@/app/components/SubmitBtn'
import {TextField} from '@/app/components/TextField'
import {SelectField} from '@/app/components/SelectField'
import {DateField} from '@/app/components/DateField'
import {MaskedField} from '@/app/components/MaskedField'
import {AddressField} from '@/app/components/AddressField'
import { useForm, SubmitHandler, Controller } from 'react-hook-form';
import type { ShowToast, Settings } from '@/app/types';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import {useSign} from '@/app/lib/useSign'

type PersonalProps = {
    onToast: ShowToast;
    isSigned: boolean;
    initData: Settings;
};

const documentTypes = [
  { value: 'passport', label: 'Паспорт РФ' },
  { value: 'foreign', label: 'Иностранный паспорт' },
];

const personalSchema = z.object({
  lastName: z.string().min(2, 'Минимум 2 буквы').regex(/^[А-Яа-яЁё]+$/, 'Только кириллица'),
  firstName: z.string().min(2, 'Минимум 2 буквы').regex(/^[А-Яа-яЁё]+$/, 'Только кириллица'),
  middleName: z.string().regex(/^[А-Яа-яЁё]*$/, 'Только кириллица').optional().or(z.literal('')), // отчество необязательно

  // ДУЛ
  document: z.object({
    type: z.string().min(1, 'Обязательное поле'),
    seria: z.string().min(4, 'Серия должна быть 4 цифры').regex(/^\d+$/, 'Только цифры').length(4, 'Серия должна быть 4 цифры'),
    number: z.string().min(6, 'Номер должен быть 6 цифр').regex(/^\d+$/, 'Только цифры').length(6, 'Номер должен быть 6 цифр'),
    doi: z.string().min(1, 'Обязательное поле'),
    issued: z.string().min(1, 'Обязательное поле'),
  }),
  
    // Адрес
    address: z.object({
        code: z.string(),
        name: z.string(),
        full: z.string(),
        short: z.string(),
        cdiData: z.object({
            postal_code: z.string(),
            country: z.string(),
            country_iso_code: z.string(),
            region: z.string(),
            city: z.string(),
            street: z.string(),
            house: z.string(),
        }), 
    })
    .nullable() // <-- разрешаем null для всего объекта address
    .refine((val) => val !== null, {
        message: 'Обязательное поле', // <-- ошибка, если адрес не выбран
    }),
    addressAdd: z.string().optional(),
});
type PersonalFormData = z.input<typeof personalSchema>;

export function Personal({onToast, isSigned, initData}: PersonalProps) {
    const { sign } = useSign(onToast);

    const {
        register,
        handleSubmit,
        control,
        watch,
        formState: { errors },
    } = useForm<PersonalFormData>({
        resolver: zodResolver(personalSchema),
        mode: 'onTouched',
    });
  
    const onSubmit: SubmitHandler<PersonalFormData> = (data) => {
        //console.log('onSubmit', data);
        sign('personal', data);        
    };

    const values = watch();
    //console.log('Все значения формы:', values);

    return (
        <>
            <form onSubmit={handleSubmit(onSubmit)}>
                {/* Группа ФИО */}
                <div className="mb-5">
                    <label className="text-gray-600 mb-1 block">Субъект персональных данных</label>
                    <div className="grid lg:grid-cols-3 gap-6">
                        <TextField label="" placeholder="Фамилия" error={errors.lastName?.message} {...register('lastName')} disabled={isSigned} />
                        <TextField label="" placeholder="Имя" error={errors.firstName?.message} {...register('firstName')} disabled={isSigned} />
                        <TextField label="" placeholder="Отчество" error={errors.middleName?.message} {...register('middleName')} disabled={isSigned} />
                    </div>
                </div>

                {/* Группа Паспорт */}
                <div className="mb-5">
                    <label className="text-gray-600 mb-1 block">Реквизиты документа</label>
                    <div className="grid lg:grid-cols-4 gap-6">
                        <SelectField placeholder="Паспорт РФ" options={documentTypes} {...register('document.type')} error={errors.document?.type?.message} disabled={isSigned} /> 
                        <Controller
                            name="document.seria"
                            control={control}
                            defaultValue=""
                            render={({ field }) => (
                                <MaskedField
                                    mask="0000" // Маска для 4 цифр
                                    value={field.value}
                                    onChange={field.onChange}
                                    error={errors.document?.seria?.message}
                                    placeholder="Серия"
                                    pchar="✻"
                                    disabled={isSigned}
                                />
                            )}
                        />
                        <Controller
                            name="document.number"
                            control={control}
                            defaultValue=""
                            render={({ field }) => (
                                <MaskedField
                                    mask="000000" // Маска для 4 цифр
                                    value={field.value}
                                    onChange={field.onChange}
                                    error={errors.document?.number?.message}
                                    placeholder="Номер"
                                    pchar="✻"
                                    disabled={isSigned}
                                />
                            )}
                        />
                        { /* <TextField placeholder="Номер" {...register('document.number')} error={errors.document?.number?.message} /> */ }
                        { /*<DateField placeholder="Дата выдачи" {...register('document.doi')} error={errors.document?.doi?.message} /> */}
                        <Controller
                            name="document.doi"
                            control={control}
                            defaultValue=""
                            render={({ field }) => (
                                <DateField
                                    value={field.value}
                                    onChange={field.onChange}
                                    error={errors.document?.doi?.message}
                                    placeholder="Дата выдачи"
                                    disabled={isSigned}
                                />
                            )}
                        />
                    </div>
                </div>
                <div className="mb-5">
                    <label className="text-gray-600 mb-1 block">Кем выдан</label>
                    <div className="grid lg:grid-cols-1 gap-6">
                        <TextField placeholder="Кем выдан" {...register('document.issued')} error={errors.document?.issued?.message} disabled={isSigned} />
                    </div>
                </div>

                {/* Адрес */}
                <div className="mb-5">
                    <label className="text-gray-600 mb-1 block">Адрес места жительства (регистрации) или места пребывания</label>
                    <div className="grid lg:grid-cols-1 gap-6">
                        { /*<TextField placeholder="" {...register('address')} error={errors.address?.message} /> */ }
                        <Controller
                            name="address"
                            control={control}
                            defaultValue={null}
                            render={({ field }) => (
                                <AddressField
                                    label=""
                                    value={field.value}
                                    onChange={field.onChange}
                                    error={errors.address?.message}
                                    disabled={isSigned}
                                />
                            )}
                        />
                    </div>
                </div>
                <div className="mb-5">
                    <label className="text-gray-600 mb-1 block">Добавить к адресу</label>
                    <div className="grid lg:grid-cols-1 gap-6">
                        <TextField placeholder="" {...register('addressAdd')} error={errors.addressAdd?.message} disabled={isSigned} />
                    </div>
                </div>

                { <div>{initData?.personalText}</div> }

                <SubmitBtn agreeType="personal" disabled={isSigned} showToast={onToast} />
                
            </form>

        </>
    )
}
