/**
 * ISO Application Real API Client
 * Connects to the ASP.NET Core backend at VITE_API_URL.
 *
 * Response envelope from the backend:
 *   { isSuccess: bool, statusCode: int, result: any, errorMessages: string[] }
 */

export const API_BASE = import.meta.env.VITE_API_URL || (import.meta.env.DEV 
  ? 'https://localhost:7191' 
  : 'https://www.laqhasha.co.za/ISO.BE');
const TOKEN_KEY = 'iso_jwt';

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ Helpers Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function saveToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem('iso_user');
}

function authHeaders() {
  const token = getToken();
  const headers = token
    ? { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
    : { 'Content-Type': 'application/json' };

  const selectedCompanyId = localStorage.getItem('iso_selected_company_id');
  if (selectedCompanyId) {
    headers['X-Company-Id'] = selectedCompanyId;
  }
  return headers;
}

/** Decode a JWT payload (no verification Ã¢â‚¬â€ just reading claims) */
function decodeJwt(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

/** Map backend role names Ã¢â€ â€™ frontend role names */
function mapRole(backendRole) {
  const map = {
    Customer: 'buyer',
    Staff: 'standardUser',
    Admin: 'admin',
    SuperAdmin: 'admin',
    StandardUser: 'standardUser',
    Delivery: 'delivery',
  };
  return map[backendRole] || backendRole?.toLowerCase() || 'buyer';
}

/** Map frontend role names Ã¢â€ â€™ backend role names */
function mapRoleToBackend(frontendRole) {
  const map = {
    buyer: 'Customer',
    standardUser: 'StandardUser',
    StandardUser: 'StandardUser',
    delivery: 'Delivery',
    SuperAdmin: 'SuperAdmin',
    Customer: 'Customer',
    Admin: 'Admin',
    Consultant: 'Consultant',
  };
  return map[frontendRole] || 'Customer';
}

async function request(method, path, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: authHeaders(),
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));

  if (!data.isSuccess) {
    const msg =
      data.errorMessages?.join(' ') || data.title || `Request failed (${res.status})`;
    throw new Error(msg);
  }

  return data.result;
}

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ Auth Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬

