import React, { createContext, useContext, useState, useEffect } from 'react';
import { getCompanyBySlug, getActiveCompanies } from '../firebase/companies';

const TenantContext = createContext();

export const useTenant = () => {
  const context = useContext(TenantContext);
  if (!context) {
    throw new Error('useTenant must be used within a TenantProvider');
  }
  return context;
};

// Utility to detect tenant from hostname
const getTenantFromHostname = () => {
  const hostname = window.location.hostname;
  console.log('[TenantContext] getTenantFromHostname - hostname:', hostname);
  console.log('[TenantContext] getTenantFromHostname - full URL:', window.location.href);
  
  // Production: abc.carbooking.com
  if (hostname.includes('.') && !hostname.startsWith('www.') && !hostname.startsWith('localhost')) {
    const parts = hostname.split('.');
    console.log('[TenantContext] getTenantFromHostname - parts:', parts);
    // Check if it's a subdomain (e.g., abc.carbooking.com)
    if (parts.length >= 3 || (parts.length >= 2 && !['com', 'in', 'org', 'net'].includes(parts[parts.length - 1]))) {
      const subdomain = parts[0];
      console.log('[TenantContext] getTenantFromHostname - extracted subdomain:', subdomain);
      // Exclude common subdomains
      if (!['www', 'app', 'admin', 'api'].includes(subdomain)) {
        console.log('[TenantContext] getTenantFromHostname - returning subdomain:', subdomain);
        return subdomain;
      } else {
        console.log('[TenantContext] getTenantFromHostname - subdomain excluded (common):', subdomain);
      }
    }
  }
  
  // Local development: abc.localhost:3000
  if (hostname.endsWith('.localhost') || hostname.includes('.localhost:')) {
    const subdomain = hostname.split('.')[0];
    console.log('[TenantContext] getTenantFromHostname - localhost subdomain:', subdomain);
    return subdomain;
  }
  
  // Also check for abc.localhost without port
  if (hostname.includes('.localhost')) {
    const subdomain = hostname.split('.')[0];
    console.log('[TenantContext] getTenantFromHostname - localhost subdomain (no port):', subdomain);
    return subdomain;
  }
  
  // Fallback: Query param ?company=abc (for testing)
  const urlParams = new URLSearchParams(window.location.search);
  const companyParam = urlParams.get('company');
  if (companyParam) {
    console.log('[TenantContext] getTenantFromHostname - using query param:', companyParam);
    return companyParam;
  }
  
  console.log('[TenantContext] getTenantFromHostname - no subdomain detected, returning null');
  return null;
};

export const TenantProvider = ({ children }) => {
  const [tenant, setTenant] = useState(null); // Company slug
  const [company, setCompany] = useState(null); // Full company data
  const [companies, setCompanies] = useState([]); // All active companies (for main site)
  const [isLoading, setIsLoading] = useState(true);
  const [isMainSite, setIsMainSite] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const initializeTenant = async () => {
      console.log('[TenantContext] initializeTenant - Starting tenant initialization');
      try {
        const slug = getTenantFromHostname();
        console.log('[TenantContext] initializeTenant - Detected slug:', slug);
        
        if (slug) {
          // Subdomain detected - fetch company data
          console.log('[TenantContext] initializeTenant - Subdomain detected, setting tenant:', slug);
          setTenant(slug);
          console.log('[TenantContext] initializeTenant - Fetching company by slug:', slug);
          const result = await getCompanyBySlug(slug);
          console.log('[TenantContext] initializeTenant - Company fetch result:', result);
          
          if (result.company) {
            console.log('[TenantContext] initializeTenant - Company found:', result.company.name, 'Status:', result.company.status);
            if (result.company.status === 'active') {
              console.log('[TenantContext] initializeTenant - Company is active, setting company data');
              setCompany(result.company);
              setIsMainSite(false);
              console.log('[TenantContext] initializeTenant - Tenant initialized successfully for:', result.company.name);
            } else {
              console.warn('[TenantContext] initializeTenant - Company is inactive:', result.company.status);
              setError('This company is currently inactive.');
            }
          } else {
            console.error('[TenantContext] initializeTenant - Company not found for slug:', slug);
            console.error('[TenantContext] initializeTenant - Error from getCompanyBySlug:', result.error);
            setError('Company not found.');
          }
        } else {
          // Main site - no subdomain
          console.log('[TenantContext] initializeTenant - No subdomain detected, loading main site');
          setIsMainSite(true);
          // Load all active companies for company selector (with timeout)
          try {
            console.log('[TenantContext] initializeTenant - Fetching active companies for main site');
            const result = await Promise.race([
              getActiveCompanies(),
              new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 5000))
            ]);
            console.log('[TenantContext] initializeTenant - Active companies fetched:', result.companies?.length || 0);
            if (result.companies) {
              setCompanies(result.companies);
              console.log('[TenantContext] initializeTenant - Companies set:', result.companies.map(c => c.name));
            }
          } catch (companyError) {
            console.warn('[TenantContext] initializeTenant - Could not load companies:', companyError);
            setCompanies([]);
          }
        }
      } catch (err) {
        console.error('[TenantContext] initializeTenant - Error initializing tenant:', err);
        console.error('[TenantContext] initializeTenant - Error stack:', err.stack);
        // Don't set error for main site - just continue with empty companies
        const currentSlug = getTenantFromHostname();
        if (currentSlug) {
          console.error('[TenantContext] initializeTenant - Setting error for subdomain:', currentSlug);
          setError('Failed to load company data.');
        }
      } finally {
        console.log('[TenantContext] initializeTenant - Initialization complete, setting loading to false');
        setIsLoading(false);
      }
    };
    
    initializeTenant();
  }, []);

  // Function to manually set tenant (for testing or admin)
  const setTenantManually = async (slug) => {
    if (!slug) {
      setTenant(null);
      setCompany(null);
      setIsMainSite(true);
      return;
    }

    setIsLoading(true);
    try {
      const result = await getCompanyBySlug(slug);
      if (result.company && result.company.status === 'active') {
        setTenant(slug);
        setCompany(result.company);
        setIsMainSite(false);
        setError(null);
      } else {
        setError(result.company ? 'Company is inactive.' : 'Company not found.');
      }
    } catch (err) {
      setError('Failed to load company data.');
    } finally {
      setIsLoading(false);
    }
  };

  // Refresh company data
  const refreshCompany = async () => {
    if (!tenant) return;
    
    const result = await getCompanyBySlug(tenant);
    if (result.company) {
      setCompany(result.company);
    }
  };

  const value = {
    tenant,           // Company slug
    company,          // Full company data from Firestore
    companies,        // All active companies (for main site selector)
    isLoading,
    isMainSite,       // True if on main site (no tenant)
    error,
    setTenantManually,
    refreshCompany,
    // Computed values
    companyId: company?.id || null,
    companyName: company?.name || 'CarBooking',
    companyLogo: company?.logo || null,
  };

  return (
    <TenantContext.Provider value={value}>
      {children}
    </TenantContext.Provider>
  );
};

export default TenantContext;
