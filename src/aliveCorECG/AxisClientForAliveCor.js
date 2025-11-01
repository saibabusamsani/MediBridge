import axios from 'axios';

const apiServiceForAliveCor = axios.create({
  baseURL: 'http://183.82.105.93:8080/',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Use an interceptor to modify headers before each request
apiServiceForAliveCor.interceptors.request.use(
  async (config) => {
    // Logging the request for debugging
   // console.log('Making request to:', config.url);
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// Add a response interceptor
apiServiceForAliveCor.interceptors.response.use(
  function (response) {
    return response;
  },
  function (error) {
    if (error.response) {
      // Server responded with a status other than 200 range
      console.error('Response error:', error.response.status, error.response.data);
    } else if (error.request) {
      // Request was made but no response was received
      console.error('Network error, no response received:', error.request);
    } else {
      // Something else happened while setting up the request
      console.error('Error setting up request:', error.message);
    }
    return Promise.reject(error);
  }
);

export default apiServiceForAliveCor;