const auth = {


  /** Decode current JWT and return user object */
  me: async () => {
    const token = getToken();
    if (!token) throw { status: 401, message: 'Unauthorized' };

    const claims = decodeJwt(token);
    if (!claims) throw { status: 401, message: 'Invalid token' };

    // Check expiry
    if (claims.exp && claims.exp * 1000 < Date.now()) {
      clearToken();
      throw { status: 401, message: 'Token expired' };
    }

    // Cache user from token claims
    const user = {
      id: claims.sub || claims.nameid || claims['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'],
      email: claims.email || claims['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'],
      full_name: claims.name || claims['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'],
      role: mapRole(
        claims.role ||
        claims['http://schemas.microsoft.com/ws/2008/06/identity/claims/role']
      ),
      isSuperAdmin: (claims.role || claims['http://schemas.microsoft.com/ws/2008/06/identity/claims/role']) === 'SuperAdmin',
      branch_id: claims.branchId || null,
      company_id: claims.CompanyId || claims.companyid || null,
    };
    return user;
  },

  /** Login with email + password */
  loginViaEmailPassword: async (email, password) => {
    const result = await request('POST', '/api/Auth/login', { email, password });

    if (result.isOTPRequired) {
      // Signal that OTP step is needed Ã¢â‚¬â€ store email for the verify step
      localStorage.setItem('iso_pending_otp_email', email);
      return { isOTPRequired: true, email };
    }

    saveToken(result.token);
    const user = {
      id: result.id,
      email: result.email,
      full_name: result.name,
      role: mapRole(result.role),
      isSuperAdmin: result.role === 'SuperAdmin',
      branch_id: result.branchId || null,
      company_id: result.companyId || null,
    };
    localStorage.setItem('iso_user', JSON.stringify(user));
    return user;
  },

  /** Register a new user */
  register: async ({ email, password, role, full_name, phone, companyId }) => {
    await request('POST', '/api/Auth/register', {
      email,
      password,
      name: full_name,
      phoneNumber: phone || '',
      role: mapRoleToBackend(role),
      companyId
    });
    // Store pending info for OTP step
    localStorage.setItem(
      'iso_pending_registration',
      JSON.stringify({ email, role: role || 'buyer', full_name: full_name || '' })
    );
    return { email };
  },

  /** Verify OTP (after login or after register if OTP is enabled) */
  verifyOtp: async ({ email, otpCode }) => {
    const result = await request('POST', '/api/Auth/VerifyOTP', {
      email,
      otp: otpCode,
    });

    saveToken(result.token);

    const pending = JSON.parse(
      localStorage.getItem('iso_pending_registration') || '{}'
    );
    const user = {
      id: result.id,
      email: result.email,
      full_name: result.name || pending.full_name,
      role: mapRole(result.role) || pending.role,
      isSuperAdmin: result.role === 'SuperAdmin',
      company_id: result.companyId || null,
    };
    localStorage.setItem('iso_user', JSON.stringify(user));
    localStorage.removeItem('iso_pending_registration');
    localStorage.removeItem('iso_pending_otp_email');
    return { access_token: result.token };
  },

  /** Re-send OTP (uses dedicated resend-otp endpoint to generate a new 6-digit code) */
  resendOtp: async (email) => {
    await request('POST', '/api/Auth/resend-otp', { email });
    return true;
  },

  /** Request a password reset email */
  resetPasswordRequest: async (email) => {
    await request('POST', '/api/Auth/forgot-password', { email });
    return true;
  },

  /** Complete the password reset */
  resetPassword: async ({ resetToken, newPassword, email }) => {
    await request('POST', '/api/Auth/reset-password', {
      email,
      token: resetToken,
      newPassword,
    });
    return true;
  },

  /** OAuth login Ã¢â‚¬â€ fallback */
  loginWithProvider: async (provider, redirectUrl) => {
    console.warn(`[API] OAuth via ${provider} not implemented in backend. Falling back.`);
    window.location.href = redirectUrl;
  },

  /** Google Sign-In */
  loginWithGoogle: async (credential) => {
    const result = await request('POST', '/api/Auth/google-login', { credential });
    saveToken(result.token);
    const user = {
      id: result.id,
      email: result.email,
      full_name: result.name,
      role: mapRole(result.role),
      branch_id: result.branchId || null,
    };
    localStorage.setItem('iso_user', JSON.stringify(user));
    return user;
  },

  /** Logout Ã¢â‚¬â€ clear JWT */
  logout: async (redirectUrl) => {
    clearToken();
    if (redirectUrl) window.location.href = redirectUrl;
    else window.location.reload();
  },

  updateProfile: async (profileData) => {
    return request('PUT', '/api/Auth/update-profile', {
      userId: profileData.userId,
      name: profileData.name,
      shopName: profileData.shopName,
      isStandardUser: profileData.isStandardUser ?? true,
      tagline: profileData.tagline,
      about: profileData.about,
      logoUrl: profileData.logoUrl,
      bannerUrl: profileData.bannerUrl,
      address: profileData.address,
      city: profileData.city,
      province: profileData.province,
      lat: profileData.lat !== '' && profileData.lat != null ? parseFloat(profileData.lat) : null,
      lng: profileData.lng !== '' && profileData.lng != null ? parseFloat(profileData.lng) : null,
      website: profileData.website,
      linkedin: profileData.linkedin,
      facebook: profileData.facebook,
      instagram: profileData.instagram,
      twitter: profileData.twitter,
      otherLinks: profileData.otherLinks,
      purchasingRole: profileData.purchasingRole,
      supplierRole: profileData.supplierRole,
      hrRole: profileData.hrRole,
      trainingRole: profileData.trainingRole,
      releaseApproverRole: profileData.releaseApproverRole,
      salesRole: profileData.salesRole,
      tendersRole: profileData.tendersRole,
      financeRole: profileData.financeRole,
      topExecutiveTitle: profileData.topExecutiveTitle,
      companyDo: profileData.companyDo,
      mainProducts: profileData.mainProducts,
      industry: profileData.industry,
      employeeCount: profileData.employeeCount,
    });
  },

  getStoreProfile: async (userId) => {
    return request('GET', `/api/Auth/store-profile?userId=${encodeURIComponent(userId)}`);
  },

  getBuyerProfile: async (userId) => {
    return request('GET', `/api/Auth/buyer-profile?userId=${encodeURIComponent(userId)}`);
  },

  saveBuyerProfile: async ({ userId, idNumber, address, city, province, lat, lng }) => {
    return request('PUT', '/api/Auth/buyer-profile', {
      userId,
      idNumber,
      address,
      city,
      province,
      lat: lat !== '' && lat != null ? parseFloat(lat) : null,
      lng: lng !== '' && lng != null ? parseFloat(lng) : null,
    });
  },

  getDeliveryProfile: async (userId) => {
    return request('GET', `/api/Auth/delivery-profile?userId=${encodeURIComponent(userId)}`);
  },

  saveDeliveryProfile: async ({ userId, vehicleType, registrationNumber, vinNumber, discExpiryDate, licenceNumber }) => {
    return request('PUT', '/api/Auth/delivery-profile', {
      userId,
      vehicleType,
      registrationNumber,
      vinNumber,
      discExpiryDate: discExpiryDate || null,
      licenceNumber,
    });
  },

  setToken: (token) => {
    if (token) saveToken(token);
  },
};

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ Entity helpers Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬

