/** @type {import('next').NextConfig} */
function buildRemotePatterns() {
  const patterns = [
    { protocol: 'http', hostname: 'localhost', port: '3000', pathname: '/**' },
    { protocol: 'http', hostname: '127.0.0.1', port: '3000', pathname: '/**' },
    { protocol: 'https', hostname: 'res.cloudinary.com', pathname: '/**' },
  ];

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || process.env.INTERNAL_API_URL;
  if (apiUrl) {
    try {
      const parsed = new URL(apiUrl);
      patterns.push({
        protocol: parsed.protocol.replace(':', ''),
        hostname: parsed.hostname,
        ...(parsed.port ? { port: parsed.port } : {}),
        pathname: '/**',
      });
    } catch {
      // Ignora URL inválida en build-time
    }
  }

  return patterns;
}

const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: buildRemotePatterns(),
  },
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  webpack: (config, { dev }) => {
    if (dev) {
      config.cache = { type: 'memory' };
    }
    return config;
  },
};

module.exports = nextConfig;
