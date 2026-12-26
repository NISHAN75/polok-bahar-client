import { useLocation } from 'react-router-dom';

// Both pawn menus use the same pages; the address says which register is open.
export function usePawnBook() {
  const book = useLocation().pathname.startsWith('/pawn2') ? 2 : 1;
  return { book, base: book === 2 ? '/pawn2' : '/pawn' };
}