function makeEntityClient(apiPath, mapFiltersToQuery) {
  return {
    filter: async (filters = {}, sort, limit) => {
      const params = new URLSearchParams();
      if (sort) params.set('sort', sort);
      if (limit) params.set('limit', String(limit));

      // Map known filter keys to query params
      Object.entries(filters).forEach(([key, val]) => {
        if (val !== undefined && val !== null) {
          // Convert camelCase/snake_case Ã¢â€ â€™ param name
          const paramKey = mapFiltersToQuery?.[key] || key;
          params.set(paramKey, String(val));
        }
      });

      const qs = params.toString();
      return request('GET', `${apiPath}${qs ? '?' + qs : ''}`);
    },

    get: async (id) => request('GET', `${apiPath}/${id}`),

    create: async (data) => request('POST', apiPath, data),

    update: async (id, data) => request('PUT', `${apiPath}/${id}`, data),

    delete: async (id) => request('DELETE', `${apiPath}/${id}`),
  };
}

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ Products Ã¢â‚¬â€ map frontend filter keys to backend query params Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
const Product = makeEntityClient('/api/Products', {
  is_active: 'isActive',
  category: 'category',
  standardUser_id: 'standardUserId',
});

// Response from backend uses PascalCase Ã¢â‚¬â€ normalise to camelCase/snake_case
const originalProductFilter = Product.filter.bind(Product);
Product.filter = async (filters, sort, limit) => {
  const results = await originalProductFilter(filters, sort, limit);
  return (results || []).map(normalizeProduct);
};
Product.get = async (id) => {
  const r = await request('GET', `/api/Products/${id}`);
  return normalizeProduct(r);
};
Product.create = async (data) => {
  const payload = denormalizeProduct(data);
  const r = await request('POST', '/api/Products', payload);
  return normalizeProduct(r);
};
Product.update = async (id, data) => {
  const payload = denormalizeProduct(data);
  const r = await request('PUT', `/api/Products/${id}`, payload);
  return normalizeProduct(r);
};
Product.delete = async (id) => request('DELETE', `/api/Products/${id}`);

function fixImageUrl(url) {
  if (!url) return url;
  return url.replace('https://localhost:7191', API_BASE);
}

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ Services Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
const Service = makeEntityClient('/api/Services', {
  is_active: 'isActive',
  category: 'category',
  standardUser_id: 'standardUserId',
});

function normalizeService(s) {
  if (!s) return s;
  return {
    id: s.id,
    title: s.title,
    description: s.description,
    price: s.price,
    pricing_type: s.pricingType,
    category: s.category,
    image_url: fixImageUrl(s.imageUrl),
    service_area: s.serviceArea,
    standardUser_id: s.standardUserId,
    standardUser_name: s.standardUserName,
    is_active: s.isActive,
    created_date: s.createdDate,
  };
}

function denormalizeService(s) {
  return {
    title: s.title,
    description: s.description,
    price: s.price,
    pricingType: s.pricing_type,
    category: s.category,
    imageUrl: s.image_url,
    serviceArea: s.service_area,
    standardUserId: s.standardUser_id,
    standardUserName: s.standardUser_name,
    isActive: s.is_active !== undefined ? s.is_active : true,
  };
}

