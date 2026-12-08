import { OrderQueryParams } from 'src/Commons/dtos/query-params.dto';

describe('OrderQueryParams', () => {
  it('should create OrderQueryParams object correctly', () => {
    // Arrange
    const payload: object = {
      page: 1,
      limit: 10,
      product_name: 'Xl 25.000',
      category_name: 'Pulsa Reguler',
      delivered_status: 'success',
    };

    // Action
    const query = new OrderQueryParams();
    Object.assign(query, payload);

    // Assert
    expect(query.page).toEqual(1);
    expect(query.limit).toEqual(10);
    expect(query.product_name).toEqual('Xl 25.000');
    expect(query.category_name).toEqual('Pulsa Reguler');
    expect(query.delivered_status).toEqual('success');
  });

  it('should expose all declared query fields as own properties', () => {
    // Arrange & Action
    const query = new OrderQueryParams();

    // Assert
    expect(Object.keys(query)).toEqual([
      'page',
      'limit',
      'product_name',
      'category_name',
      'delivered_status',
    ]);
  });
});
