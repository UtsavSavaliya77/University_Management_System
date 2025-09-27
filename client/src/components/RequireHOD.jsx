import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

function RequireHOD({ children, probeUrl = '/api/hod_manage_students/' }) {
  const [authorized, setAuthorized] = useState(null); // null=checking, true/false
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    async function check() {
      try {
        const res = await fetch(probeUrl, { credentials: 'include' });
        const data = await res.json().catch(() => ({}));
        if (!mounted) return;
        if (res.ok && data && data.status === 'success') {
          setAuthorized(true);
        } else {
          setAuthorized(false);
          navigate('/hod-login', { replace: true });
        }
      } catch (e) {
        if (!mounted) return;
        setAuthorized(false);
        navigate('/hod-login', { replace: true });
      }
    }
    check();
    return () => { mounted = false; };
  }, [navigate, probeUrl]);

  if (authorized === null) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Checking access...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

export default RequireHOD;