const originalServiceFilter = Service.filter.bind(Service);
Service.filter = async (filters, sort, limit) => {
  const results = await originalServiceFilter(filters, sort, limit);
  return (results || []).map(normalizeService);
};
Service.get = async (id) => {
  const r = await request('GET', `/api/Services/${id}`);
  return normalizeService(r);
};
Service.create = async (data) => {
  const payload = denormalizeService(data);
  const r = await request('POST', '/api/Services', payload);
  return normalizeService(r);
};
Service.update = async (id, data) => {
  const payload = denormalizeService(data);
  const r = await request('PUT', `/api/Services/${id}`, payload);
  return normalizeService(r);
};

Service.requestQuote = async (data) => {
  const payload = {
    serviceId: data.service_id,
    standardUserId: data.standardUser_id,
    buyerId: data.buyer_id,
    scheduledDate: data.scheduled_date,
    notes: data.notes
  };
  const r = await request('POST', '/api/Services/Requests', payload);
  return r;
};

Service.filterRequests = async (filters = {}) => {
  const params = new URLSearchParams();
  if (filters.buyer_id) params.set('buyerId', filters.buyer_id);
  if (filters.standardUser_id) params.set('standardUserId', filters.standardUser_id);
  const qs = params.toString();
  return request('GET', `/api/Services/Requests${qs ? '?' + qs : ''}`);
};

Service.updateRequestStatus = async (id, status) => {
  return request('PUT', `/api/Services/Requests/${id}/status`, { status });
};

Service.initiateCompletion = async (requestId) => {
  return request('POST', `/api/Services/Requests/${requestId}/initiate-completion`);
};

Service.confirmCompletion = async (requestId, code) => {
  return request('POST', `/api/Services/Requests/${requestId}/confirm-completion`, { code });
};

Service.rateRequest = async (requestId, rating, reviewComment) => {
  return request('PUT', `/api/Services/Requests/${requestId}/rate`, { rating, reviewComment });
};

function normalizeProduct(p) {
  if (!p) return p;
  return {
    id: p.id,
    title: p.title,
    description: p.description,
    price: p.price,
    category: p.category,
    image_url: fixImageUrl(p.imageUrl),
    stock: p.stock,
    standardUser_id: p.standardUserId,
    standardUser_name: p.standardUserName,
    is_active: p.isActive,
    created_date: p.createdDate,
  };
}

function denormalizeProduct(p) {
  return {
    title: p.title,
    description: p.description,
    price: p.price,
    category: p.category,
    imageUrl: p.image_url,
    stock: p.stock,
    standardUserId: p.standardUser_id,
    standardUserName: p.standardUser_name,
    isActive: p.is_active !== undefined ? p.is_active : true,
  };
}

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ Orders Ã¢â‚¬â€ map frontend filter keys to backend query params Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
const Order = {
  filter: async (filters = {}, sort, limit) => {
    const params = new URLSearchParams();
    if (limit) params.set('limit', String(limit));
    if (filters.buyer_id) params.set('buyerId', filters.buyer_id);
    if (filters.standardUser_id) params.set('standardUserId', filters.standardUser_id);
    if (filters.status) params.set('status', filters.status);
    if (filters.delivery_agent_id) params.set('deliveryAgentId', filters.delivery_agent_id);

    const qs = params.toString();
    const results = await request('GET', `/api/Orders${qs ? '?' + qs : ''}`);
    return (results || []).map(normalizeOrder);
  },

  create: async (data) => {
    const payload = {
      buyerId: data.buyer_id,
      buyerName: data.buyer_name,
      buyerEmail: data.buyer_email,
      items: (data.items || []).map((i) => ({
        productId: i.product_id || i.id,
        productTitle: i.product_title || i.title,
        productImageUrl: i.product_image_url || i.image_url,
        unitPrice: i.unit_price ?? i.price ?? 0,
        quantity: i.quantity || 1,
      })),
      standardUserId: data.standardUser_id,
      deliveryAddress: data.delivery_address,
      paymentMethod: data.payment_method || 'cash',
    };
    const r = await request('POST', '/api/Orders', payload);
    return normalizeOrder(r);
  },

  update: async (id, data) => {
    const payload = {
      status: data.status,
      deliveryAgentId: data.delivery_agent_id,
      deliveryAgentName: data.delivery_agent_name,
      paymentStatus: data.payment_status,
    };
    const r = await request('PUT', `/api/Orders/${id}`, payload);
    return normalizeOrder(r);
  },

  /** Step 1: generate code & email it to the buyer */
  initiateDelivery: async (orderId) => {
    return request('POST', `/api/Orders/${orderId}/initiate-delivery`);
  },

  /** Step 2: validate buyer code and mark order as delivered */
  confirmDelivery: async (orderId, code, agentId, agentName) => {
    const r = await request('POST', `/api/Orders/${orderId}/confirm-delivery`, { 
      code,
      deliveryAgentId: agentId,
      deliveryAgentName: agentName
    });
    return normalizeOrder(r);
  },
};

