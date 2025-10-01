import axios from 'axios';
import Constants from 'expo-constants';
import { Breed, BreedImage } from '../types/Breed';

const API = axios.create({ baseURL: 'https://api.thecatapi.com/v1' });

API.interceptors.request.use((config) => {
const apiKey = Constants.expoConfig?.extra?.apiKey || process.env.EXPO_PUBLIC_CAT_API_KEY;
if (apiKey) config.headers['x-api-key'] = apiKey as string;
return config;
});

/** Basic list (no images yet). */
export async function fetchBreedsBasic(limit = 40): Promise<Breed[]> {
const { data } = await API.get<Breed[]>('/breeds', { params: { limit } });
console.log(data)
return data; // may lack images; we'll hydrate on demand
}

/** Single image fetch by id. */
export async function fetchImage(image_id: string): Promise<BreedImage> {
    console.log(image_id);
const { data } = await API.get<BreedImage>(`/images/${image_id}`);
return data;
}

export async function vote(imageId: string, value: 1 | -1) {
return API.post('/votes', { image_id: imageId, value });
}

export { API };