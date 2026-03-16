import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { AuthProvider } from 'react-oidc-context';

// OIDC Configuration based on provided settings
// Note: ClientId and ClientSecret should be filled with actual values
const BASE_ADDRESS = "https://psusso.psu.ac.th:8443/application/o";
const APP_NAME = "diis-dev-guideline";

const oidcConfig = {
  authority: `${BASE_ADDRESS}/${APP_NAME}/`,
  client_id: "4VWuCSBXQaVWLqzcdiKl5cMPMCWCO6vpNBHUp0Hg", // Replaced locally or by user
  client_secret: "spIWun0stzWv4LdTWW2a4a33n6OSotwwucVvBN9CHUd5XPH7qh5JOhWZeZu5MWxFwkwJx3f1XBe4tZgfblLZvgj72ECanjOvmu9PJ3pIU2CbkzIaa5zFw2ZhnMBGukNp",
  redirect_uri: "https://localhost:44381/callback/",
  post_logout_redirect_uri: "https://localhost:44381/",
  scope: "openid profile email psu_profile",
  response_type: "code",
  // กำหนด Metadata แบบใช้ Proxy ของ Vite เพื่อแก้ปัญหา CORS ตอนดึง Token
  metadata: {
    issuer: `${BASE_ADDRESS}/${APP_NAME}/`, // Issuer ต้องตรงกับของจริง ไม่งั้น Validate Token จะพัง
    authorization_endpoint: `${BASE_ADDRESS}/authorize/`, // ส่วนนี้ไปหน้าเว็บจริงได้ ไม่มีปัญหา CORS
    token_endpoint: `https://localhost:44381/sso-api/token/`, // ส่วนนี้ดึงจาก Background ต้องผ่าน Proxy
    userinfo_endpoint: `https://localhost:44381/sso-api/userinfo/`, // ส่วนนี้ดึงจาก Background ต้องผ่าน Proxy
    end_session_endpoint: `${BASE_ADDRESS}/${APP_NAME}/end-session/`,
    jwks_uri: `https://localhost:44381/sso-api/${APP_NAME}/jwks/` // ส่วนนี้ดึงจาก Background ต้องผ่าน Proxy
  }
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider {...oidcConfig}>
      <App />
    </AuthProvider>
  </StrictMode>,
);
