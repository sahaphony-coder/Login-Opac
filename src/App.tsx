import { useAuth } from 'react-oidc-context';
import React, { useEffect } from 'react';

function App() {
  const auth = useAuth();

  const [libraryInfo, setLibraryInfo] = React.useState<any>(null);
  const [loadingLibrary, setLoadingLibrary] = React.useState(false);
  const [libraryError, setLibraryError] = React.useState<string | null>(null);

  // Handle automatic callback processing then strip URL params
  useEffect(() => {
    if (auth.isAuthenticated && window.location.pathname.includes('/callback')) {
      window.history.replaceState({}, document.title, window.location.pathname.replace('/callback/', '/'));
    }
  }, [auth.isAuthenticated]);

  // 🔥 ดึงข้อมูลสมาชิกอัตโนมัติเมื่อ Login สำเร็จ
  useEffect(() => {
    if (auth.isAuthenticated) {
      fetchLibraryInfo();
    }
  }, [auth.isAuthenticated]);

  const fetchLibraryInfo = async () => {
    setLoadingLibrary(true);
    setLibraryError(null);
    try {
      const token = auth.user?.access_token;
      const response = await fetch('/api/auth/user', {
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}` // 🔥 ส่งบัตรผ่าน (Token) ไปให้ Backend
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setLibraryInfo(data);
      } else {
        if (response.status === 401) {
          setLibraryError('เซสชันหมดอายุ หรือ Token ไม่ถูกต้อง กรุณาลองใหม่');
        } else {
          setLibraryError(`ไม่สามารถดึงข้อมูลได้ (Status: ${response.status})`);
        }
      }
    } catch (err: any) {
      setLibraryError(`เกิดข้อผิดพลาดในการเชื่อมต่อ API: ${err.message || 'ไม่ทราบสาเหตุ'}`);
      console.error('API Fetch Error:', err);
    } finally {
      setLoadingLibrary(false);
    }
  };

  if (auth.isLoading) {
    return <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>กำลังโหลดหน้าจอเข้าสู่ระบบ... (Loading)</div>;
  }

  if (auth.error) {
    return <div style={{ padding: '2rem', fontFamily: 'sans-serif', color: 'red' }}>
      <h1>พบข้อผิดพลาด (Error)</h1>
      <p>{auth.error.message}</p>
    </div>;
  }

  if (auth.isAuthenticated) {
    return (
      <div style={{ padding: '2rem', fontFamily: 'sans-serif', maxWidth: '800px', margin: '0 auto' }}>
        <h1 style={{ color: '#0033a0' }}>ยินดีต้อนรับ (Welcome)!</h1>

        {/* ส่วนข้อมูลสมาชิกห้องสมุด (ดึงจาก Backend 5256 อัตโนมัติ) */}
        <div style={{ marginBottom: '1rem', padding: '1rem', backgroundColor: '#e3f2fd', borderRadius: '8px', border: '1px solid #90caf9' }}>
          <h2 style={{ color: '#1565c0' }}>ข้อมูลสมาชิกห้องสมุด</h2>
          
          {loadingLibrary && <p>กำลังดึงข้อมูลจากระบบห้องสมุด...</p>}

          {libraryError && (
            <div style={{ color: '#d32f2f', marginTop: '10px', fontWeight: 'bold' }}>
              ⚠️ {libraryError}
              <button 
                onClick={fetchLibraryInfo}
                style={{ marginLeft: '10px', padding: '5px 10px', cursor: 'pointer' }}
              >
                ลองใหม่
              </button>
            </div>
          )}

          {libraryInfo && (
            <div style={{ background: '#ffffff', padding: '15px', borderRadius: '4px', marginTop: '10px', border: '1px solid #bbdefb' }}>
              <p><strong>ชื่อ-นามสกุล:</strong> {libraryInfo.patroN_NAME || libraryInfo.NAME || libraryInfo.name}</p>
              <p><strong>รหัสนักศึกษา/บุคลากร:</strong> {libraryInfo.barcode || libraryInfo.patroN_NO || libraryInfo.psu_id || libraryInfo.PATRON_ID}</p>
              <p><strong>ประเภทสมาชิก:</strong> {libraryInfo.ptype_desc || libraryInfo.patroN_TYPE_CODE || 'ไม่ระบุ'}</p>
              <details style={{ marginTop: '10px' }}>
                <summary style={{ cursor: 'pointer', color: '#1976d2' }}>ดูข้อมูล JSON ทั้งหมด</summary>
                <pre style={{ overflowX: 'auto', background: '#f8f9fa', padding: '10px', marginTop: '5px', fontSize: '12px' }}>
                  {JSON.stringify(libraryInfo, null, 2)}
                </pre>
              </details>
            </div>
          )}
        </div>

        {/* ส่วนข้อมูลจาก SSO */}
        <div style={{ marginBottom: '1rem', padding: '1rem', backgroundColor: '#f5f5f5', borderRadius: '8px' }}>
          <details>
            <summary style={{ cursor: 'pointer', fontSize: '1.2rem', fontWeight: 'bold' }}>ข้อมูลดิบจาก SSO (Debug Info)</summary>
            <pre style={{ overflowX: 'auto', background: '#e0e0e0', padding: '10px', borderRadius: '4px', marginTop: '10px' }}>
              {JSON.stringify(auth.user?.profile, null, 2)}
            </pre>
          </details>
        </div>

        <button
          onClick={() => {
            auth.signoutRedirect({ 
              post_logout_redirect_uri: "https://localhost:44381/",
              id_token_hint: auth.user?.id_token
            });
          }}
          style={{ padding: '10px 20px', backgroundColor: '#d32f2f', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '16px' }}
        >
          ออกจากระบบ (Logout)
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif', textAlign: 'center', marginTop: '10vh' }}>
      <h1 style={{ color: '#0033a0' }}>ระบบเข้าสู่ระบบ SSO </h1>
      <p>กรุณาคลิกปุ่มด้านล่างเพื่อเข้าสู่ระบบ (Please click below to login)</p>
      <button
        onClick={() => auth.signinRedirect()}
        style={{ padding: '12px 24px', backgroundColor: '#0033a0', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '18px', marginTop: '1rem' }}
      >
        เข้าสู่ระบบด้วย PSU SSO
      </button>
    </div>
  );
}

export default App;
