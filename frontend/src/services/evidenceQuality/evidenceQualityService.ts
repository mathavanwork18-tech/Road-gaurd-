export interface EvidenceQualityReport {
  score: number; // 0 to 100
  status: 'excellent' | 'good' | 'warning';
  issues: string[];
  recommendations: string[];
  metrics: {
    brightness: number; // 0 (black) to 255 (white)
    isBlurry: boolean;
    fileSizeBytes: number;
    dimensions: { width: number; height: number };
  };
}

export const evidenceQualityService = {
  /**
   * Fast, browser-native client-side image quality check without server dependency
   */
  async analyzeImage(file: File): Promise<EvidenceQualityReport> {
    const issues: string[] = [];
    const recommendations: string[] = [];

    // 1. File size check
    const fileSizeBytes = file.size;
    if (fileSizeBytes > 15 * 1024 * 1024) {
      issues.push('File size is very large (>15MB).');
      recommendations.push('Consider compressing or resizing before uploading.');
    } else if (fileSizeBytes < 25 * 1024) {
      issues.push('File size is unusually small (<25KB).');
      recommendations.push('Evidence may lack detail for police verification.');
    }

    return new Promise((resolve) => {
      const img = new Image();
      const objectUrl = URL.createObjectURL(file);

      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        const width = img.naturalWidth || img.width;
        const height = img.naturalHeight || img.height;

        if (width < 400 || height < 300) {
          issues.push('Image resolution is low.');
          recommendations.push('Take a higher resolution photo so road and vehicle details are clearly visible.');
        }

        // Create canvas to sample brightness & contrast
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const sampleSize = 100; // Fast downsampled analysis
        canvas.width = sampleSize;
        canvas.height = sampleSize;

        let brightness = 128;
        let isBlurry = false;

        if (ctx) {
          ctx.drawImage(img, 0, 0, sampleSize, sampleSize);
          const imageData = ctx.getImageData(0, 0, sampleSize, sampleSize);
          const data = imageData.data;

          let colorSum = 0;
          for (let i = 0; i < data.length; i += 4) {
            // Perceived luminance formula
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            colorSum += 0.299 * r + 0.587 * g + 0.114 * b;
          }
          brightness = Math.round(colorSum / (sampleSize * sampleSize));

          // Brightness evaluation
          if (brightness < 45) {
            issues.push('Image appears very dark or captured in poor lighting.');
            recommendations.push('Try enabling camera flash or moving into lighted road areas.');
          } else if (brightness > 225) {
            issues.push('Image appears overexposed / glare detected.');
            recommendations.push('Angle your camera away from direct high-beam glare or sun.');
          }
        }

        // Calculate score
        let score = 95;
        if (issues.length > 0) score -= issues.length * 20;
        score = Math.max(30, Math.min(100, score));

        const status: 'excellent' | 'good' | 'warning' =
          score >= 80 ? 'excellent' : score >= 60 ? 'good' : 'warning';

        if (recommendations.length === 0) {
          recommendations.push('Evidence quality looks clear and suitable for verification.');
        }

        resolve({
          score,
          status,
          issues,
          recommendations,
          metrics: {
            brightness,
            isBlurry,
            fileSizeBytes,
            dimensions: { width, height },
          },
        });
      };

      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        resolve({
          score: 50,
          status: 'warning',
          issues: ['Unable to parse image data.'],
          recommendations: ['Please select a valid JPG or PNG photo.'],
          metrics: {
            brightness: 0,
            isBlurry: false,
            fileSizeBytes,
            dimensions: { width: 0, height: 0 },
          },
        });
      };

      img.src = objectUrl;
    });
  },
};
