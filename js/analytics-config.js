/* ==========================================================================
   GEOPHOENIX ANALYTICS CONFIGURATION (GA4)
   Add your verified Google Analytics 4 Measurement ID below when ready.
   ========================================================================== */

export const GA4_MEASUREMENT_ID = ''; // Example: 'G-XXXXXXXXXX'

export function initAnalytics() {
    if (!GA4_MEASUREMENT_ID || !/^G-[A-Z0-9]+$/i.test(GA4_MEASUREMENT_ID)) {
        return;
    }

    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
        window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', GA4_MEASUREMENT_ID, { anonymize_ip: true });

    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA4_MEASUREMENT_ID)}`;
    document.head.appendChild(script);
}

