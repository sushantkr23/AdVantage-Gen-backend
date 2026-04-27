const sharp = require('sharp');
const axios = require('axios');

class ImageCompositingService {
  async overlayBranding(baseImageBuffer, logoBuffer, ctaText, dimensions = { width: 1080, height: 1080 }) {
    try {
      const base = sharp(baseImageBuffer).resize(dimensions.width, dimensions.height, { fit: 'cover' });
      const metadata = await base.metadata();

      const composites = [];

      // Overlay logo (bottom-left, 15% of width)
      if (logoBuffer) {
        const logoWidth = Math.round(dimensions.width * 0.15);
        const resizedLogo = await sharp(logoBuffer)
          .resize(logoWidth, null, { fit: 'inside' })
          .png()
          .toBuffer();

        const logoMeta = await sharp(resizedLogo).metadata();
        composites.push({
          input: resizedLogo,
          left: 20,
          top: dimensions.height - logoMeta.height - 20,
        });
      }

      // CTA text as SVG overlay (bottom-right)
      if (ctaText) {
        const btnW = 200;
        const btnH = 50;
        const ctaSvg = Buffer.from(`
          <svg width="${btnW}" height="${btnH}" xmlns="http://www.w3.org/2000/svg">
            <rect width="${btnW}" height="${btnH}" rx="8" fill="#FF6B35"/>
            <text x="${btnW / 2}" y="${btnH / 2 + 6}" font-family="Arial" font-size="18" font-weight="bold"
              fill="white" text-anchor="middle">${ctaText}</text>
          </svg>`);

        composites.push({
          input: ctaSvg,
          left: dimensions.width - btnW - 20,
          top: dimensions.height - btnH - 20,
        });
      }

      const result = await base.composite(composites).png().toBuffer();
      return result;
    } catch (error) {
      console.error('Image compositing error:', error);
      throw new Error('Failed to composite image');
    }
  }

  async addGradientOverlay(imageBuffer, gradientType = 'dark') {
    const meta = await sharp(imageBuffer).metadata();
    const { width, height } = meta;

    const gradientSvg = Buffer.from(`
      <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="black" stop-opacity="0"/>
            <stop offset="100%" stop-color="black" stop-opacity="0.7"/>
          </linearGradient>
        </defs>
        <rect width="${width}" height="${height}" fill="url(#g)"/>
      </svg>`);

    return sharp(imageBuffer)
      .composite([{ input: gradientSvg }])
      .png()
      .toBuffer();
  }
}

module.exports = new ImageCompositingService();