function normalizeOrder(o) {
  if (!o) return o;
  return {
    id: o.id,
    buyer_id: o.buyerId,
    buyer_name: o.buyerName,
    buyer_email: o.buyerEmail,
    items: (o.items || []).map((i) => ({
      product_id: i.productId,
      product_title: i.productTitle,
      product_image_url: fixImageUrl(i.productImageUrl),
      unit_price: i.unitPrice,
      quantity: i.quantity,
    })),
    total_amount: o.totalAmount,
    status: o.status,
    delivery_agent_id: o.deliveryAgentId,
    delivery_agent_name: o.deliveryAgentName,
    delivery_address: o.deliveryAddress,
    payment_method: o.paymentMethod,
    payment_status: o.paymentStatus,
    standardUser_id: o.standardUserId,
    created_date: o.createdDate,
    has_pending_delivery_code: o.hasPendingDeliveryCode ?? false,
  };
}

const Branch = {
  list: async () => request('GET', '/api/Branches'),
  create: async (data) => request('POST', '/api/Branches', data),
  update: async (id, data) => request('PUT', `/api/Branches/${id}`, data),
};

const DocumentControl = {
  list: async (applicantId) => request('GET', `/api/DocumentControl?applicantId=${encodeURIComponent(applicantId)}`),
  get: async (id) => request('GET', `/api/DocumentControl/${id}`),
  create: async (data) => request('POST', '/api/DocumentControl', data),
  update: async (id, data) => request('PUT', `/api/DocumentControl/${id}`, data),
  delete: async (id) => request('DELETE', `/api/DocumentControl/${id}`),
};

const QmsDocument = {
  list: async (applicantId) => request('GET', `/api/QmsDocument?applicantId=${encodeURIComponent(applicantId)}`),
  create: async (data) => request('POST', '/api/QmsDocument', data),
  delete: async (id) => request('DELETE', `/api/QmsDocument/${id}`),
};

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ File Upload (upload to backend, or use object URL as fallback) Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
const integrations = {
  Core: {
    UploadFile: async ({ file }) => {
      // If you add a file upload endpoint later, call it here.
      // For now, create a local object URL as placeholder.
      const file_url = URL.createObjectURL(file);
      return { file_url };
    },
  },
};

const upload = {
  image: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    
    // Check if user is authenticated to get the token
    const token = localStorage.getItem('iso_jwt');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    const res = await fetch(`${API_BASE}/api/Upload/Image`, {
      method: 'POST',
      headers: headers,
      body: formData,
    });

    const data = await res.json().catch(() => ({}));
    if (!data.isSuccess) {
      throw new Error(data.errorMessages?.join(' ') || 'Image upload failed');
    }
    return data.result;
  },
  document: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const token = localStorage.getItem('iso_jwt');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    const res = await fetch(`${API_BASE}/api/Upload/Document`, {
      method: 'POST',
      headers: headers,
      body: formData,
    });

    const data = await res.json().catch(() => ({}));
    if (!data.isSuccess) {
      throw new Error(data.errorMessages?.join(' ') || 'Document upload failed');
    }
    return data.result;
  }
};

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ Admin Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
const admin = {
  getUsers: async () => request('GET', '/api/Admin/users'),
  toggleApproveUser: async (userId) => request('POST', `/api/Admin/users/${userId}/toggle-approve`),
  createUser: async (data) => request('POST', '/api/Admin/users/create', data),
  deleteUser: async (userId) => request('DELETE', `/api/Admin/users/${userId}`),
  resendInvite: async (userId) => request('POST', `/api/Admin/users/${userId}/resend-invite`),
  getStats: () => request('GET', '/api/Admin/stats'),
};

