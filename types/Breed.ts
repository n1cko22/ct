export type Breed = {
id: string;
name: string;
origin?: string;
affection_level?: number;
description?: string;
reference_image_id?: string; 
image?: { id: string; width: number; height: number; url: string };
};

export type BreedImage = { id: string; width: number; height: number; url: string };