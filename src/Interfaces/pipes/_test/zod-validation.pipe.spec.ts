import { BadRequestException } from '@nestjs/common';
import type { ZodSchema } from 'zod/v3';
import { ZodValidationPipe } from '../zod-validation.pipe';
import {
  forgetPasswordSchema,
  loginSchema,
  refreshSchema,
  registerSchema,
  resetPasswordSchema,
  verifyRegisterSchema,
} from 'src/Interfaces/validations/auth.validation';
import {
  IdParamsSchema as OrderIdParamsSchema,
  createOrderSchema,
  ordersQuerySchema,
  webhookPaymentSchema,
  webhookSupplierSchema,
} from 'src/Interfaces/validations/order.validation';
import {
  IdParamsSchema as CategoryIdParamsSchema,
  createCategorySchema,
  updateCategorySchema,
} from 'src/Interfaces/validations/category.validation';
import {
  phoneNumberSchema,
  typeSchema,
} from 'src/Interfaces/validations/product.validation';

const VALID_UUID = 'a2578022-d02c-45fe-804a-cc61209125b8';

const transform = (schema: ZodSchema, input: unknown): unknown =>
  new ZodValidationPipe(schema).transform(input) as unknown;

const mustFail = (schema: ZodSchema, input: unknown): void => {
  expect(() => {
    new ZodValidationPipe(schema).transform(input);
  }).toThrow(BadRequestException);
};

