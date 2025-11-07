import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/';


export const apiController = axios.create({
  baseURL: BASE_URL,
  timeout: 10000, // 10초 타임아웃
  headers: {
    'Content-Type': 'application/json',
    // 인증 토큰이 필요하다면 여기에 추가 (예시):
    // 'Authorization': `Bearer ${localStorage.getItem('accessToken')}` 
  },
});
