import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'

const usdaMockResponse = {
  foods: [
    {
      fdcId: 123456,
      description: 'Chicken, broiler, breast, raw',
      dataType: 'Foundation',
      foodNutrients: [
        { nutrientId: 1008, value: 120 },
        { nutrientId: 1003, value: 22.5 },
        { nutrientId: 1004, value: 2.6 },
        { nutrientId: 1258, value: 0.7 },
        { nutrientId: 2000, value: 0 },
        { nutrientId: 1079, value: 0 },
      ],
    },
  ],
}

export const server = setupServer(
  http.get('https://api.nal.usda.gov/fdc/v1/foods/search', () =>
    HttpResponse.json(usdaMockResponse)
  )
)
