import { BrowserRouter } from 'react-router-dom';
import { AppRoutes } from './AppRoutes.jsx';
import { CartProvider } from './state/index.js';

export function App({ productRepository, cartApiImpl, cartStorage }) {
  return (
    <BrowserRouter>
      <CartProvider cartApiImpl={cartApiImpl} cartStorage={cartStorage}>
        <AppRoutes productRepository={productRepository} />
      </CartProvider>
    </BrowserRouter>
  );
}

export default App;
