import axios from 'axios';
import 'dotenv/config';

const API = axios.create({
    baseURL: process.env.API_BASE_URL || "http://localhost:3000/api",
    timeout: 5000
});

export default API;