describe('ZodValidationPipe (endpoint schemas)', () => {
  describe('generic behaviour', () => {
    it('should return the parsed data on success', () => {
      // Arrange
      const schema = registerSchema;
      const input = {
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        password: 'password1',
      };

      // Action
      const result = transform(schema, input);

      // Assert
      expect(result).toStrictEqual(input);
    });

    it('should throw BadRequestException on failure', () => {
      // Arrange & Action & Assert
      mustFail(registerSchema, {});
    });
  });

  describe('registerSchema', () => {
    it('should accept a valid payload', () => {
      expect(
        transform(registerSchema, {
          name: 'Maudy Sukaiga',
          email: 'maudy@test.id',
          password: 'password1',
        }),
      ).toStrictEqual({
        name: 'Maudy Sukaiga',
        email: 'maudy@test.id',
        password: 'password1',
      });
    });

    it('should reject a password without a digit', () => {
      mustFail(registerSchema, {
        name: 'Maudy',
        email: 'maudy@test.id',
        password: 'password',
      });
    });

    it('should reject a password shorter than 8 characters', () => {
      mustFail(registerSchema, {
        name: 'Maudy',
        email: 'maudy@test.id',
        password: 'pass1',
      });
    });

    it('should reject an invalid email', () => {
      mustFail(registerSchema, {
        name: 'Maudy',
        email: 'bukan-email',
        password: 'password1',
      });
    });

    it('should reject an empty name', () => {
      mustFail(registerSchema, {
        name: '',
        email: 'maudy@test.id',
        password: 'password1',
      });
    });
  });

  describe('loginSchema', () => {
    it('should accept a valid payload', () => {
      expect(
        transform(loginSchema, {
          email: 'maudy@test.id',
          password: 'password1',
        }),
      ).toStrictEqual({ email: 'maudy@test.id', password: 'password1' });
    });

    it('should reject a password shorter than 8 characters', () => {
      mustFail(loginSchema, { email: 'maudy@test.id', password: 'short' });
    });
  });

  describe('verifyRegisterSchema', () => {
    it('should accept a 6 digit OTP', () => {
      expect(
        transform(verifyRegisterSchema, {
          email: 'maudy@test.id',
          otp: '223323',
        }),
      ).toStrictEqual({ email: 'maudy@test.id', otp: '223323' });
    });

    it('should reject an OTP that is not 6 digits', () => {
      mustFail(verifyRegisterSchema, {
        email: 'maudy@test.id',
        otp: '12345',
      });
    });

    it('should reject an OTP containing non-digits', () => {
      mustFail(verifyRegisterSchema, {
        email: 'maudy@test.id',
        otp: 'ABCDEF',
      });
    });
  });

  describe('refreshSchema', () => {
    it('should accept a non-empty refresh token', () => {
      expect(
        transform(refreshSchema, { refreshToken: 'refresh_token' }),
      ).toStrictEqual({ refreshToken: 'refresh_token' });
    });

    it('should reject an empty refresh token', () => {
      mustFail(refreshSchema, { refreshToken: '' });
    });
  });

  describe('forgetPasswordSchema', () => {
    it('should reject an invalid email', () => {
      mustFail(forgetPasswordSchema, { email: 'bukan-email' });
    });
  });

  describe('resetPasswordSchema', () => {
    it('should accept a valid payload', () => {
      expect(
        transform(resetPasswordSchema, {
          email: 'maudy@test.id',
          otp: '223323',
          new_password: 'password2',
        }),
      ).toStrictEqual({
        email: 'maudy@test.id',
        otp: '223323',
        new_password: 'password2',
      });
    });

    it('should reject an invalid OTP', () => {
      mustFail(resetPasswordSchema, {
        email: 'maudy@test.id',
        otp: 'abc',
        new_password: 'password2',
      });
    });

    it('should reject a new password without a digit', () => {
      mustFail(resetPasswordSchema, {
        email: 'maudy@test.id',
        otp: '223323',
        new_password: 'password',
      });
    });
  });

  describe('createOrderSchema', () => {
    it('should accept a valid payload', () => {
      expect(
        transform(createOrderSchema, {
          product: 'Xl 25.000',
          product_code: 'XLP25',
          phone_number: '081234567890',
          category_id: VALID_UUID,
        }),
      ).toStrictEqual({
        product: 'Xl 25.000',
        product_code: 'XLP25',
        phone_number: '081234567890',
        category_id: VALID_UUID,
      });
    });

    it('should reject a phone number that does not start with 08', () => {
      mustFail(createOrderSchema, {
        product: 'Xl 25.000',
        product_code: 'XLP25',
        phone_number: '1234567890',
        category_id: VALID_UUID,
      });
    });

    it('should reject a phone number shorter than 10 digits', () => {
      mustFail(createOrderSchema, {
        product: 'Xl 25.000',
        product_code: 'XLP25',
        phone_number: '0812',
        category_id: VALID_UUID,
      });
    });

    it('should reject a category_id that is not a uuid', () => {
      mustFail(createOrderSchema, {
        product: 'Xl 25.000',
        product_code: 'XLP25',
        phone_number: '081234567890',
        category_id: 'bukan-uuid',
      });
    });
  });

  describe('ordersQuerySchema', () => {
    it('should default page=1 and limit=10', () => {
      expect(transform(ordersQuerySchema, {})).toStrictEqual({
        page: 1,
        limit: 10,
      });
    });

    it('should coerce numeric strings', () => {
      expect(
        transform(ordersQuerySchema, { page: '2', limit: '20' }),
      ).toStrictEqual({ page: 2, limit: 20 });
    });

    it('should reject page=0', () => {
      mustFail(ordersQuerySchema, { page: 0 });
    });

    it('should reject limit greater than 100', () => {
      mustFail(ordersQuerySchema, { limit: 101 });
    });

    it('should reject an unknown delivered_status', () => {
      mustFail(ordersQuerySchema, { delivered_status: 'bogus' });
    });

    it('should accept a known delivered_status', () => {
      const result = transform(ordersQuerySchema, {
        delivered_status: 'success',
      }) as { delivered_status: string };
      expect(result.delivered_status).toEqual('success');
    });
  });

  describe('webhookPaymentSchema', () => {
    it('should accept a valid payload', () => {
      const result = transform(webhookPaymentSchema, {
        order_id: VALID_UUID,
        amount: 25223,
        status: 'completed',
      }) as { order_id: string };
      expect(result.order_id).toEqual(VALID_UUID);
    });

    it('should reject an order_id that is not a uuid', () => {
      mustFail(webhookPaymentSchema, { order_id: 'bukan-uuid' });
    });

    it('should reject a missing order_id', () => {
      mustFail(webhookPaymentSchema, {});
    });
  });

  describe('webhookSupplierSchema', () => {
    it('should accept an object data payload', () => {
      const result = transform(webhookSupplierSchema, {
        result: 'success',
        data: { trxid: 'trx-1', status: 'success' },
      }) as { data: { trxid: string } };
      expect(result.data.trxid).toEqual('trx-1');
    });

    it('should accept an array data payload', () => {
      const result = transform(webhookSupplierSchema, {
        result: 'success',
        data: [{ trxid: 'trx-1' }],
      }) as { data: { trxid: string }[] };
      expect(result.data[0].trxid).toEqual('trx-1');
    });

    it('should reject a non-object data payload', () => {
      mustFail(webhookSupplierSchema, { data: 'bukan-objek' });
    });
  });

  describe('category schemas', () => {
    it('should accept a valid create payload', () => {
      expect(
        transform(createCategorySchema, {
          name: 'Pulsa Reguler',
          slug: 'pulsa-reguler',
        }),
      ).toStrictEqual({ name: 'Pulsa Reguler', slug: 'pulsa-reguler' });
    });

    it('should reject an uppercase slug', () => {
      mustFail(createCategorySchema, {
        name: 'Pulsa Reguler',
        slug: 'Pulsa-Reguler',
      });
    });

    it('should reject a name shorter than 4 characters', () => {
      mustFail(createCategorySchema, { name: 'Pul', slug: 'pulsa' });
    });

    it('should allow an empty partial update', () => {
      expect(transform(updateCategorySchema, {})).toStrictEqual({});
    });

    it('should reject an invalid slug on update', () => {
      mustFail(updateCategorySchema, { slug: 'Pulsa' });
    });
  });

  describe('id param schemas', () => {
    it('should accept a uuid (order)', () => {
      expect(transform(OrderIdParamsSchema, VALID_UUID)).toEqual(VALID_UUID);
    });

    it('should reject a non-uuid (order)', () => {
      mustFail(OrderIdParamsSchema, 'not-a-uuid');
    });

    it('should accept a uuid (category)', () => {
      expect(transform(CategoryIdParamsSchema, VALID_UUID)).toEqual(VALID_UUID);
    });

    it('should reject a non-uuid (category)', () => {
      mustFail(CategoryIdParamsSchema, '123');
    });
  });

  describe('product schemas', () => {
    it('should accept a valid type', () => {
      expect(transform(typeSchema, 'pulsa-reguler')).toEqual('pulsa-reguler');
    });

    it('should reject a type shorter than 4 characters', () => {
      mustFail(typeSchema, 'ab');
    });

    it('should accept a valid phone number', () => {
      expect(transform(phoneNumberSchema, '081234567890')).toEqual(
        '081234567890',
      );
    });

    it('should reject a phone number not starting with 08', () => {
      mustFail(phoneNumberSchema, '9123456789');
    });
  });
});
