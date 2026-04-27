const axios = require('axios');
const sharp = require('sharp');

class ImageGenerationService {
  constructor() {
    this.apiKey = process.env.HUGGINGFACE_API_KEY;
    this.model = 'black-forest-labs/FLUX.1-schnell';
    this.baseUrl = 'https://router.huggingface.co/hf-inference/models';
  }

  async generateImage(prompt, dimensions = { width: 1080, height: 1080 }) {
    try {
      const response = await axios.post(
        `${this.baseUrl}/${this.model}`,
        { inputs: prompt },
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
            'Accept': 'image/png',
          },
          responseType: 'arraybuffer',
          timeout: 120000,
        }
      );

      const imageBuffer = await sharp(Buffer.from(response.data))
        .resize(dimensions.width, dimensions.height, { fit: 'cover', position: 'center' })
        .png()
        .toBuffer();

      return imageBuffer;
    } catch (error) {
      if (error.response?.status === 503) {
        throw new Error('Image model is loading, please try again in 30 seconds');
      }
      console.error('Image generation error:', error.response?.status, error.message);
      throw new Error('Failed to generate image');
    }
  }

  async uploadToCloudinary(imageBuffer) {
    const cloudinary = require('cloudinary').v2;
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });

    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'advantage-gen/images' },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      stream.end(imageBuffer);
    });
  }
}

module.exports = new ImageGenerationService();