// ======================= QMS CORE =======================
const qmsCore = {
  // Policies
  getPolicies: () => request('GET', '/api/QmsCore/policies'),
  createPolicy: (data) => request('POST', '/api/QmsCore/policies', data),
  updatePolicy: (id, data) => request('PUT', `/api/QmsCore/policies/${id}`, data),
  deletePolicy: (id) => request('DELETE', `/api/QmsCore/policies/${id}`),

  // Objectives
  getObjectives: () => request('GET', '/api/QmsCore/objectives'),
  createObjective: (data) => request('POST', '/api/QmsCore/objectives', data),
  updateObjective: (id, data) => request('PUT', `/api/QmsCore/objectives/${id}`, data),
  deleteObjective: (id) => request('DELETE', `/api/QmsCore/objectives/${id}`),

  // Interested Parties
  getInterestedParties: () => request('GET', '/api/QmsCore/parties'),
  createInterestedParty: (data) => request('POST', '/api/QmsCore/parties', data),
  updateInterestedParty: (id, data) => request('PUT', `/api/QmsCore/parties/${id}`, data),
  deleteInterestedParty: (id) => request('DELETE', `/api/QmsCore/parties/${id}`),

  // Risks
  getRisks: () => request('GET', '/api/QmsCore/risks'),
  createRisk: (data) => request('POST', '/api/QmsCore/risks', data),
  updateRisk: (id, data) => request('PUT', `/api/QmsCore/risks/${id}`, data),
  deleteRisk: (id) => request('DELETE', `/api/QmsCore/risks/${id}`),

  // Opportunities
  getOpportunities: () => request('GET', '/api/QmsCore/opportunities'),
  createOpportunity: (data) => request('POST', '/api/QmsCore/opportunities', data),
  updateOpportunity: (id, data) => request('PUT', `/api/QmsCore/opportunities/${id}`, data),
  deleteOpportunity: (id) => request('DELETE', `/api/QmsCore/opportunities/${id}`),

  // Instruments
  getInstruments: () => request('GET', '/api/QmsCore/instruments'),
  createInstrument: (data) => request('POST', '/api/QmsCore/instruments', data),
  updateInstrument: (id, data) => request('PUT', `/api/QmsCore/instruments/${id}`, data),
  deleteInstrument: (id) => request('DELETE', `/api/QmsCore/instruments/${id}`),

  // Suppliers
  getSuppliers: () => request('GET', '/api/QmsCore/suppliers'),
  createSupplier: (data) => request('POST', '/api/QmsCore/suppliers', data),
  updateSupplier: (id, data) => request('PUT', `/api/QmsCore/suppliers/${id}`, data),
  deleteSupplier: (id) => request('DELETE', `/api/QmsCore/suppliers/${id}`),

  // Supplier Scores
  // Supplier Scores
  getSupplierScores: (id, year) => request('GET', `/api/QmsCore/suppliers/${id}/scores?year=${year}`),
  saveSupplierScores: (id, data) => request('POST', `/api/QmsCore/suppliers/${id}/scores`, data),
};

// ======================= QMS HR =======================
const qmsHr = {
  // Employees
  getEmployees: () => request('GET', '/api/QmsHr/employees'),
  createEmployee: (data) => request('POST', '/api/QmsHr/employees', data),
  updateEmployee: (id, data) => request('PUT', `/api/QmsHr/employees/${id}`, data),
  deleteEmployee: (id) => request('DELETE', `/api/QmsHr/employees/${id}`),

  // Training Records
  getTrainingRecords: () => request('GET', '/api/QmsHr/training-records'),
  createTrainingRecord: (data) => request('POST', '/api/QmsHr/training-records', data),
  updateTrainingRecord: (id, data) => request('PUT', `/api/QmsHr/training-records/${id}`, data),
  deleteTrainingRecord: (id) => request('DELETE', `/api/QmsHr/training-records/${id}`),

  // Departments
  getDepartments: () => request('GET', '/api/QmsHr/departments'),
  createDepartment: (data) => request('POST', '/api/QmsHr/departments', data),
  deleteDepartment: (id) => request('DELETE', `/api/QmsHr/departments/${id}`),

  // Job Titles
  getJobTitles: () => request('GET', '/api/QmsHr/jobtitles'),
  createJobTitle: (data) => request('POST', '/api/QmsHr/jobtitles', data),
  deleteJobTitle: (id) => request('DELETE', `/api/QmsHr/jobtitles/${id}`),
};

