import type { Product, ProductId } from '../types';
import { keychain } from './keychain';
import { lamp } from './lamp';
import { sign } from './sign';

/** Every product of the studio, in the order they are shown. */
export const PRODUCTS: readonly Product[] = [keychain, sign, lamp];
export const product = (id: ProductId): Product => PRODUCTS.find((p) => p.id === id)!;
