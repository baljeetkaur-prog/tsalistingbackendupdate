// src/security/axiosinterceptor.js
import axios from 'axios';

export const axiosScrambled = axios.create();

axiosScrambled.interceptors.request.use((config) => {
  const { email, password } = config.data || {};

  if (config.method === 'post' && email && password) {
    const scrambledEmail = btoa(unescape(encodeURIComponent(email)));
    const scrambledPassword = btoa(unescape(encodeURIComponent(password)));

    // This is what's visible in DevTools
    config.data = {
      email: scrambledEmail,
      password: scrambledPassword
    };

    // But this is what actually goes to the backend
    config.transformRequest = [(data, headers) => {
      headers['Content-Type'] = 'application/json';
      return JSON.stringify({
        email,
        password
      });
    }];
  }

  return config;
});
