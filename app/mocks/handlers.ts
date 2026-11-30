import { http, HttpResponse } from 'msw';

const dadataItems = [
  {
    code: "mock-address-1",
    name: "г Москва, ул Тверская, д 1",
    full: "г Москва, ул Тверская, д 1",
    short: "г Москва, ул Тверская, д 1",
    cdiData: {
      postal_code: "101000",
      country: "Россия",
      country_iso_code: "RU",
      region: "Москва",
      city: "Москва",
      street: "Тверская",
      house: "1",
    }
  },{
    code: "mock-address-2",
    name: "г Москва, ул Ленина, д 3",
    full: "г Москва, ул Тверская, д 3",
    short: "г Москва, ул Тверская, д 3",
    cdiData: {
      postal_code: "101000",
      country: "Россия",
      country_iso_code: "RU",
      region: "Москва",
      city: "Москва",
      street: "Тверская",
      house: "1",
    }
  }
];

export const handlers = [
  // Обработчик для проверки ключа и получения настроек
  http.post('/api/accept', async ({ request }) => {
    // Получаем данные из тела запроса (имитация)
    const body = await request.text(); // или await request.json(), если шлем JSON
    
    // Тут мы проверяем, что пришло в теле
    // В реальности мы бы парсили URL-encoded строку (operation=getAgrees&data=...)
    // Но для простоты пока забудем про парсинг и просто ответим успехом
    
    return HttpResponse.json({
      success: true,
      data: {
        agrees: { personal: true, edo: true },
        personalText: 'Согласие на обработку персональных данных (мок-текст). Настоящим я даю согласие на обработку моих персональных данных в целях заключения договора.',
        type: 'personal'
      }
    });
  }),

  // Обработчик для отправки СМС
  http.post('/api/sign/send', () => {
    return HttpResponse.json({ success: true });
  }),

  // Обработчик для проверки кода СМС
  http.post('/api/sign/check', (code) => {
    return HttpResponse.json({ success: true });
  }),

  // Обработчик для проверки кода СМС
  http.get('/api/getAddress', ({ request }) => {
    const url = new URL(request.url);
    const query = url.searchParams.get('query') || '';

    let items = dadataItems;
    if(query && query.length > 3) {
        items = [dadataItems[0]];
    }
    if(query && query.length > 6) {
        items = [];
    }
    return HttpResponse.json({ success: true, data: items });
  })
];