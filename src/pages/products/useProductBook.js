import { useLocation } from 'react-router-dom';

export const productBase = (book) => (book === 2 ? '/products2' : '/products');

// Both product menus use the same pages; the address says which list is open.
export function useProductBook() {
  const book = useLocation().pathname.startsWith('/products2') ? 2 : 1;
  return { book, base: productBase(book) };
}
