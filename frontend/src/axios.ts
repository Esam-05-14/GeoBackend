import Axios from 'axios';

const axios = Axios.create({
    // Point this directly to your Laravel API
    baseURL: 'http://localhost:8000',
    headers: {
        'X-Requested-With': 'XMLHttpRequest',
        'Accept': 'application/json'
    },
    // CRITICAL: This tells Axios to ALWAYS send and receive secure cookies
    withCredentials: true, 
    withXSRFToken: true,
});

export default axios;