// ======================= QMS CUSTOMER SATISFACTION =======================
const qmsCustomerSatisfaction = {
  // Setup questions
  getQuestions: () => request('GET', '/api/QmsCustomerSatisfaction/questions'),
  updateQuestions: (data) => request('PUT', '/api/QmsCustomerSatisfaction/questions', data),

  // Surveys
  getSurveys: () => request('GET', '/api/QmsCustomerSatisfaction/surveys'),
  createSurvey: (data) => request('POST', '/api/QmsCustomerSatisfaction/surveys', data),
  deleteSurvey: (id) => request('DELETE', `/api/QmsCustomerSatisfaction/surveys/${id}`),

  // Public
  getPublicSurvey: (token) => request('GET', `/api/QmsCustomerSatisfaction/public/survey/${token}`),
  submitPublicSurvey: (token, data) => request('POST', `/api/QmsCustomerSatisfaction/public/survey/${token}`, data),
};

// ======================= QMS AUDIT MANAGEMENT =======================
const qmsAudit = {
  getMatrix: (year) => request('GET', `/api/QmsAuditManagement/matrix/${year}`),
  getReports: () => request('GET', '/api/QmsAuditManagement/reports'),
  addProcess: (data) => request('POST', '/api/QmsAuditManagement/process', data),
  deleteProcess: (id) => request('DELETE', `/api/QmsAuditManagement/process/${id}`),
  updateSchedule: (data) => request('PUT', '/api/QmsAuditManagement/schedule', data),
  getReport: (id) => request('GET', `/api/QmsAuditManagement/report/${id}`),
  createReportFromSchedule: (scheduleId) => request('POST', `/api/QmsAuditManagement/report/create-from-schedule/${scheduleId}`),
  updateReport: (id, data) => request('PUT', `/api/QmsAuditManagement/report/${id}`, data),
};

// Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬ Export Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬Ã¢â€ â‚¬
// ======================= QMS MANAGEMENT REVIEW =======================
const qmsManagementReview = {
  getReviews: () => request('GET', '/api/QmsManagementReview'),
  getByYear: (year) => request('GET', `/api/QmsManagementReview/year/${year}`),
  getById: (id) => request('GET', `/api/QmsManagementReview/${id}`),
  create: (data) => request('POST', '/api/QmsManagementReview', data),
  update: (id, data) => request('PUT', `/api/QmsManagementReview/${id}`, data),
  delete: (id) => request('DELETE', `/api/QmsManagementReview/${id}`),
};

// ======================= QMS NCR =======================
const qmsNcr = {
  getNcrs: () => request('GET', '/api/QmsNcr'),
  createNcr: (data) => request('POST', '/api/QmsNcr', data),
  getNcr: (id) => request('GET', `/api/QmsNcr/${id}`),
  updateNcr: (id, data) => request('PUT', `/api/QmsNcr/${id}`, data),
  deleteNcr: (id) => request('DELETE', `/api/QmsNcr/${id}`),
  
  // Public Supplier Endpoints
  getPublicNcr: (token) => request('GET', `/api/QmsNcr/public/${token}`),
  submitSupplierResponse: (token, data) => request('PUT', `/api/QmsNcr/public/${token}`, data),
};

// ======================= COMPANIES =======================
const companiesApi = {
  getAll: () => request('GET', '/api/Companies'),
  getById: (id) => request('GET', `/api/Companies/${id}`),
  create: (data) => request('POST', '/api/Companies', data),
  update: (id, data) => request('PUT', `/api/Companies/${id}`, data),
  delete: (id) => request('DELETE', `/api/Companies/${id}`),
};

export const apiClient = {
  auth,
  admin,
  companies: companiesApi,
  entities: { Product, Order, Branch, Service, DocumentControl, QmsDocument },
  integrations,
  upload,
  qmsCore,
  qmsHr,
  qmsCustomerSatisfaction,
  qmsAudit,
  qmsManagementReview,
  qmsNcr,
};
