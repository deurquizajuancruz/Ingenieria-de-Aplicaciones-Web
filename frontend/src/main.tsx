import App from './App.tsx';
import { Auth0Provider } from '@auth0/auth0-react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './theme.css';

const AUTH0_AUDIENCE = import.meta.env.VITE_AUTH0_AUDIENCE ?? import.meta.env.VITE_API_URL;
const AUTH0_DOMAIN = import.meta.env.VITE_AUTH0_DOMAIN;
const AUTH0_CLIENTID = import.meta.env.VITE_AUTH0_CLIENT_ID;


createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Auth0Provider
      domain={AUTH0_DOMAIN}
      clientId={AUTH0_CLIENTID}
      useRefreshTokens={true}
      cacheLocation='localstorage'
      authorizationParams={{
        audience: AUTH0_AUDIENCE,
        redirect_uri: window.location.origin
      }}
    >
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Auth0Provider>
  </StrictMode>,
)
