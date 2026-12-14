import { Link } from 'react-router';
import { useLibrary } from '../../contexts/LibraryContext';
import { plural } from '../../helpers/text';
import { PagedGallery } from '../Books/components/PagedGallery';

/** /me/wishlist — libros que quiere tener. No son de su colección: no cuentan en estadísticas ni en su perfil. */
export function Wishlist() {
  const { wishlist } = useLibrary();
  // Sin estado de lectura: aún no los tiene (y la etiqueta de la portada sería la de un estado que no aplica)
  const books = wishlist.map((book) => ({ ...book, status: null }));

  if (books.length === 0) {
    return (
      <p className="text-center text-mist">
        Tu lista de deseos está vacía. Busca en <Link to="/explore" className="text-aurora hover:text-moon">Explorar</Link> y
        pulsa «♡ A mi lista de deseos» en un libro.
      </p>
    );
  }
  return (
    <>
      <p className="mb-6 text-center text-sm text-mist">
        {plural(books.length, 'libro', 'libros')} que quieres tener. Cuando consigas uno, ábrelo y pulsa «+ Añadir a mi colección».
      </p>
      <PagedGallery books={books} />
    </>
  );
}
